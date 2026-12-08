#!/usr/bin/env python3
"""
Writes the definitions of this example: the five workflows of a ride in a driverless car with a ride-hailing
operator, and the journey of a rider from the request in the app to the rating, the support desk and the
lost property office. Identifiers are derived from names, so the output is stable: running this again writes
the same files.

    python3 examples/autonomous-ride/build-definitions.py

The operator (Northlight Mobility), the city (Port Calder), its streets and every person are fictional. The
fare and refund rules are terms of this fictional operator, kept as data in decision tables; FACTS.md says
which of what the example takes as given is a commonly reported experience of driverless services and which
is a term invented for it.
"""
import json
import pathlib
import uuid

HERE = pathlib.Path(__file__).parent
NS = uuid.UUID("6ba7b811-9dad-11d1-80b4-00c04fd430c8")
# Where the reference adapters listen (adapters/mock-server.mjs). An operator replaces these addresses with its own systems.
ADAPTERS = "http://localhost:4570"


def kit(prefix):
    u = lambda name: str(uuid.uuid5(NS, f"awa-example:autonomous-ride:{prefix}:{name}"))

    def act(title, actor, role, desc, **x):
        return {"id": u(title), "name": title, "role_id": u("role:" + role), "actor_type": actor, "description": desc, **x}

    def edge(a, b, key=None, **x):
        return {"id": u(f"{a}->{b}" + (f":{key}" if key else "")), "source_id": u(a), "target_id": u(b), **x}

    def ev(title, kind, desc=None, join=None, **definition):
        event = {"id": u(title), "name": title, "event_type": kind}
        if desc:
            event["description"] = desc
        if join:
            event["join"] = join
        if definition:
            event["event_definition"] = definition
        return event

    def role(key, title, actor, desc, model=None, capabilities=None):
        r = {"id": u("role:" + key), "name": title, "actor_type": actor, "description": desc}
        if capabilities:
            r["capabilities"] = capabilities
        if model:
            r["ai_model_config"] = {"model_id": model, "temperature": 0.2}
        return r

    return u, act, edge, ev, role


def http(method, path, secret=None, header="authorization"):
    binding = {"kind": "http", "method": method, "url": ADAPTERS + path}
    if secret:
        binding["headers"] = {header: f"Bearer {{{{secret:{secret}}}}}" if header == "authorization" else f"{{{{secret:{secret}}}}}"}
    return binding


def jsonrpc(path, method):
    return {"kind": "jsonrpc", "endpoint": ADAPTERS + path, "method": method}


def obj(required, **properties):
    return {"type": "object", "required": list(required), "properties": properties}


S = {"type": "string"}
N = {"type": "number"}
B = {"type": "boolean"}
I0 = {"type": "integer", "minimum": 0}
EUR = {"type": "number", "minimum": 0}
CONF = {"type": "number", "minimum": 0, "maximum": 1}
PLACE = obj(["address"], address=S, lat=N, lng=N, landmark=S, side=S)
CLAIMS = ["detour_delay", "dropoff_short", "wrong_pickup_point", "fare_error", "no_show_fee", "other"]
FEEDBACK = ["praise", "pickup", "route", "comfort", "safety", "fare", "lost_item", "other"]

# --- The integration points: every tool is one an operator replaces with its own system (INTEGRATION.md) ---
TOOLS = {
    "quote_fare": {
        "name": "quote_fare", "description": "Quote the upfront fare of a ride from its pickup point to its destination, with the distance and the time the route should take.",
        "parameters": obj(["ride_id", "pickup", "destination"], ride_id=S, pickup=PLACE, destination=PLACE, requested_at=S),
        "binding": http("POST", "/pricing/v1/quotes", "PRICING_TOKEN"),
    },
    "get_rider": {
        "name": "get_rider", "description": "Read a rider's account: whether the payment method is valid, the language, and the refunds of the last 90 days.",
        "parameters": obj(["rider_id"], rider_id=S),
        "binding": http("GET", "/riders/v1/riders/{rider_id}", "RIDER_API_TOKEN"),
    },
    "assign_vehicle": {
        "name": "assign_vehicle", "description": "Ask the dispatch system for the nearest free vehicle that meets the ride's needs: the vehicle, its plate and colour, the time it needs to reach the pickup point, and the exact point where it will stop.",
        "parameters": obj(["ride_id", "pickup"], ride_id=S, pickup=PLACE, vehicle_requirement={"type": "string", "enum": ["standard", "ramp"]}, boarding_minutes=I0),
        "binding": http("POST", "/dispatch/v1/assignments", "DISPATCH_TOKEN"),
    },
    "release_vehicle": {
        "name": "release_vehicle", "description": "Release the vehicle of a ride that will not take place, with the reason, and say whether a no-show fee applies.",
        "parameters": obj(["ride_id", "reason"], ride_id=S, vehicle_id=S, reason=S),
        "binding": http("POST", "/dispatch/v1/assignments/{ride_id}/release", "DISPATCH_TOKEN"),
    },
    "send_rider_message": {
        "name": "send_rider_message", "description": "Send the rider a message: in the app, on the screen and speakers inside the vehicle, or by text message.",
        "parameters": obj(["ride_id", "channel", "template"], ride_id=S, channel={"type": "string", "enum": ["app", "in_vehicle", "app_and_in_vehicle", "sms", "email"]},
                          template=S, title=S, body=S),
        "binding": http("POST", "/rider-app/v1/messages", "RIDER_APP_TOKEN"),
    },
    "drive_to": {
        "name": "drive_to", "description": "Give the vehicle a mission: drive to a place. The driving system plans the route and drives it on its own; the answer is its plan and, once it is there or stops, its report.",
        "parameters": obj(["vehicle_id", "ride_id", "destination"], vehicle_id=S, ride_id=S, destination=PLACE, purpose={"type": "string", "enum": ["pickup", "ride", "depot"]}),
        "binding": jsonrpc("/fleet/rpc", "vehicle.drive_to"),
    },
    "signal_vehicle": {
        "name": "signal_vehicle", "description": "Make the vehicle show itself to a rider looking for it: flash its lights, sound its chime, show the rider's initials on its roof display.",
        "parameters": obj(["vehicle_id", "signal"], vehicle_id=S, ride_id=S, signal={"type": "string", "enum": ["flash_lights", "chime", "roof_initials"]}),
        "binding": jsonrpc("/fleet/rpc", "vehicle.signal"),
    },
    "start_trip": {
        "name": "start_trip", "description": "Check the doors are closed and the seat belts fastened, lock the doors and set off.",
        "parameters": obj(["vehicle_id", "ride_id"], vehicle_id=S, ride_id=S),
        "binding": jsonrpc("/fleet/rpc", "vehicle.start_trip"),
    },
    "apply_guidance": {
        "name": "apply_guidance", "description": "Hand the vehicle the guidance a remote assistance operator gave: a path or a new route the driving system checks and drives on its own, or a place to stop.",
        "parameters": obj(["vehicle_id", "ride_id", "guidance"], vehicle_id=S, ride_id=S, guidance=S, route_id=S),
        "binding": jsonrpc("/fleet/rpc", "vehicle.apply_guidance"),
    },
    "pull_over": {
        "name": "pull_over", "description": "Stop at the nearest safe place to the destination, or to where the ride must end, and unlock the doors.",
        "parameters": obj(["vehicle_id", "ride_id", "stop"], vehicle_id=S, ride_id=S, stop=PLACE, reason=S),
        "binding": jsonrpc("/fleet/rpc", "vehicle.pull_over"),
    },
    "scan_cabin": {
        "name": "scan_cabin", "description": "Look inside the empty cabin with the interior cameras: an item left behind, a spill, damage.",
        "parameters": obj(["vehicle_id", "ride_id"], vehicle_id=S, ride_id=S),
        "binding": jsonrpc("/fleet/rpc", "vehicle.scan_cabin"),
    },
    "record_trip": {
        "name": "record_trip", "description": "Record the trip in fleet operations: the route driven, the time it took, the guidance given and why the ride ended where it did.",
        "parameters": obj(["ride_id", "vehicle_id"], ride_id=S, vehicle_id=S, distance_km=N, duration_min=N, added_minutes=N, detour_cause=S, end_reason=S, assistance=S),
        "binding": http("POST", "/fleet-ops/v1/trips", "FLEET_OPS_TOKEN"),
    },
    "get_trip": {
        "name": "get_trip", "description": "Read the record of a trip: the fare, the planned and the driven route, the minutes added by a detour and why, where the car stopped against the pin, and what the remote assistance did.",
        "parameters": obj(["ride_id"], ride_id=S),
        "binding": http("GET", "/fleet-ops/v1/trips/{ride_id}", "FLEET_OPS_TOKEN"),
    },
    "compute_fare": {
        "name": "compute_fare", "description": "Compute the fare from the quote and the fare basis the decision table chose: the quote, nothing, or the share of the route driven.",
        "parameters": obj(["ride_id", "fare_basis", "fare_quote_eur"], ride_id=S, fare_basis={"type": "string", "enum": ["quote", "waived", "to_dropoff"]},
                          fare_quote_eur=EUR, distance_km=N, planned_distance_km=N),
        "binding": http("POST", "/pricing/v1/fares", "PRICING_TOKEN"),
    },
    "charge_payment": {
        "name": "charge_payment", "description": "Charge the fare to the rider's payment method on file.",
        "parameters": obj(["ride_id", "rider_id", "amount_eur"], ride_id=S, rider_id=S, amount_eur={"type": "number", "exclusiveMinimum": 0}),
        "binding": http("POST", "/payments/v1/charges", "PAYMENTS_TOKEN"),
    },
    "issue_receipt": {
        "name": "issue_receipt", "description": "Issue the receipt of a ride in the app and by e-mail: the fare, its basis, the route and the time.",
        "parameters": obj(["ride_id", "fare_eur", "fare_basis"], ride_id=S, rider_id=S, fare_eur=EUR, fare_basis=S, charge_id=S),
        "binding": http("POST", "/rider-app/v1/receipts", "RIDER_APP_TOKEN"),
    },
    "quote_refund": {
        "name": "quote_refund", "description": "Work out a refund: the share of the fare the refund policy gives, rounded to the cent.",
        "parameters": obj(["ride_id", "fare_eur", "refund_percent"], ride_id=S, fare_eur=EUR, refund_percent={"type": "number", "minimum": 0, "maximum": 100}),
        "binding": http("POST", "/payments/v1/refund-quotes", "PAYMENTS_TOKEN"),
    },
    "refund_payment": {
        "name": "refund_payment", "description": "Refund an amount to the payment method the ride was charged to.",
        "parameters": obj(["ride_id", "amount_eur", "reason"], ride_id=S, amount_eur={"type": "number", "exclusiveMinimum": 0}, reason=S),
        "binding": http("POST", "/payments/v1/refunds", "PAYMENTS_TOKEN"),
    },
    "log_found_item": {
        "name": "log_found_item", "description": "Log an item found in a vehicle with the lost property office: what it is, the vehicle, the ride, the depot it goes to.",
        "parameters": obj(["ride_id", "vehicle_id", "description"], ride_id=S, vehicle_id=S, description=S),
        "binding": http("POST", "/lost-property/v1/items", "LOST_PROPERTY_TOKEN"),
    },
    "book_courier": {
        "name": "book_courier", "description": "Book a courier to take a found item to the rider's address.",
        "parameters": obj(["item_id", "ride_id"], item_id=S, ride_id=S, delivery_window=S),
        "binding": http("POST", "/lost-property/v1/couriers", "LOST_PROPERTY_TOKEN"),
    },
}

