# Integration points

Every tool of the five workflows is an **integration point**: a call to one of Northlight's systems, to the vehicle's own interface, to the payment provider or to the courier partner. The workflows say what they send and what they read back; the address, and the system behind it, are the operator's. Each call is made by the engine's tool runner, held to the deployment's `allowed_hosts`, and journalled with its link (specification 17.3 to 17.5).

The reference adapters in [`adapters/mock-server.mjs`](adapters/mock-server.mjs) implement every one of them on `http://localhost:4570`, with plausible, deterministic answers and no state. To plug in a real system, change the tool's `url` or `endpoint` in `build-definitions.py`, which writes the workflows, run it, add the host to `tools.allowed_hosts` in `deployment.json`, and give the secret its header names (see [README.md](README.md#taking-it-into-production)).

Some things arrive the other way: the business events the workflows wait for, among them the vehicle's own reports. They are listed at the end.

This file is written from the workflow documents; the request of each tool is its `parameters` schema.

## Summary

| System | Tool | Binding | Used by | Secret header |
|---|---|---|---|---|
| Pricing | [`quote_fare`](#quote_fare) | HTTP `POST /pricing/v1/quotes` | Quote the fare | `authorization: Bearer {{secret:PRICING_TOKEN}}` |
| Pricing | [`compute_fare`](#compute_fare) | HTTP `POST /pricing/v1/fares` | Compute the fare | `authorization: Bearer {{secret:PRICING_TOKEN}}` |
| Rider platform | [`get_rider`](#get_rider) | HTTP `GET /riders/v1/riders/{rider_id}` | Check rider account | `authorization: Bearer {{secret:RIDER_API_TOKEN}}` |
| Rider platform | [`send_rider_message`](#send_rider_message) | HTTP `POST /rider-app/v1/messages` | Explain the ETA, Tell the rider the car is here, Guide the rider to the car, Explain the detour, Tell the rider the outcome, Tell the rider the item is found | `authorization: Bearer {{secret:RIDER_APP_TOKEN}}` |
| Rider platform | [`issue_receipt`](#issue_receipt) | HTTP `POST /rider-app/v1/receipts` | Send the receipt | `authorization: Bearer {{secret:RIDER_APP_TOKEN}}` |
| Dispatch | [`assign_vehicle`](#assign_vehicle) | HTTP `POST /dispatch/v1/assignments` | Assign vehicle | `authorization: Bearer {{secret:DISPATCH_TOKEN}}` |
| Dispatch | [`release_vehicle`](#release_vehicle) | HTTP `POST /dispatch/v1/assignments/{ride_id}/release` | Release the vehicle | `authorization: Bearer {{secret:DISPATCH_TOKEN}}` |
| Vehicle interface | [`drive_to`](#drive_to) | JSON-RPC `vehicle.drive_to` at `/fleet/rpc` | Send the vehicle to the pickup point, Drive to destination, Drive to the depot | none (see below) |
| Vehicle interface | [`signal_vehicle`](#signal_vehicle) | JSON-RPC `vehicle.signal` at `/fleet/rpc` | Guide the rider to the car | none (see below) |
| Vehicle interface | [`start_trip`](#start_trip) | JSON-RPC `vehicle.start_trip` at `/fleet/rpc` | Start the ride | none (see below) |
| Vehicle interface | [`apply_guidance`](#apply_guidance) | JSON-RPC `vehicle.apply_guidance` at `/fleet/rpc` | Continue to destination | none (see below) |
| Vehicle interface | [`pull_over`](#pull_over) | JSON-RPC `vehicle.pull_over` at `/fleet/rpc` | Pull over and drop off | none (see below) |
| Vehicle interface | [`scan_cabin`](#scan_cabin) | JSON-RPC `vehicle.scan_cabin` at `/fleet/rpc` | Check the cabin | none (see below) |
| Fleet operations | [`record_trip`](#record_trip) | HTTP `POST /fleet-ops/v1/trips` | Record the trip | `authorization: Bearer {{secret:FLEET_OPS_TOKEN}}` |
| Fleet operations | [`get_trip`](#get_trip) | HTTP `GET /fleet-ops/v1/trips/{ride_id}` | Read the ride's record | `authorization: Bearer {{secret:FLEET_OPS_TOKEN}}` |
| Payments | [`charge_payment`](#charge_payment) | HTTP `POST /payments/v1/charges` | Charge the fare | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |
| Payments | [`quote_refund`](#quote_refund) | HTTP `POST /payments/v1/refund-quotes` | Work out the refund | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |
| Payments | [`refund_payment`](#refund_payment) | HTTP `POST /payments/v1/refunds` | Pay the refund | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |
| Lost property | [`log_found_item`](#log_found_item) | HTTP `POST /lost-property/v1/items` | Log the found item | `authorization: Bearer {{secret:LOST_PROPERTY_TOKEN}}` |
| Lost property | [`book_courier`](#book_courier) | HTTP `POST /lost-property/v1/couriers` | Send by courier | `authorization: Bearer {{secret:LOST_PROPERTY_TOKEN}}` |

20 tools in all.

**HTTP.** `{name}` in a path is filled from the argument of that name. The other arguments go as query parameters for `GET`, and as a JSON body otherwise (specification 17.2). A status of 400 or more fails the call; the failure is returned to the actor and journalled as `tool.failed`, and does not by itself fail the activity. The reference adapters answer 401 to a request that carries neither an `authorization` nor an `x-api-key` header.

**JSON-RPC.** The engine sends `{"jsonrpc": "2.0", "id": <call id>, "method": <the method>, "params": <the arguments>}` and reads `result`, or fails the call on `error`. In AWA 1.1 a `jsonrpc` binding carries no headers, and a deployment's identity credentials are not sent with it (specification 17.2, 30.1): reach the vehicle interface over a network that authenticates the caller itself, such as mutual TLS, a private network or a gateway that adds the credential. A vehicle interface is safety-relevant: it must accept missions and guidance only from the operator's own hosts, and the driving system must refuse any mission it judges unsafe, whatever the workflow asks.

**What the workflow does not do.** No tool steers, brakes or accelerates the car. The driving system drives; the workflow gives it missions (drive to a place, take this guidance, stop, look in the cabin) and records what it reports. The remote assistance operator's guidance goes through `apply_guidance` as a suggestion the driving system checks before it drives it.

**Money, identifiers and personal data.** Amounts are in EUR. A ride is named by `ride_id`, a rider by `rider_id`; the reference adapters derive their identifiers from the digits of the ride id. Pickup points, destinations, messages, ratings and support requests are personal data, and a trip's record says where a person was and when: the deployment classifies every workflow as `personal_data`, and a production host journals payloads as `hash` where the law asks for it (specification 9.4). No card number goes through a tool: the payment provider holds the payment method.

## Pricing

Northlight's pricing service: the upfront fare of a ride and the fare the fare rules give after it.

### quote_fare

Quote the upfront fare of a ride from its pickup point to its destination, with the distance and the time the route should take.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/pricing/v1/quotes` |
| Request | `ride_id`: string, `pickup`: place (`address`, `lat`?, `lng`?, `landmark`?, `side`?), `destination`: place (`address`, `lat`?, `lng`?, `landmark`?, `side`?), `requested_at`?: string |
| Response read | "quote_id", "fare_eur", "distance_km", "duration_min" |
| Reference adapter | `201` with `quote_id: "Q-<digits>"` and the fare of the route: 3.20 EUR, 1.35 EUR a kilometre and 0.30 EUR a minute, at least 6 EUR, to the ten cents; the route is the scenario's `world.route`, or one derived from the ride id |
| Used by | Quote the fare |
| Secret | `authorization: Bearer {{secret:PRICING_TOKEN}}` |

### compute_fare

Compute the fare from the quote and the fare basis the decision table chose: the quote, nothing, or the share of the route driven.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/pricing/v1/fares` |
| Request | `ride_id`: string, `fare_basis`: "quote" \| "waived" \| "to_dropoff", `fare_quote_eur`: number, `distance_km`?: number, `planned_distance_km`?: number |
| Response read | "fare_eur" |
| Reference adapter | `201` with the quote, nothing for `waived`, or the share of the planned distance driven (at least 6 EUR) for `to_dropoff` |
| Used by | Compute the fare |
| Secret | `authorization: Bearer {{secret:PRICING_TOKEN}}` |

## Rider platform

The rider app and its back end: accounts, messages in the app, on the car's screen and by text message, and receipts.

### get_rider

Read a rider's account: whether the payment method is valid, the language, and the refunds of the last 90 days.

| | |
|---|---|
| Binding | `http`, `GET http://localhost:4570/riders/v1/riders/{rider_id}` |
| Request | `rider_id`: string |
| Response read | "payment_method_ok", "refunds_90d", "preferred_language" |
| Reference adapter | `200` for a rider of a scenario, with `payment_method_ok: true` and the scenario's `world.rider.refunds_90d` (0 otherwise); `404` for any other rider |
| Used by | Check rider account |
| Secret | `authorization: Bearer {{secret:RIDER_API_TOKEN}}` |

### send_rider_message

Send the rider a message: in the app, on the screen and speakers inside the vehicle, or by text message.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/rider-app/v1/messages` |
| Request | `ride_id`: string, `channel`: "app" \| "in_vehicle" \| "app_and_in_vehicle" \| "sms" \| "email", `template`: string, `title`?: string, `body`?: string |
| Response read | "message_id" |
| Reference adapter | `201` with `message_id: "MSG-<digits>-<4 digits from the template, channel and title>"`, `status: "delivered"` |
| Used by | Explain the ETA, Tell the rider the car is here, Guide the rider to the car, Explain the detour, Tell the rider the outcome, Tell the rider the item is found |
| Secret | `authorization: Bearer {{secret:RIDER_APP_TOKEN}}` |

### issue_receipt

Issue the receipt of a ride in the app and by e-mail: the fare, its basis, the route and the time.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/rider-app/v1/receipts` |
| Request | `ride_id`: string, `rider_id`?: string, `fare_eur`: number, `fare_basis`: string, `charge_id`?: string |
| Response read | "receipt_id" |
| Reference adapter | `201` with `receipt_id: "RCT-<digits>"` and its address in the app |
| Used by | Send the receipt |
| Secret | `authorization: Bearer {{secret:RIDER_APP_TOKEN}}` |

## Dispatch

Matches a ride with the nearest free vehicle that meets its needs, fixes the pickup point and keeps the ETA.

### assign_vehicle

Ask the dispatch system for the nearest free vehicle that meets the ride's needs: the vehicle, its plate and colour, the time it needs to reach the pickup point, and the exact point where it will stop.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/dispatch/v1/assignments` |
| Request | `ride_id`: string, `pickup`: place (`address`, `lat`?, `lng`?, `landmark`?, `side`?), `vehicle_requirement`?: "standard" \| "ramp", `boarding_minutes`?: integer |
| Response read | "vehicle_id", "plate", "colour", "eta_minutes", "pickup_point" |
| Reference adapter | `201` with the scenario's `world.assignment` (vehicle, plate, colour, ETA, side of the street and landmark of the pickup point), or a vehicle derived from the ride id |
| Used by | Assign vehicle |
| Secret | `authorization: Bearer {{secret:DISPATCH_TOKEN}}` |

### release_vehicle

Release the vehicle of a ride that will not take place, with the reason, and say whether a no-show fee applies.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/dispatch/v1/assignments/{ride_id}/release` |
| Request | `ride_id`: string, `vehicle_id`?: string, `reason`: string |
| Response read | "reason", "no_show_fee_eur" |
| Reference adapter | `200` with `released: true` and a no-show fee of 5 EUR when the reason is the rider's |
| Used by | Release the vehicle |
| Secret | `authorization: Bearer {{secret:DISPATCH_TOKEN}}` |

## Vehicle interface

The interface the fleet's driving systems expose to the operator: missions, signals, guidance from remote assistance, the stop and the cabin cameras. The driving system decides how to drive; these calls give it missions and read its reports. Nobody drives the car through them.

### drive_to

Give the vehicle a mission: drive to a place. The driving system plans the route and drives it on its own; the answer is its plan and, once it is there or stops, its report.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.drive_to` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`: string, `destination`: place (`address`, `lat`?, `lng`?, `landmark`?, `side`?), `purpose`?: "pickup" \| "ride" \| "depot" |
| Response read | "mission_id", route_minutes (pickup), driving_status, situation, minutes_driven, distance_km (ride), at_depot (depot) |
| Reference adapter | For `purpose: "pickup"`, the mission and its minutes; for `"ride"`, the driving system's report from the scenario's `world.ride` (`arrived` by default, or `needs_guidance` or `rider_help` with the situation); for `"depot"`, `at_depot: true` |
| Used by | Send the vehicle to the pickup point, Drive to destination, Drive to the depot |
| Secret | none (see below) |

### signal_vehicle

Make the vehicle show itself to a rider looking for it: flash its lights, sound its chime, show the rider's initials on its roof display.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.signal` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`?: string, `signal`: "flash_lights" \| "chime" \| "roof_initials" |
| Response read | "done" |
| Reference adapter | `{"done": true}` |
| Used by | Guide the rider to the car |
| Secret | none (see below) |

### start_trip

Check the doors are closed and the seat belts fastened, lock the doors and set off.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.start_trip` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`: string |
| Response read | "seat_belts_fastened" |
| Reference adapter | `{"doors_locked": true, "seat_belts_fastened": true, "started": true}` |
| Used by | Start the ride |
| Secret | none (see below) |

### apply_guidance

Hand the vehicle the guidance a remote assistance operator gave: a path or a new route the driving system checks and drives on its own, or a place to stop.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.apply_guidance` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`: string, `guidance`: string, `route_id`?: string |
| Response read | "driving_status", "minutes_driven", "distance_km" |
| Reference adapter | `accepted: true` and the report from the scenario's `world.continue` (`arrived` by default) |
| Used by | Continue to destination |
| Secret | none (see below) |

### pull_over

Stop at the nearest safe place to the destination, or to where the ride must end, and unlock the doors.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.pull_over` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`: string, `stop`: place (`address`, `lat`?, `lng`?, `landmark`?, `side`?), `reason`?: string |
| Response read | "stop", "distance_km", "duration_min" |
| Reference adapter | The stop (the scenario's `world.dropoff.stop` over the stop asked for), the distance and the minutes driven |
| Used by | Pull over and drop off |
| Secret | none (see below) |

### scan_cabin

Look inside the empty cabin with the interior cameras: an item left behind, a spill, damage.

| | |
|---|---|
| Binding | `jsonrpc`, `vehicle.scan_cabin` at `http://localhost:4570/fleet/rpc` |
| Request | `vehicle_id`: string, `ride_id`: string |
| Response read | "item_left_behind", "item_description", "cabin_ok" |
| Reference adapter | The scenario's `world.cabin`: `item_left_behind`, `item_description`; nothing left behind by default |
| Used by | Check the cabin |
| Secret | none (see below) |

## Fleet operations

The record of every trip: the route driven, the guidance given, where and why the ride ended.

### record_trip

Record the trip in fleet operations: the route driven, the time it took, the guidance given and why the ride ended where it did.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/fleet-ops/v1/trips` |
| Request | `ride_id`: string, `vehicle_id`: string, `distance_km`?: number, `duration_min`?: number, `added_minutes`?: number, `detour_cause`?: string, `end_reason`?: string, `assistance`?: string |
| Response read | "trip_id" |
| Reference adapter | `201` with `trip_id: "TRP-<digits>"` |
| Used by | Record the trip |
| Secret | `authorization: Bearer {{secret:FLEET_OPS_TOKEN}}` |

### get_trip

Read the record of a trip: the fare, the planned and the driven route, the minutes added by a detour and why, where the car stopped against the pin, and what the remote assistance did.

| | |
|---|---|
| Binding | `http`, `GET http://localhost:4570/fleet-ops/v1/trips/{ride_id}` |
| Request | `ride_id`: string |
| Response read | "fare_eur", "fare_basis", "added_minutes", "detour_cause", "dropoff_short_m", "pickup_offset_m", "refunds_90d", "end_reason" |
| Reference adapter | `200` with the fare of the route, `fare_basis: "quote"`, no detour, and the scenario's `world.trip_record` over it |
| Used by | Read the ride's record |
| Secret | `authorization: Bearer {{secret:FLEET_OPS_TOKEN}}` |

## Payments

Charges and refunds the rider's payment method on file, through the operator's payment provider.

### charge_payment

Charge the fare to the rider's payment method on file.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/payments/v1/charges` |
| Request | `ride_id`: string, `rider_id`: string, `amount_eur`: number |
| Response read | "charge_id" |
| Reference adapter | `201` with `charge_id: "CHG-<digits>"`, `status: "captured"` |
| Used by | Charge the fare |
| Secret | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |

### quote_refund

Work out a refund: the share of the fare the refund policy gives, rounded to the cent.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/payments/v1/refund-quotes` |
| Request | `ride_id`: string, `fare_eur`: number, `refund_percent`: number |
| Response read | "refund_eur" |
| Reference adapter | `200` with the fare times the percentage, to the cent |
| Used by | Work out the refund |
| Secret | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |

### refund_payment

Refund an amount to the payment method the ride was charged to.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/payments/v1/refunds` |
| Request | `ride_id`: string, `amount_eur`: number, `reason`: string |
| Response read | "refund_id", "amount_eur" |
| Reference adapter | `201` with `refund_id: "RFD-<digits>"`, `status: "refunded"`, three to five working days to reach the card |
| Used by | Pay the refund |
| Secret | `authorization: Bearer {{secret:PAYMENTS_TOKEN}}` |

## Lost property

The lost property office of the depot, and the courier partner it books.

### log_found_item

Log an item found in a vehicle with the lost property office: what it is, the vehicle, the ride, the depot it goes to.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/lost-property/v1/items` |
| Request | `ride_id`: string, `vehicle_id`: string, `description`: string |
| Response read | "item_id", "depot", "keep_until" |
| Reference adapter | `201` with `item_id: "LP-<digits>"`, the depot and `keep_until`, seven days later |
| Used by | Log the found item |
| Secret | `authorization: Bearer {{secret:LOST_PROPERTY_TOKEN}}` |

### book_courier

Book a courier to take a found item to the rider's address.

| | |
|---|---|
| Binding | `http`, `POST http://localhost:4570/lost-property/v1/couriers` |
| Request | `item_id`: string, `ride_id`: string, `delivery_window`?: string |
| Response read | "courier_booking_id", "delivery_window" |
| Reference adapter | `201` with `courier_booking_id: "CR-<digits>"` and a delivery window the next afternoon |
| Used by | Send by courier |
| Secret | `authorization: Bearer {{secret:LOST_PROPERTY_TOKEN}}` |

## The business events

The host takes these in (specification 18), from a webhook, a queue or the HTTP route `POST /api/v1/journeys/events`, as CloudEvents 1.0 with `ride_id` in `data`. Each wait is correlated on `ride_id`.

| Event | Who sends it | `data` the workflows read | What it does |
|---|---|---|---|
| `ride.requested` | Rider app | `ride_id`, `rider_id`, `rider` (`first_name`, `last_name`, `language`), `pickup` and `destination` (`address`, `lat`, `lng`), and optionally `mobility_aid` (`wheelchair`, `walker`, `cane`, `crutches`), `extra_boarding_time`, `service_animal` | starts the journey and Ride Request and Pickup |
| `ride.cancelled` | Rider app | `cancelled_by`, `reason` | the journey's exit: the host withdraws the runs under way |
| `vehicle.at_pickup` | Vehicle interface | `vehicle_at_pickup: true`, `pickup_side` (`same` or `opposite`), `pickup_offset_m` | 40 minutes, then the vehicle is released |
| `rider.boarded` | Rider app, when the rider unlocks the car and the vehicle reports the doors closed | `rider_on_board: true`, `unlocked_with` | 5 minutes, or 15 for a rider who needs time to board; then a person calls, and 10 minutes more |
| `rider.exited` | Vehicle interface | `rider_out: true` | 10 minutes, then the cabin is checked all the same |
| `ride.rated` | Rider app | `rating` (1 to 5, the measured mood), `comment` | 2 days, then the feedback is closed without one |
| `support.requested` | Rider app (help page, receipt) | `support_open: true`, `topic` (`safety` goes to a person), `message` | starts Rider Support and Refund |
| `return.option_chosen` | Rider app or text message reply | `return_method` (`courier` or `collect`) | 7 days, then the item stays in lost property |

The workflows publish `vehicle.assigned`, `ride.started`, `ride.released`, `item.left_behind`, `ride.completed`, `fare.settled`, `feedback.closed`, `support.resolved`, `item.returned` and `item.unclaimed`, with the data each lists in its event node. The journey moves on them; `ride.started` starts the ride, `ride.completed` the fare and feedback, and `item.left_behind` the lost item return. Other systems may subscribe to them.

A rider's request to support and a rating are what riders write: the deployment's `prompt_injection` guardrail reads them before any agent does, and hands the activity to a person when they carry an instruction (scenario `g-jonah-hidden-instruction`).
