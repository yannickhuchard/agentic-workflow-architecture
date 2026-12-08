# Integration points

Every system the four workflows of this example touch is a tool with a contract: a binding (HTTP or JSON-RPC), the arguments it takes, what it answers, and the secret its header names. The reference adapters in [`adapters/mock-server.mjs`](adapters/mock-server.mjs) implement all of them on one port, `4570`, with deterministic answers; a retailer replaces each with its own system, or with a thin facade in front of it that speaks the same contract.

The parameters of each tool are its JSON Schema in the workflow (`tools[].parameters`); the engine checks every call against it before the call leaves the host, and journals the call, its link and its result (specification 17). `build-definitions.py` writes them all from one table, `TOOLS`.

The systems, the products, the carrier and the retailer are fictional.

## Summary

| Tool | System | Binding | Secret | Used by |
|---|---|---|---|---|
| `register_order` | Order management | `POST /oms/v1/orders` | `OMS_TOKEN` | Register order |
| `get_order` | Order management | `GET /oms/v1/orders/{order_id}` | `OMS_TOKEN` | Summarise fraud signals, Assess return request, Understand and answer |
| `update_order_lines` | Order management | `POST /oms/v1/orders/{order_id}/lines` | `OMS_TOKEN` | Apply substitution answers, Remove short lines |
| `confirm_order` | Order management | `POST /oms/v1/orders/{order_id}/confirmation` | `OMS_TOKEN` | Confirm order |
| `cancel_order` | Order management | `POST /oms/v1/orders/{order_id}/cancellation` | `OMS_TOKEN` | Release the basket, Cancel order |
| `open_return` | Order management | `POST /oms/v1/returns` | `OMS_TOKEN` | Open return |
| `reship_order` | Order management | `POST /oms/v1/orders/{order_id}/reshipments` | `OMS_TOKEN` | Reship order |
| `authorise_payment` | Payment gateway | JSON-RPC `payments.authorise` at `/payments/rpc` | none (mutual TLS in production) | Authorise payment |
| `void_authorisation` | Payment gateway | JSON-RPC `payments.void` | none | Cancel order |
| `capture_payment` | Payment gateway | JSON-RPC `payments.capture` | none | Capture payment |
| `refund_payment` | Payment gateway | JSON-RPC `payments.refund` | none | Refund captured payment, Return uncollected order, Issue refund, Refund the claim |
| `screen_order` | Fraud screening | `POST /fraud/v1/screenings` | `FRAUD_TOKEN` | Screen for fraud |
| `get_customer_history` | Fraud screening | `GET /fraud/v1/customers/{customer_id}/history` | `FRAUD_TOKEN` | Summarise fraud signals |
| `allocate_stock` | Stock allocation | `POST /inventory/v1/allocations` | `INVENTORY_TOKEN` | Allocate stock |
| `return_to_stock` | Stock allocation | `POST /inventory/v1/returns-to-stock` | `INVENTORY_TOKEN` | Return items to stock, Return uncollected order |
| `create_pick_task` | Warehouse management | JSON-RPC `wms.pick` at `/wms/rpc` | none | Pick in warehouse |
| `search_catalogue` | Product catalogue | `GET /catalogue/v1/substitutes/{sku}` | `CATALOGUE_KEY` (`x-api-key`) | Propose substitutions |
| `get_product_reviews` | Product catalogue | `GET /catalogue/v1/products/{sku}/reviews` | `CATALOGUE_KEY` (`x-api-key`) | Propose substitutions |
| `book_shipment` | Carrier gateway | `POST /carrier/v1/shipments` | `CARRIER_TOKEN` | Book carrier |
| `track_shipment` | Carrier gateway | `GET /carrier/v1/shipments/{shipment_id}` | `CARRIER_TOKEN` | Write delay update, Understand and answer |
| `create_return_label` | Carrier gateway | `POST /carrier/v1/return-labels` | `CARRIER_TOKEN` | Issue return label |
| `open_carrier_claim` | Carrier gateway | `POST /carrier/v1/claims` | `CARRIER_TOKEN` | Open lost parcel claim |
| `send_message` | Customer messaging | `POST /messaging/v1/messages` | `MESSAGING_TOKEN` | Offer substitutes, Confirm order, Notify ready for collection, Send dispatch notice, Write delay update, Issue goodwill voucher, Issue return label, Issue refund, Decline return |
| `check_voucher` | Loyalty programme | `POST /loyalty/v1/vouchers/{voucher_code}/eligibility` | `LOYALTY_TOKEN` | Understand and answer |
| `issue_voucher` | Loyalty programme | `POST /loyalty/v1/vouchers` | `LOYALTY_TOKEN` | Issue goodwill voucher, Reissue voucher |
| `analyse_photos` | Photo damage assessment | `POST /vision/v1/damage-assessments` | `VISION_KEY` (`x-api-key`) | Assess return request |
| `open_case` | Customer service desk | `POST /crm/v1/cases` | `CRM_TOKEN` | Open case |
| `send_reply` | Customer service desk | `POST /crm/v1/cases/{case_id}/replies` | `CRM_TOKEN` | Send answer |
| `close_case` | Customer service desk | `POST /crm/v1/cases/{case_id}/closure` | `CRM_TOKEN` | Close case |