# Guardrails an activity declares (specification 31). The deployment adds its own (deployment.json).
PERSONAL_DATA_IN = lambda u, name: {
    "id": u(f"guardrail:{name}:personal-data"), "name": "Phone numbers, e-mail addresses and card numbers in what the agent writes", "stages": ["output"],
    "check": {"kind": "personal_data", "categories": ["email", "phone", "credit_card"]}, "action": "redact",
}


def write(name, data):
    (HERE / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def rider_context(u, description):
    return {
        "id": u("context:rider_profile"), "name": "rider_profile", "type": "data", "sync_pattern": "shared_state",
        "description": description,
        "schema": obj(["first_name"], first_name=S, preferred_language=S, mobility_aid=S, extra_boarding_time=B, service_animal=B, accessibility_note=S),
    }


# =====================================================================================================
# 1. Ride request and pickup (journey stages 1 to 3)
# =====================================================================================================
u, act, edge, ev, role = kit("pickup")
PICKUP_ID = u("workflow")
PROFILE = u("context:rider_profile")
read_profile = [{"context_id": PROFILE, "access_mode": "read"}]
pickup = {
    "$schema": "https://awa.io/schema/awa.schema.json", "id": PICKUP_ID, "name": "Ride Request and Pickup", "version": "1.0.0", "awa_version": "1.1",
    "description": "From a ride requested in the app to the rider on board: the upfront fare, the rider's needs for boarding, a vehicle assigned by the dispatch system, the ETA and the pickup point explained in plain words, the driverless car sent to the pickup point, and help to find it: an agent's directions when it stopped away from the pin, a person's call when the rider still cannot find it, and a longer wait for a rider who needs time to board.",
    "roles": [
        role("app", "Rider app", "application", "Northlight's rider app: requests, notifications, unlocking the car."),
        role("pricing", "Pricing service", "application", "Quotes the upfront fare of a ride."),
        role("dispatch", "Dispatch system", "application", "Matches a ride with the nearest free vehicle that meets its needs, and keeps its ETA."),
        role("explainer", "Trip explainer", "ai_agent", "Tells the rider, in plain words, which car is coming, when, and exactly where to meet it. Never promises a time the dispatch system did not give.",
             "tier:fast", ["rider communication", "maps and pickup points"]),
        role("vehicle", "Driving system", "robot",
             "The vehicle's automated driving system: it drives without a driver inside the service area, stops, unlocks and reports what it sees. It decides how to drive; the workflow gives it missions and records what it reports."),
        role("guide", "Pickup guide", "ai_agent", "Helps a rider who cannot see the car: which side of the street, how far, what landmark, and makes the car show itself.",
             "tier:balanced", ["pedestrian directions", "rider communication"]),
        role("support", "Rider support specialist", "human", "A person at Northlight's rider support who calls a rider, guides them and, when needed, takes over from an agent."),
    ],
    "contexts": [rider_context(u, "The rider as the agents that serve them need to know them: first name, language and what they need to board. No payment data and no trip history in it.")],
    "events": [
        ev("Ride requested", "start", "The rider asks for a ride in the app: pickup point, destination and any needs for boarding.", name="ride.requested"),
        ev("Vehicle assigned", "message", "Tell the journey which vehicle comes and when.", name="vehicle.assigned",
           mode="publish", data=["ride_id", "vehicle_id", "vehicle_plate", "vehicle_colour", "eta_minutes", "pickup_point", "vehicle_assigned"]),
        ev("Vehicle at the pickup point", "message",
           "Wait for the vehicle to report that it has stopped at the pickup point, with the side of the street and its distance from the pin. If it has not after 40 minutes, the ride is released.",
           name="vehicle.at_pickup", correlation_key="ride_id", timeout="PT40M", timeout_edge_id=u("Vehicle at the pickup point->Release the vehicle")),
        ev("Rider on board", "message", "Wait for the rider to unlock the car in the app and get in: five minutes, the usual boarding window.",
           name="rider.boarded", correlation_key="ride_id", timeout="PT5M", timeout_edge_id=u("Rider on board->Call the rider")),
        ev("Rider on board, extra time", "message", "Wait fifteen minutes for a rider who needs time to board: a mobility aid, a service animal, or extra time asked for in the app.",
           name="rider.boarded", correlation_key="ride_id", timeout="PT15M", timeout_edge_id=u("Rider on board, extra time->Call the rider")),
        ev("Rider on board after a call", "message", "Wait ten more minutes once a person has called the rider.",
           name="rider.boarded", correlation_key="ride_id", timeout="PT10M", timeout_edge_id=u("Rider on board after a call->Release the vehicle")),
        ev("Ride started", "message", "Tell the journey the rider is on board and the ride begins: the ride workflow takes over.", name="ride.started",
           mode="publish", data=["ride_id", "rider_id", "rider", "pickup_point", "destination", "fare_quote_eur", "quote_id", "planned_distance_km", "vehicle_id", "vehicle_plate", "ride_started"]),
        ev("Ride released", "message", "Tell the journey the ride will not take place, and why.", name="ride.released",
           mode="publish", data=["ride_id", "release_reason", "no_show_fee_eur"]),
        ev("On the way", "end"),
        ev("Released", "end"),
    ],
    "activities": [
        act("Quote the fare", "application", "pricing", "Quote the upfront fare: what the rider pays whatever the traffic and any detour.",
            tools=[TOOLS["quote_fare"]], retry={"max_attempts": 3, "initial_delay": "PT1S"}),
        act("Check rider account", "application", "app", "Check the rider's payment method and record what the agents need to know of the rider.",
            tools=[TOOLS["get_rider"]], context_bindings=[{"context_id": PROFILE, "access_mode": "write"}]),
        act("Assign vehicle", "application", "dispatch", "Assign the nearest free vehicle that meets the ride's needs, and fix the pickup point.",
            tools=[TOOLS["assign_vehicle"]], retry={"max_attempts": 3, "initial_delay": "PT2S", "backoff_multiplier": 2}),
        act("Explain the ETA", "ai_agent", "explainer",
            "Tell the rider which car is coming (colour and plate), when it will be there, and exactly where to meet it, in the rider's language.",
            procedure="Read the assignment. Say the colour and the plate of the car, the minutes the dispatch system gives (never fewer), and the pickup point with its side of the street and a landmark. If the ETA is long, say why in one sentence. Say how to unlock the car in the app and how to reach a person. Send it in the app.",
            tools=[TOOLS["send_rider_message"]], context_bindings=read_profile,
            outcome_contract={
                "output_schema": obj(["message", "eta_stated", "pickup_point_stated", "vehicle_described", "confidence"],
                                     message={"type": "string", "minLength": 60}, eta_stated=B, pickup_point_stated=B, vehicle_described=B, confidence=CONF, message_id=S),
                "postconditions": [
                    {"name": "States the ETA the dispatch system gave", "expression": "eta_stated == true"},
                    {"name": "States where to meet the car", "expression": "pickup_point_stated == true"},
                    {"name": "Describes the car: colour and plate", "expression": "vehicle_described == true"},
                ],
                "budgets": {"max_attempts": 2, "max_duration": "PT1M", "max_tokens": 4000, "max_tool_calls": 2},
                "on_violation": "escalate_human",
            }),
        act("Send the vehicle to the pickup point", "robot", "vehicle", "Give the vehicle its mission: drive to the pickup point and stop as close to the pin as it safely can.",
            tools=[TOOLS["drive_to"]]),
        act("Tell the rider the car is here", "application", "app", "Notify the rider that the car has stopped: where, on which side of the street, and how to unlock it.",
            tools=[TOOLS["send_rider_message"]]),
        act("Guide the rider to the car", "ai_agent", "guide",
            "Help a rider whose car stopped on the other side of the street or away from the pin: the side, the distance, a landmark, and the car showing itself.",
            procedure="Read where the car stopped against the pin. Tell the rider, in two short sentences, which side of the street and how far, with a landmark they can see. Make the car flash its lights and show the rider's initials on its roof. Never tell a rider to cross where there is no crossing. Say how sure you are that the rider can find it.",
            tools=[TOOLS["send_rider_message"], TOOLS["signal_vehicle"]], context_bindings=read_profile,
            outcome_contract={
                "output_schema": obj(["message", "side_of_street_stated", "landmark_given", "vehicle_signalled", "confidence"],
                                     message={"type": "string", "minLength": 60}, side_of_street_stated=B, landmark_given=B, vehicle_signalled=B,
                                     distance_m={"type": "number", "minimum": 0}, confidence=CONF),
                "postconditions": [
                    {"name": "Says which side of the street", "expression": "side_of_street_stated == true"},
                    {"name": "Gives a landmark", "expression": "landmark_given == true"},
                    {"name": "Sure enough the rider can find the car", "expression": "confidence >= 0.7"},
                ],
                "budgets": {"max_attempts": 2, "max_duration": "PT1M", "max_tokens": 6000, "max_tool_calls": 4},
                "on_violation": "escalate_human",
            }),
        act("Call the rider", "human", "support",
            "A rider support specialist calls a rider who has not boarded: finds out where they are, guides them to the car, and keeps the car waiting a little longer.",
            outcome_contract={"output_schema": obj(["rider_reached", "note"], rider_reached=B, rider_location=S, note={"type": "string", "minLength": 10})}),
        act("Start the ride", "robot", "vehicle", "Check the doors are closed and the seat belts fastened, lock the doors and set off.",
            tools=[TOOLS["start_trip"]]),
        act("Release the vehicle", "application", "dispatch", "Release the vehicle of a ride that will not take place: the car never reached the pickup point, or the rider never reached the car.",
            tools=[TOOLS["release_vehicle"]]),
    ],
    "decision_nodes": [
        {
            "id": u("Boarding needs"), "name": "Boarding needs",
            "description": "How long the car waits for the rider to board, and the vehicle the ride needs, from what the rider said in the app. THE WINDOWS ARE TERMS OF THIS FICTIONAL OPERATOR.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "mobility_aid", "label": "Mobility aid", "type": "string"}, {"name": "extra_boarding_time", "label": "Extra time asked for", "type": "boolean"},
                           {"name": "service_animal", "label": "Service animal", "type": "boolean"}],
                "outputs": [{"name": "extended_boarding", "type": "boolean"}, {"name": "boarding_minutes", "type": "number"}, {"name": "vehicle_requirement", "type": "string"}],
                "rules": [
                    {"description": "A wheelchair: a vehicle with a ramp, and fifteen minutes to board", "input_entries": ['"wheelchair"', "-", "-"], "output_entries": [True, 15, "ramp"]},
                    {"description": "A walker, a cane or crutches: fifteen minutes to board", "input_entries": ['"walker", "cane", "crutches"', "-", "-"], "output_entries": [True, 15, "standard"]},
                    {"description": "Extra time asked for in the app", "input_entries": ["-", "true", "-"], "output_entries": [True, 15, "standard"]},
                    {"description": "A service animal", "input_entries": ["-", "-", "true"], "output_entries": [True, 15, "standard"]},
                    {"description": "Everyone else: the usual five minutes", "input_entries": ["-", "-", "-"], "output_entries": [False, 5, "standard"]},
                ],
            },
            "default_output_edge_id": u("Boarding needs->Assign vehicle"),
        },
        {
            "id": u("Pickup point check"), "name": "Pickup point check",
            "description": "Where the car stopped against the pin the rider set: on the other side of the street, or more than 40 metres away, the pickup guide helps at once; otherwise the car waits for the rider for the boarding window of the ride.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "pickup_side", "label": "Side of the street", "type": "string"}, {"name": "pickup_offset_m", "label": "Distance from the pin (m)", "type": "number"},
                           {"name": "extended_boarding", "label": "Longer boarding window", "type": "boolean"}],
                "outputs": [{"name": "pickup_guidance", "type": "string"}],
                "rules": [
                    {"description": "Stopped on the other side of the street", "input_entries": ['"opposite"', "-", "-"], "output_entries": ["guide"],
                     "output_edge_id": u("Pickup point check->Guide the rider to the car")},
                    {"description": "Stopped more than 40 m from the pin", "input_entries": ["-", "> 40", "-"], "output_entries": ["guide"],
                     "output_edge_id": u("Pickup point check->Guide the rider to the car")},
                    {"description": "At the pin, a rider who needs time to board", "input_entries": ["-", "-", "true"], "output_entries": ["extra_time"],
                     "output_edge_id": u("Pickup point check->Rider on board, extra time")},
                ],
            },
            "default_output_edge_id": u("Pickup point check->Rider on board"),
        },
    ],
    "edges": [
        edge("Ride requested", "Quote the fare"),
        edge("Quote the fare", "Check rider account"),
        edge("Check rider account", "Boarding needs"),
        edge("Boarding needs", "Assign vehicle"),
        edge("Assign vehicle", "Explain the ETA"),
        edge("Explain the ETA", "Vehicle assigned"),
        edge("Vehicle assigned", "Send the vehicle to the pickup point"),
        edge("Send the vehicle to the pickup point", "Vehicle at the pickup point"),
        edge("Vehicle at the pickup point", "Tell the rider the car is here"),
        edge("Vehicle at the pickup point", "Release the vehicle", label="not there in 40 minutes"),
        edge("Tell the rider the car is here", "Pickup point check"),
        {**edge("Pickup point check", "Guide the rider to the car"), "label": "away from the pin"},
        {**edge("Pickup point check", "Rider on board, extra time"), "label": "needs time to board"},
        {**edge("Pickup point check", "Rider on board"), "label": "at the pin"},
        edge("Guide the rider to the car", "Rider on board, extra time", condition="extended_boarding == true", label="needs time to board"),
        edge("Guide the rider to the car", "Rider on board", is_default=True),
        edge("Rider on board", "Start the ride"),
        edge("Rider on board", "Call the rider", label="not on board in 5 minutes"),
        edge("Rider on board, extra time", "Start the ride"),
        edge("Rider on board, extra time", "Call the rider", label="not on board in 15 minutes"),
        edge("Call the rider", "Rider on board after a call"),
        edge("Rider on board after a call", "Start the ride"),
        edge("Rider on board after a call", "Release the vehicle", label="not on board 10 minutes after the call"),
        edge("Start the ride", "Ride started"),
        edge("Ride started", "On the way"),
        edge("Release the vehicle", "Ride released"),
        edge("Ride released", "Released"),
    ],
}
write("ride-request-and-pickup.awa.json", pickup)

# =====================================================================================================
# 2. The ride and remote assistance (journey stage 4)
# =====================================================================================================
u, act, edge, ev, role = kit("ride")
RIDE_ID = u("workflow")
ride = {
    "$schema": "https://awa.io/schema/awa.schema.json", "id": RIDE_ID, "name": "Ride and Remote Assistance", "version": "1.0.0", "awa_version": "1.1",
    "description": "The ride itself: the driving system drives to the destination and reports when it arrives, when it cannot go on without guidance (a construction zone, an emergency scene, a closed road), or when the rider pressed the help button. A remote assistance operator, a person, answers the vehicle; a rider support specialist, a person, answers the rider; the trip explainer tells the rider why the route changed. Then the drop-off, the cabin check for anything left behind, and the record of the trip.",
    "roles": [
        role("vehicle", "Driving system", "robot",
             "The vehicle's automated driving system. It drives, decides how to drive, and asks for guidance when it cannot decide alone; nobody drives it remotely."),
        role("remote", "Remote assistance operator", "human",
             "A person in Northlight's remote operations centre who answers a vehicle's request for guidance: confirms a path, chooses a new route or where to stop. Gives guidance; the driving system stays in charge of driving."),
        role("explainer", "Trip explainer", "ai_agent", "Tells the rider, in plain words, why the car stopped or changed its route, how many minutes it adds, and how to reach a person.",
             "tier:balanced", ["rider communication", "traffic and routing"]),
        role("support", "Rider support specialist", "human", "A person who answers a rider who pressed the help button: talks to them through the car's speakers, decides with them whether to go on or stop, and sends help."),
        role("fleet-ops", "Fleet operations", "application", "Northlight's fleet operations system: trips, incidents and vehicles."),
    ],
    "events": [
        ev("Ride started", "start", "The rider is on board and the car sets off.", name="ride.started"),
        ev("Rider out of the car", "message", "Wait for the vehicle to report the doors closed with nobody inside. After ten minutes the cabin is checked all the same.",
           name="rider.exited", correlation_key="ride_id", timeout="PT10M", timeout_edge_id=u("Rider out of the car->Check the cabin:timeout")),
        ev("Item left behind", "message", "Tell the journey and the lost property office that something was left in the car.", name="item.left_behind",
           mode="publish", data=["ride_id", "rider_id", "rider", "vehicle_id", "item_description", "item_left_behind", "lost_item_open"]),
        ev("Ride completed", "message", "Tell the journey where and how the ride ended: the fare is computed from it.", name="ride.completed",
           mode="publish", data=["ride_id", "rider_id", "rider", "vehicle_id", "fare_quote_eur", "quote_id", "planned_distance_km", "distance_km", "duration_min",
                                 "added_minutes", "detour_cause", "arrived", "arrived_at_destination", "ended_early", "end_reason", "item_left_behind", "trip_id"]),
        ev("Trip closed", "end"),
    ],
    "activities": [
        act("Drive to destination", "robot", "vehicle",
            "Drive to the destination. Report when the car has arrived, when it has stopped and needs guidance to go on, or when the rider pressed the help button.",
            tools=[TOOLS["drive_to"]]),
        act("Guide the vehicle", "human", "remote",
            "A remote assistance operator looks at what the vehicle sees and answers its request: a path around the obstacle, a new route, waiting, or ending the ride at a safe place near the destination.",
            sla={"id": u("sla:remote-assistance"), "name": "A vehicle's request answered within three minutes", "target_time": "PT1M", "max_time": "PT3M",
                 "escalation_policy": {"breach_action": "record", "notify_roles": [u("role:remote")]}},
            outcome_contract={"output_schema": obj(["guidance", "added_minutes", "detour_cause", "note"],
                                                   guidance={"type": "string", "enum": ["reroute", "wait_and_proceed", "end_ride_near_destination"]},
                                                   added_minutes={"type": "number", "minimum": 0}, detour_cause=S, route_id=S, note={"type": "string", "minLength": 10})}),
        act("Explain the detour", "ai_agent", "explainer",
            "Tell the rider, on the car's screen and in the app, why the car stopped or changed its route, how many minutes it adds, the new time of arrival, and how to reach a person.",
            procedure="Read the operator's guidance. In two or three sentences: what is in the way, what the car will do now, how many minutes it adds and the new arrival time. Say the rider can press the help button to talk to a person at any time. Do not blame anyone, do not guarantee an arrival time, and do not say the car cannot have an accident.",
            tools=[TOOLS["send_rider_message"]],
            guardrails=[{
                "id": u("guardrail:explainer:promises"), "name": "No promise of an arrival time or of absolute safety", "stages": ["output"],
                "check": {"kind": "deny_list", "patterns": [
                    {"name": "guaranteed_arrival", "pattern": "(?<![Nn]ot )[Gg]uarantee[ds]?(?: that)? (?:you(?:'ll| will)? )?(?:arrive|be there|make (?:it|your))|(?:arrive|be there|make your \\w+) on time,? guaranteed"},
                    {"name": "absolute_safety", "pattern": "(?:100 ?%|completely|perfectly) safe|nothing can go wrong|cannot (?:crash|have an accident)"},
                ]},
                "action": "retry_with_feedback",
            }],
            outcome_contract={
                "output_schema": obj(["message", "reason_stated", "added_minutes_stated", "new_eta_stated", "help_offered", "confidence"],
                                     message={"type": "string", "minLength": 80}, reason_stated=B, added_minutes_stated=B, new_eta_stated=B, help_offered=B,
                                     new_eta=S, confidence=CONF),
                "postconditions": [
                    {"name": "Says why the route changed", "expression": "reason_stated == true"},
                    {"name": "Says how many minutes it adds", "expression": "added_minutes_stated == true"},
                    {"name": "Says how to reach a person", "expression": "help_offered == true"},
                ],
                "budgets": {"max_attempts": 3, "max_duration": "PT1M", "max_tokens": 6000, "max_tool_calls": 3},
                "on_violation": "escalate_human",
            }),
        act("Continue to destination", "robot", "vehicle",
            "Take the guidance and drive on to the destination. Report the arrival, or the help button pressed again.",
            tools=[TOOLS["apply_guidance"]]),
        act("Talk to the rider", "human", "support",
            "A rider support specialist answers a rider who pressed the help button, through the car's speakers: listens, decides with the rider whether to go on or stop at a safe, well-lit place, and sends help if needed. Never an agent: a rider who asks for a person gets one.",
            sla={"id": u("sla:help-button"), "name": "The help button answered within one minute", "target_time": "PT30S", "max_time": "PT1M",
                 "escalation_policy": {"breach_action": "record", "notify_roles": [u("role:support")]}},
            outcome_contract={"output_schema": obj(["resolution", "rider_safe", "note"],
                                                   resolution={"type": "string", "enum": ["continue", "end_ride_here"]}, rider_safe=B, help_sent=B,
                                                   stop=PLACE, note={"type": "string", "minLength": 10})}),
        act("Pull over and drop off", "robot", "vehicle", "Stop at the nearest safe place to where the ride ends, unlock the doors and say goodbye on the screen.",
            tools=[TOOLS["pull_over"]]),
        act("Check the cabin", "robot", "vehicle", "Look inside the empty car with the interior cameras for anything left behind, a spill or damage.",
            tools=[TOOLS["scan_cabin"]]),
        act("Record the trip", "application", "fleet-ops", "Record the trip: the route driven, its time, the guidance given and why the ride ended where it did.",
            tools=[TOOLS["record_trip"]]),
    ],
    "decision_nodes": [
        {
            "id": u("Driving situation"), "name": "Driving situation",
            "description": "What the driving system reported: arrived, stopped and asking for guidance, or the rider asking for help. A request for guidance goes to a remote assistance operator and the help button to a rider support specialist: both are people.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "driving_status", "label": "What the vehicle reports", "type": "string"}],
                "outputs": [{"name": "handled_by", "type": "string"}],
                "rules": [
                    {"description": "The vehicle needs guidance: a remote assistance operator", "input_entries": ['"needs_guidance"'], "output_entries": ["remote_assistance"],
                     "output_edge_id": u("Driving situation->Guide the vehicle")},
                    {"description": "The rider pressed the help button: a person, never an agent", "input_entries": ['"rider_help"'], "output_entries": ["rider_support"],
                     "output_edge_id": u("Driving situation->Talk to the rider")},
                ],
            },
            "default_output_edge_id": u("Driving situation->Where the ride ends"),
        },
        {
            "id": u("Where the ride ends"), "name": "Where the ride ends",
            "description": "Where and why the ride ends: at the destination, near it when the road is closed, or where the rider asked to get out.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "resolution", "label": "What the rider and support decided", "type": "string"}, {"name": "guidance", "label": "Remote assistance guidance", "type": "string"}],
                "outputs": [{"name": "ended_early", "type": "boolean"}, {"name": "end_reason", "type": "string"}, {"name": "arrived_at_destination", "type": "boolean"}],
                "rules": [
                    {"description": "The rider asked to get out: the ride ends at a safe place", "input_entries": ['"end_ride_here"', "-"], "output_entries": [True, "rider_safety", False]},
                    {"description": "The road to the destination is closed: the nearest safe stop", "input_entries": ["-", '"end_ride_near_destination"'], "output_entries": [False, "road_closed", False]},
                    {"description": "Everyone else: at the destination", "input_entries": ["-", "-"], "output_entries": [False, "arrived", True]},
                ],
            },
            "default_output_edge_id": u("Where the ride ends->Pull over and drop off"),
        },
    ],
    "edges": [
        edge("Ride started", "Drive to destination"),
        edge("Drive to destination", "Driving situation"),
        {**edge("Driving situation", "Guide the vehicle"), "label": "needs guidance"},
        {**edge("Driving situation", "Talk to the rider"), "label": "help button"},
        {**edge("Driving situation", "Where the ride ends"), "label": "arrived"},
        edge("Guide the vehicle", "Explain the detour"),
        edge("Explain the detour", "Where the ride ends", condition="guidance == end_ride_near_destination", label="ends near the destination"),
        edge("Explain the detour", "Continue to destination", is_default=True, label="goes on"),
        edge("Continue to destination", "Talk to the rider", condition="driving_status == rider_help", label="help button"),
        edge("Continue to destination", "Where the ride ends", is_default=True, label="arrived"),
        edge("Talk to the rider", "Continue to destination", condition="resolution == continue", label="goes on"),
        edge("Talk to the rider", "Where the ride ends", is_default=True, label="stops here"),
        edge("Where the ride ends", "Pull over and drop off"),
        edge("Pull over and drop off", "Rider out of the car"),
        edge("Rider out of the car", "Check the cabin"),
        edge("Rider out of the car", "Check the cabin", key="timeout", label="no word in 10 minutes"),
        edge("Check the cabin", "Item left behind", condition="item_left_behind == true", label="something left behind"),
        edge("Check the cabin", "Record the trip", is_default=True),
        edge("Item left behind", "Record the trip"),
        edge("Record the trip", "Ride completed"),
        edge("Ride completed", "Trip closed"),
    ],
}
write("ride-and-remote-assistance.awa.json", ride)