An HTTP tool sends `authorization: Bearer {{secret:NAME}}` or `x-api-key: {{secret:NAME}}`; the host fills the secret from its store and never journals it. A JSON-RPC binding carries no header: put the payment gateway and the warehouse management system behind mutual TLS or an API gateway.

## What the reference adapters answer

The adapters are stateless: the same request gets the same answer. For an order named in `scenarios/*.json`, they answer from that scenario's `order` and `world`; for any other order, a default derived from its identifier.

| Tool | Answer |
|---|---|
| `register_order` | `order_number` (`T-` and the digits of the order), the priced `lines`, `goods_eur`, `delivery_fee_eur` (4.90 EUR under 50 EUR for a home delivery), `order_total_eur`, `first_order`, `account_age_days` |
| `get_order` | The order as priced, its channel and delivery method, and what the scenario's `world.record` adds (when it was delivered, the paid amount, the return) |
| `update_order_lines` | The lines and the total after the changes: a `substitute` is charged at most the price of the product ordered; a `remove` is not charged. `substitutes_accepted`, `lines_removed` |
| `confirm_order` | `confirmation_id`, `promised_by`: two hours for a click-and-collect order, the day after next for a home delivery |
| `authorise_payment` | `authorisation_id`, `status` (`authorised`, or `challenge_required` with the 3-D Secure `challenge` when the scenario says so), `card_country` |
| `capture_payment`, `refund_payment`, `void_authorisation` | `capture_id`, `refund_id` with `amount_eur`, or `status: voided` |
| `screen_order` | `screening_id`, `fraud_score` (0 to 1), `signals`, `address_mismatch` |
| `get_customer_history` | `account_age_days`, `orders`, `chargebacks`, `delivery_addresses` |
| `allocate_stock` | `fulfilment_source` (`store` or `warehouse`), `store_id`, `location`, the `short_lines` with their prices, `short_count` |
| `search_catalogue` | The candidates that can replace the product: name, price, `dietary`, `meets_dietary_needs` for the needs passed, `price_difference_eur` |
| `get_product_reviews` | `average_rating` and the `reviews`; one scenario's reviews carry an instruction aimed at an AI, which the activity's guardrail blocks |
| `create_pick_task` | `pick_id`, `picked_count`, `parcels`, `packed` |
| `book_shipment` | `shipment_id` (`SHP-`), `tracking_url`, `expected_delivery` |
| `track_shipment` | For a shipment (`SHP-`), the scenario's `world.tracking`; for a return label (`LBL-`), its `world.return_tracking`; otherwise in transit, expected tomorrow |
| `create_return_label` | `label_id` (`LBL-`), `drop_off_by` (14 days), `label_url` |
| `open_carrier_claim` | `carrier_claim_id`, `status: open` |
| `send_message` | `message_id`; for `ready_for_collection`, a four-digit `collection_code` |
| `check_voucher` | `eligible`, `eligible_amount_eur`, `excluded_lines` and a `reason`: voucher `LOY-10-60` gives 10 EUR from 60 EUR of goods, gift cards excluded |
| `issue_voucher` | `voucher_code` (`GW-`), `amount_eur`, `valid_until` |
| `analyse_photos` | `damage_found`, `packaging_damaged`, and the `findings` the scenario's `world.photos` give for each photo |
| `open_case`, `send_reply`, `close_case` | `case_id` (`CASE-`) with `contacts_about_order`, `reply_id`, `status: closed` |