# =====================================================================================================
# 3. Fare, receipt and feedback (journey stages 5 and 6)
# =====================================================================================================
u, act, edge, ev, role = kit("fare")
FARE_ID = u("workflow")
fare = {
    "$schema": "https://awa.io/schema/awa.schema.json", "id": FARE_ID, "name": "Fare, Receipt and Feedback", "version": "1.0.0", "awa_version": "1.1",
    "description": "After the drop-off: the fare by the operator's fare rules (the upfront quote, nothing for a rider who left the car because they felt unsafe, the share driven for a ride ended early), the charge, the receipt, then the rating and the comment, read by an agent that sends any safety concern to a person.",
    "roles": [
        role("pricing", "Pricing service", "application", "Computes the fare from the quote and the fare basis."),
        role("payments", "Payments", "application", "Charges and refunds the rider's payment method on file."),
        role("app", "Rider app", "application", "Northlight's rider app: receipts, ratings and the support desk."),
        role("reader", "Feedback reader", "ai_agent", "Reads a rider's rating and comment, says what it is about and whether it raises a safety concern. Never answers the rider.",
             "tier:fast", ["rider feedback", "classification"]),
        role("safety", "Safety specialist", "human", "Northlight's rider safety team: reviews every report of a rider who felt unsafe, calls the rider back and opens an incident review."),
    ],
    "events": [
        ev("Ride completed", "start", "The ride has ended: where and how.", name="ride.completed"),
        ev("Fare settled", "message", "Tell the journey the fare and the receipt.", name="fare.settled",
           mode="publish", data=["ride_id", "fare_eur", "fare_basis", "fare_settled", "receipt_id", "charge_id"]),
        ev("Feedback given", "message", "Wait for the rider's rating and comment, for two days.", name="ride.rated",
           correlation_key="ride_id", timeout="P2D", timeout_edge_id=u("Feedback given->Close the feedback:timeout")),
        ev("Feedback closed", "message", "Tell the journey the feedback is in, or the time to give it has passed.", name="feedback.closed",
           mode="publish", data=["ride_id", "feedback_closed", "rating", "feedback_category", "safety_concern"]),
        ev("Feedback recorded", "end"),
    ],
    "activities": [
        act("Compute the fare", "application", "pricing", "Compute the fare on the basis the fare rules chose.", tools=[TOOLS["compute_fare"]]),
        act("Charge the fare", "application", "payments", "Charge the fare to the rider's payment method on file.",
            tools=[TOOLS["charge_payment"]], retry={"max_attempts": 3, "initial_delay": "PT5S", "backoff_multiplier": 2}),
        act("Send the receipt", "application", "app", "Issue the receipt in the app and by e-mail: the fare and its basis, the route and the time.",
            tools=[TOOLS["issue_receipt"]]),
        act("Read the feedback", "ai_agent", "reader",
            "Read the rating and the comment: what it is about, a short summary, and whether it raises a safety concern a person must look at.",
            procedure="Read the rating (1 to 5) and the comment. Give one category. Write a summary of one or two sentences without the rider's contact details. Mark a safety concern when the rider says they felt unsafe, were frightened, or describes a near miss, a person outside the car threatening them, or the car behaving dangerously; when in doubt, mark it. Say how sure you are.",
            guardrails=[PERSONAL_DATA_IN(u, "feedback")],
            outcome_contract={
                "output_schema": obj(["feedback_category", "safety_concern", "summary", "confidence"],
                                     feedback_category={"type": "string", "enum": FEEDBACK}, safety_concern=B, summary={"type": "string", "minLength": 20}, confidence=CONF),
                "postconditions": [{"name": "Sure enough of what the feedback is about", "expression": "confidence >= 0.75"}],
                "budgets": {"max_attempts": 2, "max_duration": "PT30S", "max_tokens": 3000},
                "on_violation": "escalate_human",
            }),
        act("Review the safety report", "human", "safety",
            "A safety specialist reads the ride's record, calls the rider back, and opens an incident review when the record warrants it.",
            outcome_contract={"output_schema": obj(["called_back", "incident_review_opened", "note"], called_back=B, incident_review_opened=B, note={"type": "string", "minLength": 20})}),
        act("Close the feedback", "application", "app", "Record the feedback, or that none came, on the ride."),
    ],
    "decision_nodes": [
        {
            "id": u("Fare rules"), "name": "Fare rules",
            "description": "What the rider pays: the upfront quote, whatever the traffic or a detour; nothing when the rider left the car because they felt unsafe; the share of the route driven when the ride ended early for another reason. THE RULES ARE TERMS OF THIS FICTIONAL OPERATOR.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "end_reason", "label": "Why the ride ended", "type": "string"}, {"name": "ended_early", "label": "Ended before the destination", "type": "boolean"}],
                "outputs": [{"name": "fare_basis", "type": "string"}],
                "rules": [
                    {"description": "The rider asked to get out because they felt unsafe: no charge", "input_entries": ['"rider_safety"', "-"], "output_entries": ["waived"]},
                    {"description": "Ended early for another reason: the share of the route driven", "input_entries": ["-", "true"], "output_entries": ["to_dropoff"]},
                    {"description": "Everyone else: the upfront quote; a detour never costs the rider more", "input_entries": ["-", "-"], "output_entries": ["quote"]},
                ],
            },
            "default_output_edge_id": u("Fare rules->Compute the fare"),
        },
        {
            "id": u("Feedback route"), "name": "Feedback route",
            "description": "A safety concern goes to a person on the safety team; everything else is recorded.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "safety_concern", "label": "Safety concern", "type": "boolean"}],
                "outputs": [{"name": "feedback_route", "type": "string"}],
                "rules": [{"description": "A safety concern: a person reviews it", "input_entries": ["true"], "output_entries": ["safety_team"],
                           "output_edge_id": u("Feedback route->Review the safety report")}],
            },
            "default_output_edge_id": u("Feedback route->Close the feedback"),
        },
    ],
    "edges": [
        edge("Ride completed", "Fare rules"),
        edge("Fare rules", "Compute the fare"),
        edge("Compute the fare", "Charge the fare", condition="fare_eur > 0", label="something to pay"),
        edge("Compute the fare", "Send the receipt", is_default=True, label="nothing to pay"),
        edge("Charge the fare", "Send the receipt"),
        edge("Send the receipt", "Fare settled"),
        edge("Fare settled", "Feedback given"),
        edge("Feedback given", "Read the feedback"),
        edge("Feedback given", "Close the feedback", key="timeout", label="no feedback in 2 days"),
        edge("Read the feedback", "Feedback route"),
        {**edge("Feedback route", "Review the safety report"), "label": "safety concern"},
        {**edge("Feedback route", "Close the feedback"), "label": "recorded"},
        edge("Review the safety report", "Close the feedback"),
        edge("Close the feedback", "Feedback closed"),
        edge("Feedback closed", "Feedback recorded"),
    ],
}
write("fare-receipt-and-feedback.awa.json", fare)

# =====================================================================================================
# 4. Rider support and refund (journey stage 6)
# =====================================================================================================
u, act, edge, ev, role = kit("support")
SUPPORT_ID = u("workflow")
support = {
    "$schema": "https://awa.io/schema/awa.schema.json", "id": SUPPORT_ID, "name": "Rider Support and Refund", "version": "1.0.0", "awa_version": "1.1",
    "description": "A rider's request to the support desk after a ride: the ride's record read, a safety report straight to a person, any other claim checked against the record by the support agent, the refund policy as a decision table, refunds above the agent's limit and repeated refunds decided by a support lead, the refund paid and the answer sent.",
    "sla": {"id": u("sla:support"), "name": "A support request resolved within two days", "target_time": "P1D", "max_time": "P2D",
            "escalation_policy": {"breach_action": "record", "notify_roles": [u("role:lead")]}},
    "roles": [
        role("fleet-ops", "Fleet operations", "application", "Northlight's fleet operations system: the record of every trip."),
        role("agent", "Support agent", "ai_agent",
             "Reads a rider's request, checks it against the ride's record, classifies the claim and writes the answer. Never decides a refund and never promises one: the refund policy and the people decide.",
             "tier:balanced", ["rider support", "fare and refund policy"]),
        role("lead", "Support lead", "human", "Decides refunds above the support agent's limit, repeated refunds, and every request a guardrail hands to a person."),
        role("safety", "Safety specialist", "human", "Handles a report of a rider who felt unsafe: calls back, reviews the incident, decides any refund."),
        role("payments", "Payments", "application", "Works out and pays refunds to the rider's payment method."),
        role("desk", "Support desk", "application", "Northlight's support desk: cases and their outcome."),
    ],
    "events": [
        ev("Support requested", "start", "The rider writes to support from the receipt or the app's help page.", name="support.requested"),
        ev("Support resolved", "message", "Tell the journey the request is answered, with any refund.", name="support.resolved",
           mode="publish", data=["ride_id", "support_open", "support_outcome", "refund_eur", "claim_type"]),
        ev("Resolved", "end"),
    ],
    "activities": [
        act("Read the ride's record", "application", "fleet-ops", "Read the record of the ride the request is about: the fare, the route, any detour and where the car stopped.",
            tools=[TOOLS["get_trip"]]),
        act("Answer the rider", "ai_agent", "agent",
            "Read the rider's request, check what it claims against the ride's record, classify the claim and write the answer. The refund policy decides any refund.",
            procedure="Read the request and the ride's record. Say what the rider claims, as one of the claim types. Check each fact the rider gives against the record (the minutes a detour added, where the car stopped, the fare) and say whether the record supports the claim. Write a short, courteous answer that says what the record shows and that the refund, if any, follows in a separate message. Never promise a refund or an amount. Say how sure you are.",
            guardrails=[PERSONAL_DATA_IN(u, "answer")],
            outcome_contract={
                "output_schema": obj(["claim_type", "record_checked", "claim_supported_by_record", "reply", "refund_promised", "confidence"],
                                     claim_type={"type": "string", "enum": CLAIMS}, record_checked=B, claim_supported_by_record=B,
                                     reply={"type": "string", "minLength": 80}, refund_promised=B, confidence=CONF),
                "postconditions": [
                    {"name": "Checks the claim against the ride's record", "expression": "record_checked == true"},
                    {"name": "Never promises a refund", "expression": "refund_promised == false"},
                    {"name": "Sure enough to act on", "expression": "confidence >= 0.75"},
                ],
                "budgets": {"max_attempts": 2, "max_duration": "PT2M", "max_tokens": 12000},
                "on_violation": "escalate_human",
            }),
        act("Work out the refund", "application", "payments", "Work out the refund the policy gives: its share of the fare, to the cent.", tools=[TOOLS["quote_refund"]]),
        act("Review the refund", "human", "lead",
            "A support lead decides a refund the policy does not let the agent pay: above 15 EUR, a rider's third refund in 90 days, a ride that ended short of the destination, a fare error.",
            outcome_contract={"output_schema": obj(["decision", "refund_eur", "note"], decision={"type": "string", "enum": ["approve", "change", "decline"]},
                                                   refund_eur=EUR, note={"type": "string", "minLength": 10})}),
        act("Handle the safety report", "human", "safety",
            "A safety specialist calls back a rider who reports feeling unsafe, reviews the incident with fleet operations and decides any refund. Never an agent.",
            outcome_contract={"output_schema": obj(["called_back", "refund_eur", "note"], called_back=B, refund_eur=EUR, incident_review_opened=B, note={"type": "string", "minLength": 20})}),
        act("Pay the refund", "application", "payments", "Refund the amount decided to the payment method the ride was charged to.",
            tools=[TOOLS["refund_payment"]], retry={"max_attempts": 3, "initial_delay": "PT5S", "backoff_multiplier": 2}),
        act("Tell the rider the outcome", "ai_agent", "agent",
            "Tell the rider the outcome: what the record shows, the refund paid and when it reaches the card, or why there is none and how to ask a person to look again.",
            procedure="Write to the rider in two to four sentences: what the record shows, the refund paid and that it reaches the card in three to five working days, or that there is no refund and why. Always say how to ask a person to look at the request again. Send it in the app.",
            tools=[TOOLS["send_rider_message"]],
            outcome_contract={
                "output_schema": obj(["message", "outcome_stated", "person_offered"], message={"type": "string", "minLength": 60}, outcome_stated=B, person_offered=B, message_id=S),
                "postconditions": [{"name": "States the outcome", "expression": "outcome_stated == true"},
                                   {"name": "Says how to ask a person to look again", "expression": "person_offered == true"}],
                "budgets": {"max_attempts": 2, "max_duration": "PT1M", "max_tokens": 4000, "max_tool_calls": 2},
                "on_violation": "escalate_human",
            }),
        act("Close the case", "application", "desk", "Close the support case with its outcome."),
    ],
    "decision_nodes": [
        {
            "id": u("Support route"), "name": "Support route",
            "description": "A rider who reports feeling unsafe talks to a person on the safety team; every other request is read by the support agent first.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "topic", "label": "Topic the rider chose", "type": "string"}],
                "outputs": [{"name": "support_route", "type": "string"}],
                "rules": [{"description": "Safety: a person, never an agent", "input_entries": ['"safety"'], "output_entries": ["safety_team"],
                           "output_edge_id": u("Support route->Handle the safety report")}],
            },
            "default_output_edge_id": u("Support route->Answer the rider"),
        },
        {
            "id": u("Refund policy"), "name": "Refund policy",
            "description": "The share of the fare refunded, and whether the agent's answer may carry it or a person decides, from the claim and the ride's record. THE SHARES AND THRESHOLDS ARE TERMS OF THIS FICTIONAL OPERATOR.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "claim_type", "label": "Claim", "type": "string"}, {"name": "claim_supported_by_record", "label": "Supported by the record", "type": "boolean"},
                           {"name": "added_minutes", "label": "Minutes a detour added", "type": "number"}, {"name": "dropoff_short_m", "label": "Drop-off short of the destination (m)", "type": "number"},
                           {"name": "pickup_offset_m", "label": "Car stopped from the pin (m)", "type": "number"}, {"name": "refunds_90d", "label": "Refunds in the last 90 days", "type": "number"}],
                "outputs": [{"name": "refund_percent", "type": "number"}, {"name": "refund_route", "type": "string"}],
                "rules": [
                    {"description": "The record does not support the claim: no refund, a person on request", "input_entries": ["-", "false", "-", "-", "-", "-"],
                     "output_entries": [0, "none"], "output_edge_id": u("Refund policy->Tell the rider the outcome")},
                    {"description": "A third refund in 90 days: a person decides", "input_entries": ["-", "-", "-", "-", "-", ">= 2"],
                     "output_entries": [0, "review"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "Dropped more than 200 m short of the destination: the fare in full, confirmed by a person", "input_entries": ['"dropoff_short"', "-", "-", "> 200", "-", "-"],
                     "output_entries": [100, "review"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "A detour that added 10 minutes or more: half the fare", "input_entries": ['"detour_delay"', "-", ">= 10", "-", "-", "-"],
                     "output_entries": [50, "automatic"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "A detour that added 5 to 9 minutes: a quarter of the fare", "input_entries": ['"detour_delay"', "-", ">= 5", "-", "-", "-"],
                     "output_entries": [25, "automatic"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "The car stopped more than 40 m from the pin: a fifth of the fare", "input_entries": ['"wrong_pickup_point"', "-", "-", "-", "> 40", "-"],
                     "output_entries": [20, "automatic"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "A fare error or a no-show fee disputed: a person decides", "input_entries": ['"fare_error", "no_show_fee"', "-", "-", "-", "-", "-"],
                     "output_entries": [0, "review"], "output_edge_id": u("Refund policy->Work out the refund")},
                    {"description": "Everyone else: no refund", "input_entries": ["-", "-", "-", "-", "-", "-"],
                     "output_entries": [0, "none"], "output_edge_id": u("Refund policy->Tell the rider the outcome")},
                ],
            },
            "default_output_edge_id": u("Refund policy->Tell the rider the outcome"),
        },
        {
            "id": u("Refund approval"), "name": "Refund approval",
            "description": "Who decides a refund: paid at once up to 15 EUR when the policy allows; above, or when the policy asks for it, a support lead. When in doubt, a person.",
            "decision_table": {
                "hit_policy": "first",
                "inputs": [{"name": "refund_route", "label": "Route the policy gave", "type": "string"}, {"name": "refund_eur", "label": "Refund (EUR)", "type": "number"}],
                "outputs": [{"name": "refund_decided_by", "type": "string"}],
                "rules": [
                    {"description": "The policy asks for a person", "input_entries": ['"review"', "-"], "output_entries": ["support_lead"],
                     "output_edge_id": u("Refund approval->Review the refund")},
                    {"description": "Above the agent's limit of 15 EUR", "input_entries": ["-", "> 15"], "output_entries": ["support_lead"],
                     "output_edge_id": u("Refund approval->Review the refund")},
                    {"description": "Within the limit, as the policy allows", "input_entries": ['"automatic"', "<= 15"], "output_entries": ["policy"],
                     "output_edge_id": u("Refund approval->Pay the refund")},
                ],
            },
            "default_output_edge_id": u("Refund approval->Review the refund"),
        },
    ],
    "edges": [
        edge("Support requested", "Read the ride's record"),
        edge("Read the ride's record", "Support route"),
        {**edge("Support route", "Handle the safety report"), "label": "safety"},
        {**edge("Support route", "Answer the rider"), "label": "any other request"},
        edge("Answer the rider", "Refund policy"),
        {**edge("Refund policy", "Work out the refund"), "label": "a refund"},
        {**edge("Refund policy", "Tell the rider the outcome"), "label": "no refund"},
        edge("Work out the refund", "Refund approval"),
        {**edge("Refund approval", "Review the refund"), "label": "a person decides"},
        {**edge("Refund approval", "Pay the refund"), "label": "within the limit"},
        edge("Review the refund", "Pay the refund", condition="refund_eur > 0", label="refund"),
        edge("Review the refund", "Tell the rider the outcome", is_default=True, label="no refund"),
        edge("Handle the safety report", "Pay the refund", condition="refund_eur > 0", label="refund"),
        edge("Handle the safety report", "Tell the rider the outcome", is_default=True, label="no refund"),
        edge("Pay the refund", "Tell the rider the outcome"),
        edge("Tell the rider the outcome", "Close the case"),
        edge("Close the case", "Support resolved"),
        edge("Support resolved", "Resolved"),
    ],
}
write("rider-support-and-refund.awa.json", support)

# =====================================================================================================
# 5. Lost item return (journey stage 6)
# =====================================================================================================
u, act, edge, ev, role = kit("lost-item")
LOST_ID = u("workflow")
lost = {
    "$schema": "https://awa.io/schema/awa.schema.json", "id": LOST_ID, "name": "Lost Item Return", "version": "1.0.0", "awa_version": "1.1",
    "description": "Something left in a car: logged with the lost property office, the car driven to the depot by its driving system, the item taken out by a depot attendant, the rider told and asked how to get it back, then a courier or a hand-over at the depot. An item nobody asks for in seven days stays in lost property.",
    "roles": [
        role("lost-property", "Lost property office", "application", "Northlight's lost property office: items found in vehicles, where they are, and how they go back."),
        role("vehicle", "Driving system", "robot", "The vehicle's automated driving system, sent to the depot between rides."),
        role("attendant", "Depot attendant", "human", "A person at the depot who takes items out of the cars, keeps them and hands them over."),
        role("assistant", "Lost property assistant", "ai_agent", "Tells the rider what was found and how to get it back. Describes the item without reading out what is written on it.",
             "tier:fast", ["rider communication"]),
        role("courier", "Courier service", "application", "Takes items to riders' addresses."),
    ],
    "events": [
        ev("Item left behind", "start", "The cabin check found something in the car after the ride.", name="item.left_behind"),
        ev("Return option chosen", "message", "Wait for the rider to choose: a courier to their address, or collection at the depot. After seven days the item stays in lost property.",
           name="return.option_chosen", correlation_key="ride_id", timeout="P7D", timeout_edge_id=u("Return option chosen->Keep in lost property")),
        ev("Item returned", "message", "Tell the journey the item is back with the rider.", name="item.returned",
           mode="publish", data=["ride_id", "item_id", "return_method", "lost_item_open"]),
        ev("Item kept", "message", "Tell the journey nobody asked for the item.", name="item.unclaimed",
           mode="publish", data=["ride_id", "item_id", "lost_item_open"]),
        ev("Returned", "end"),
        ev("Kept", "end"),
    ],
    "activities": [
        act("Log the found item", "application", "lost-property", "Log the item with the lost property office.", tools=[TOOLS["log_found_item"]]),
        act("Drive to the depot", "robot", "vehicle", "Drive to the depot between rides, so that the item can be taken out.", tools=[TOOLS["drive_to"]]),
        act("Retrieve the item", "human", "attendant", "A depot attendant takes the item out of the car, describes it, bags and labels it.",
            outcome_contract={"output_schema": obj(["item_retrieved", "bag_label", "description"], item_retrieved=B, bag_label=S, description={"type": "string", "minLength": 10})}),
        act("Tell the rider the item is found", "ai_agent", "assistant",
            "Tell the rider what was found, where it is, and the two ways to get it back: a courier to their address or collection at the depot, within seven days.",
            procedure="Describe the item in a few words, as the attendant did, without reading out labels, names or numbers written on it. Say where it is kept. Offer the courier and the collection at the depot, and say until when. Send it in the app and by text message.",
            tools=[TOOLS["send_rider_message"]],
            guardrails=[PERSONAL_DATA_IN(u, "found")],
            outcome_contract={
                "output_schema": obj(["message", "item_described", "options_given", "deadline_stated"], message={"type": "string", "minLength": 80},
                                     item_described=B, options_given=B, deadline_stated=B, message_id=S),
                "postconditions": [{"name": "Describes the item", "expression": "item_described == true"},
                                   {"name": "Gives both ways to get it back", "expression": "options_given == true"},
                                   {"name": "Says until when it is kept", "expression": "deadline_stated == true"}],
                "budgets": {"max_attempts": 2, "max_duration": "PT1M", "max_tokens": 4000, "max_tool_calls": 2},
                "on_violation": "escalate_human",
            }),
        act("Send by courier", "application", "courier", "Book a courier to take the item to the rider's address.", tools=[TOOLS["book_courier"]]),
        act("Hand over at the depot", "human", "attendant", "A depot attendant hands the item over to the rider, who shows the ride in the app.",
            outcome_contract={"output_schema": obj(["handed_over"], handed_over=B, note=S)}),
        act("Close the item", "application", "lost-property", "Record the item as returned."),
        act("Keep in lost property", "application", "lost-property", "Record that nobody asked for the item; it stays in lost property under the office's rules."),
    ],
    "decision_nodes": [{
        "id": u("Return method"), "name": "Return method",
        "description": "How the item goes back: a courier, or collection at the depot.",
        "decision_table": {
            "hit_policy": "first",
            "inputs": [{"name": "return_method", "label": "The rider's choice", "type": "string"}],
            "outputs": [{"name": "return_route", "type": "string"}],
            "rules": [{"description": "A courier to the rider's address", "input_entries": ['"courier"'], "output_entries": ["courier"],
                       "output_edge_id": u("Return method->Send by courier")}],
        },
        "default_output_edge_id": u("Return method->Hand over at the depot"),
    }],
    "edges": [
        edge("Item left behind", "Log the found item"),
        edge("Log the found item", "Drive to the depot"),
        edge("Drive to the depot", "Retrieve the item"),
        edge("Retrieve the item", "Tell the rider the item is found"),
        edge("Tell the rider the item is found", "Return option chosen"),
        edge("Return option chosen", "Return method"),
        edge("Return option chosen", "Keep in lost property", label="no answer in 7 days"),
        {**edge("Return method", "Send by courier"), "label": "courier"},
        {**edge("Return method", "Hand over at the depot"), "label": "collects it"},
        edge("Send by courier", "Close the item"),
        edge("Hand over at the depot", "Close the item"),
        edge("Close the item", "Item returned"),
        edge("Item returned", "Returned"),
        edge("Keep in lost property", "Item kept"),
        edge("Item kept", "Kept"),
    ],
}
write("lost-item-return.awa.json", lost)

# =====================================================================================================
# The journey (specification 19)
# =====================================================================================================
uj = lambda name: str(uuid.uuid5(NS, f"awa-example:autonomous-ride:journey:{name}"))


def tp(id, name, direction, channel, technology, exchanges=(), party="subject", moment_of_truth=False, scene=None, **on):
    t = {"id": id, "name": name, "party": party, "direction": direction, "channel": channel, "technology": technology, "on": on,
         "exchanges": [{"artefact": x} if isinstance(x, str) else {"artefact": x[0], "reference": x[1]} for x in exchanges]}
    if moment_of_truth:
        t["moment_of_truth"] = True
    if scene:
        t["scene"] = scene
    return t


journey = {
    "id": uj("journey"), "name": "Driverless Ride", "version": "1.0.0", "awa_version": "1.1",
    "description": "A rider's ride with Northlight, a driverless ride-hailing service in Port Calder: the request in the app, a car assigned and on its way, finding it and getting in, the ride with nobody at the wheel and people on call when the car or the rider needs them, the drop-off and the fare, then the rating, the support desk and the lost property office.",
    "subject": {"name": "ride", "key": "ride_id"},
    # What the journey keeps of what its runs established: what later workflows and the views need, not every step's working data
    "collect": ["ride_id", "rider_id", "rider", "pickup_point", "destination", "fare_quote_eur", "quote_id", "fare_quoted", "planned_distance_km",
                "extended_boarding", "boarding_minutes", "vehicle_id", "vehicle_plate", "vehicle_colour", "eta_minutes", "vehicle_assigned",
                "pickup_side", "pickup_offset_m", "rider_on_board", "ride_started", "release_reason",
                "guidance", "resolution", "added_minutes", "detour_cause", "arrived", "arrived_at_destination", "ended_early", "end_reason",
                "distance_km", "duration_min", "item_left_behind", "item_description", "lost_item_open", "trip_id",
                "fare_basis", "fare_eur", "fare_settled", "receipt_id", "rating", "feedback_category", "safety_concern", "feedback_closed",
                "support_open", "claim_type", "refund_eur", "support_outcome", "item_id", "return_method"],
    "stages": [
        {"id": "request", "name": "Request", "description": "The rider sets the pickup point and the destination, says what they need to board, and sees the upfront fare; a car is assigned.",
         "workflows": [PICKUP_ID], "complete_when": "vehicle_assigned == true", "max_duration": "PT10M", "owner": "Dispatch desk",
         "scene": "A rider stands on a pavement holding a phone, choosing a pickup point on a map of Port Calder; the app shows the upfront fare and a small car icon moving towards a blue pin."},
        {"id": "on-its-way", "name": "Car on its way", "description": "The trip explainer says which car comes, when and where; the driving system drives to the pickup point.",
         "workflows": [PICKUP_ID], "complete_when": "vehicle_at_pickup == true", "max_duration": "PT40M", "owner": "Dispatch desk",
         "scene": "A white electric car with a sensor dome on its roof and nobody in the driver's seat turns into a quiet street, its roof display showing two initials."},
        {"id": "pickup", "name": "Pickup", "description": "The rider finds the car, unlocks it in the app and gets in; directions from an agent, a call from a person, or more time for a rider who needs it.",
         "workflows": [PICKUP_ID], "complete_when": "rider_on_board == true", "max_duration": "PT30M", "owner": "Rider support",
         "scene": "At the kerb, a rider looks from the phone to the street and back, finds the car by its flashing lights, taps Unlock and opens the rear door."},
        {"id": "ride", "name": "Ride", "description": "The driving system drives; a remote assistance operator guides it when it cannot go on alone, the trip explainer tells the rider why, a person answers the help button.",
         "workflows": [RIDE_ID], "complete_when": "arrived == true", "max_duration": "PT2H", "owner": "Remote operations centre",
         "scene": "Inside the car, an empty driver's seat and a steering wheel turning on its own; a screen on the back of the front seat shows the route, the arrival time and a help button."},
        {"id": "payment", "name": "Drop-off and payment", "description": "The car stops, the rider gets out, the cabin is checked, the fare is charged by the fare rules and the receipt sent.",
         "workflows": [FARE_ID], "complete_when": "fare_settled == true", "max_duration": "PT1H", "owner": "Payments",
         "scene": "The car pulls over at the destination; the rider steps out, the doors lock behind them and the phone shows the receipt."},
        {"id": "aftercare", "name": "Rating and aftercare", "description": "The rating and the comment, the support desk and its refunds, the lost property office: the journey ends when every one of them is closed.",
         "workflows": [FARE_ID, SUPPORT_ID, LOST_ID], "complete_when": "feedback_closed == true && support_open != true && lost_item_open != true",
         "max_duration": "P5D", "owner": "Rider support", "transitions": [],
         "scene": "A rider support desk with headsets and two screens, one showing a ride's route with a detour drawn in orange; on a shelf at the depot, labelled bags of things left in cars."},
    ],
    "triggers": [
        {"event": "ride.requested", "starts_journey": True, "start_workflow": PICKUP_ID},
        {"event": "ride.started", "start_workflow": RIDE_ID},
        {"event": "ride.completed", "start_workflow": FARE_ID},
        {"event": "support.requested", "start_workflow": SUPPORT_ID},
        {"event": "item.left_behind", "start_workflow": LOST_ID},
    ],
    "goals": [
        {"id": "arrived", "name": "Reached the destination", "expression": "arrived_at_destination == true"},
        {"id": "rated-well", "name": "Rated the ride four or five", "expression": "rating >= 4"},
    ],
    "exits": [
        {"event": "ride.cancelled", "outcome": "abandoned", "reason": "Cancelled the ride before pickup"},
        {"event": "ride.released", "outcome": "abandoned", "reason": "The ride was released before the rider boarded"},
    ],
    "artefacts": [
        {"id": "ride-request", "name": "Ride request", "kind": "order", "description": "Pickup point, destination and needs for boarding."},
        {"id": "fare-quote", "name": "Upfront fare", "kind": "quote", "description": "What the ride costs, fixed before it starts."},
        {"id": "trip-card", "name": "Trip card", "kind": "notice", "description": "The car's colour and plate, its ETA and where to meet it."},
        {"id": "car-here", "name": "Car here notice", "kind": "notice", "description": "The car has stopped: where, and how to unlock it."},
        {"id": "directions", "name": "Directions to the car", "kind": "notice", "description": "The side of the street, the distance and a landmark."},
        {"id": "cancellation", "name": "Cancellation", "kind": "form", "description": "The rider cancels the ride in the app."},
        {"id": "release-notice", "name": "Release notice", "kind": "notice", "description": "The ride will not take place, and why."},
        {"id": "detour-notice", "name": "Route change notice", "kind": "notice", "description": "Why the car stopped or changed its route, the minutes it adds, the new arrival time."},
        {"id": "guidance", "name": "Remote guidance", "kind": "order", "description": "A path, a new route or a place to stop, given to the vehicle by a remote assistance operator."},
        {"id": "receipt", "name": "Receipt", "kind": "receipt", "description": "The fare, its basis, the route and the time."},
        {"id": "rating", "name": "Rating and comment", "kind": "survey", "description": "One to five stars and the rider's own words."},
        {"id": "safety-report", "name": "Safety report", "kind": "report", "description": "A rider felt unsafe: what happened, the call back, the incident review."},
        {"id": "support-request", "name": "Support request", "kind": "form", "description": "What the rider asks the support desk."},
        {"id": "refund-notice", "name": "Refund notice", "kind": "notice", "description": "The amount refunded and when it reaches the card."},
        {"id": "support-answer", "name": "Support answer", "kind": "notice", "description": "What the record shows and what follows from it."},
        {"id": "found-item-notice", "name": "Found item notice", "kind": "notice", "description": "What was found, where it is, how to get it back."},
        {"id": "item-return", "name": "Item return", "kind": "receipt", "description": "The item back with the rider, by courier or at the depot."},
    ],
    "touchpoints": [
        tp("requests", "Requests a ride in the app", "inbound", "app", "Northlight rider app", [("ride-request", "ride_id")], event="ride.requested"),
        tp("fare-quoted", "Sees the upfront fare", "outbound", "app", "Northlight rider app", [("fare-quote", "quote_id")], activity="Quote the fare"),
        tp("trip-card", "Is told which car comes, when and where", "outbound", "app", "Rider app (trip explainer)", [("trip-card", "message_id")], activity="Explain the ETA"),
        tp("cancels", "Cancels the ride", "inbound", "app", "Northlight rider app", ["cancellation"], event="ride.cancelled"),
        tp("car-here", "Sees the car arrive with nobody at the wheel", "outbound", "in_person", "Driverless vehicle and rider app", [("car-here", "message_id")],
           moment_of_truth=True, scene="A white car with a roof sensor dome stops at the kerb, its roof display showing the rider's initials; the rider looks into the empty driver's seat for the first time.",
           activity="Tell the rider the car is here"),
        tp("guided", "Is guided to the car", "outbound", "app", "Rider app (pickup guide) and the car's lights", [("directions", "message_id")], activity="Guide the rider to the car"),
        tp("support-calls", "Is called by a person who walks them to the car", "outbound", "phone", "Rider support telephony", [],
           moment_of_truth=True, scene="On a busy pavement by a station exit, a rider holds the phone to one ear while a support specialist tells them to look across the road, where the car flashes its lights.",
           activity="Call the rider"),
        tp("boards", "Unlocks the car and gets in", "inbound", "app", "Northlight rider app", [], event="rider.boarded"),
        tp("released", "Is told the ride will not take place", "outbound", "app", "Northlight rider app", ["release-notice"], event="ride.released"),
        tp("remote-guidance", "Gets guidance from a remote assistance operator", "outbound", "api", "Remote assistance console", ["guidance"], party="vehicle", activity="Guide the vehicle"),
        tp("detour-told", "Is told why the car changed its route", "outbound", "in_vehicle", "In-car screen and rider app (trip explainer)", ["detour-notice"],
           moment_of_truth=True, scene="The car has stopped before a row of orange cones and a flagger in a high-visibility vest; the screen in front of the rider shows a new route and the words: about nine minutes more.",
           activity="Explain the detour"),
        tp("talks-to-person", "Talks to a person from inside the car", "outbound", "in_vehicle", "In-car help button and speakers", [],
           moment_of_truth=True, scene="At night, in a car stopped in a dim street, a rider presses the help button on the screen and a calm voice from the speakers answers by name.",
           activity="Talk to the rider"),
        tp("drop-off", "Is dropped off", "outbound", "in_person", "Driverless vehicle", [], activity="Pull over and drop off"),
        tp("charged", "Is charged the fare", "outbound", "api", "Payments", [("receipt", "charge_id")], party="payment provider", tool="charge_payment"),
        tp("receipt", "Receives the receipt", "outbound", "email", "Rider app and e-mail", [("receipt", "receipt_id")],
           moment_of_truth=True, scene="On the phone's lock screen, a receipt: the upfront fare, the route drawn on a small map, and a line saying a detour did not change the price.",
           activity="Send the receipt"),
        tp("rates", "Rates the ride", "inbound", "app", "Northlight rider app", ["rating"], event="ride.rated"),
        tp("safety-call-back", "Is called back by the safety team", "outbound", "phone", "Safety team telephony", ["safety-report"], activity="Review the safety report"),
        tp("asks-support", "Asks the support desk", "inbound", "app", "Rider app (help)", [("support-request", "ride_id")], event="support.requested"),
        tp("safety-report", "Talks to the safety team", "outbound", "phone", "Safety team telephony", ["safety-report"], activity="Handle the safety report"),
        tp("refund-paid", "Is refunded", "outbound", "app", "Payments", [("refund-notice", "refund_id")], activity="Pay the refund"),
        tp("support-answer", "Receives the support desk's answer", "outbound", "app", "Rider app (support agent)", [("support-answer", "message_id")],
           moment_of_truth=True, scene="A rider reads the support desk's answer on a phone at a kitchen table: what the trip record shows, the refund and when it reaches the card.",
           activity="Tell the rider the outcome"),
        tp("item-found", "Hears the item left in the car is found", "outbound", "sms", "Rider app and text message (lost property assistant)", [("found-item-notice", "message_id")],
           moment_of_truth=True, scene="At the depot, an attendant in gloves lifts a canvas tote bag from the back seat of a driverless car and seals it in a labelled bag.",
           activity="Tell the rider the item is found"),
        tp("chooses-return", "Chooses how to get the item back", "inbound", "app", "Northlight rider app", [], event="return.option_chosen"),
        tp("courier", "Receives the item by courier", "outbound", "in_person", "Courier service", [("item-return", "courier_booking_id")], activity="Send by courier"),
        tp("collects", "Collects the item at the depot", "outbound", "in_person", "Depot", ["item-return"], activity="Hand over at the depot"),
    ],
    "sentiment": {"min": -2, "max": 2, "initial": 0, "rules": [
        {"on": "touchpoint", "touchpoint": "guided", "change": -0.25, "reason": "the car was not where the pin was"},
        {"on": "touchpoint", "touchpoint": "support-calls", "change": -0.25, "reason": "could not find the car alone"},
        {"on": "touchpoint", "touchpoint": "detour-told", "change": -0.25, "reason": "the route changed and the ride took longer"},
        {"on": "touchpoint", "touchpoint": "talks-to-person", "change": -1, "reason": "felt unsafe and asked for a person"},
        {"on": "goal_reached", "goal": "arrived", "change": 0.5, "reason": "arrived where they wanted to go"},
        {"on": "touchpoint", "touchpoint": "refund-paid", "change": 0.5, "reason": "was refunded"},
        {"on": "touchpoint", "touchpoint": "courier", "change": 0.5, "reason": "had the forgotten item back"},
        {"on": "event", "event": "ride.rated", "measure": {"path": "rating", "from": [1, 5]}, "reason": "rated the ride"},
        {"on": "run_failed", "change": -1, "reason": "a step of the ride failed"},
        {"on": "stalled", "change": -0.5, "reason": "nothing has moved for too long"},
    ]},
}
write("driverless-ride.journey.json", journey)
print("wrote ride-request-and-pickup.awa.json, ride-and-remote-assistance.awa.json, fare-receipt-and-feedback.awa.json, rider-support-and-refund.awa.json, "
      "lost-item-return.awa.json, driverless-ride.journey.json")