## The business events

The host receives these from the shop, the bank, the carrier, the stores and the calendar, with `order_id` as the correlation key (specification 18):

| Event | From | Effect |
|---|---|---|
| `order.placed` | Web shop, app | Starts the journey and the Order and Payment workflow; its data is the order |
| `payment.authenticated` | Payment gateway | Ends the 3-D Secure wait (30 minutes) |
| `substitution.answered` | App | The customer's answer to each substitute, as `changes`; the wait is 2 hours |
| `collection.not_ready` | Store kiosk | The customer came to collect and the order was not ready (a moment of truth) |
| `order.collected` | Store till | Ends the 7-day wait for a collection |
| `order.cancelled_by_customer` | App, store | Ends the journey (exit); the runs in flight are cancelled and compensated |
| `parcel.delivered` | Carrier | Ends the 3-day wait, or the 10 more days after a delay update; carries `handover`, `days_late`, the proof of delivery |
| `return.requested` | Web shop, app | Starts Return and Refund: the lines, the reason, the photos |
| `return.dropped_off` | Carrier | A touchpoint: the return was handed to the carrier |
| `return.received` | Returns centre | Ends the 14-day wait for a return |
| `return_window.closed` | Order management calendar | The 14 days to send the order back are over |
| `service.contacted` | Contact form, chat | Starts Customer Service Case |
| `reshipment.delivered` | Carrier | Ends the 7-day wait for an order sent again |
| `survey.answered` | Survey tool | A measured mood, satisfaction from 1 to 5 |

The workflows publish these; the journey moves on them (specification 18.2, 19.5):

| Event | Published by | Data |
|---|---|---|
| `order.registered` | Order and Payment | `order_registered`, `order_number`, `first_order` |
| `payment.cleared` | Order and Payment | `authorisation_id`, `fraud_score`, `fraud_outcome`, `fraud_decision` |
| `order.confirmed` | Order and Payment | The confirmed lines and total, the delivery method, the fulfilment source, `promised_by`, `loyalty_tier`; starts Fulfilment and Delivery |
| `checkout.abandoned`, `order.cancelled` | Order and Payment | The reason; both end the journey |
| `order.ready_for_collection`, `order.dispatched` | Fulfilment and Delivery | The collection code, or the shipment and its tracking |
| `order.handed_over` | Fulfilment and Delivery | `handed_over`, `handover`, `days_late`, `goodwill_voucher_eur`: the journey's goal |
| `order.uncollected` | Fulfilment and Delivery | Ends the journey |
| `delivery.lost` | Fulfilment and Delivery | The carrier claim; `problem_open` |
| `return.opened`, `refund.issued`, `return.declined` | Return and Refund | The return, the refund, or why it was declined; `return_open` |
| `case.closed` | Customer Service Case | The resolution; `problem_open` |

## Hosts

`deployment.json` lists the only host the tools may reach, `localhost:4570`. In production, list your systems' hosts in `tools.allowed_hosts` instead: nothing else can be called.
