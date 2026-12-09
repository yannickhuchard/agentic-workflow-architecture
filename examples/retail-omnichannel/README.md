# Omnichannel retail: order to doorstep

A reference example a retailer can take off the shelf: a customer's order from the basket in the app or on the website to the end of the 14 days in which they may send it back, written as four AWA 1.1 workflows and one journey that run end to end. The payment and its fraud checks, stock allocation to a store or the warehouse, an AI agent that proposes substitutes for what is out of stock, click-and-collect or home delivery, a late, damaged or missing parcel, a return and its refund, and customer service. Every system the process touches is a tool with a documented contract ([INTEGRATION.md](INTEGRATION.md)), every person acts under a name and a policy, and every step is in the journal.

**The people and the retailer are fictional.** Tessaly, its stores and fulfilment centre, Larkline Parcels, the products and the nine customers do not exist, and no real company is named. The scenarios are composites of experiences shoppers commonly report: a substitute that ignores a dietary need, an order not ready at the promised time, a parcel marked delivered that never came, a refund that waits for a returns centre, a voucher that does not apply, a bank confirmation that never arrives. No scenario tells the story of a real person.

Nine scenarios run it with scripted agents and the reference adapters: no model, no API key and no external system is needed. The legal facts the workflows apply, and which of them are the retailer's own choices, are in [FACTS.md](FACTS.md).

| File | What it is |
|---|---|
| `order-and-payment.awa.json` | Order and Payment: the order, the payment and 3-D Secure, the fraud checks, stock allocation, substitutions, the confirmation |
| `fulfilment-and-delivery.awa.json` | Fulfilment and Delivery: picking by robots or in a store, capture, click-and-collect or the carrier, a late parcel, a lost one, the goodwill gesture |
| `return-and-refund.awa.json` | Return and Refund: the request, the returns assistant, the label, the inspection, the refund or the refusal |
| `customer-service-case.awa.json` | Customer Service Case: the service assistant's answer, a delivery claim, a voucher, a person when needed |
| `order-to-doorstep.journey.json` | The journey "Order to Doorstep": five stages, triggers, the goal, four exits, 17 artefacts, 30 touchpoints of which 13 are moments of truth, scenes, and mood rules |
| `deployment.json` | Principals (five AI agents, nine systems, the warehouse robots, six people), the authorization policy with two separations of duties, three deployment guardrails, and the one host the tools may reach |
| `INTEGRATION.md` | Every integration point: binding, arguments, what the reference adapter answers, the secret header; the business events in and out |
| `FACTS.md` | The EU rules the workflows apply (Consumer Rights Directive, Sale of Goods Directive, PSD2, Omnibus Directive, AI Act, GDPR) and the example's own thresholds |
| `adapters/mock-server.mjs` | The reference adapters: one Node HTTP server, no dependencies, every integration point on port 4570 |
| `scenarios/*.json` | Nine scenarios: the order, what the outside world and the people do, what must be on record at the end |
| `scenarios/actors.json` | What each scripted actor does: the tools it calls, the time it takes, what it returns |
| `scenarios/play.mjs` | Plays a scenario on a host; used by `make-runs.mjs` |
| `make-runs.mjs` | Plays every scenario on one calendar and writes `runs/`, `journeys.json`, `evidence/` and `bpmn/`, the same bytes every time |
| `runs/*.journal.jsonl` | The journal of each run: 21 runs |
| `journeys.json` | Every journey with its runs, in the form `awa journey export` writes |
| `evidence/evidence-report.{json,md,html}` | The evidence report (specification section 32) |
| `bpmn/retail-omnichannel.{bpmn,dmn}` | The four workflows in BPMN 2.0 and their six decision tables in DMN (specification section 27) |
| `dossier/*.{html,pdf,docx}` | The professional dossier of the journey, and Fatima Haddad's client dossier |
| `recommendations/replays.json` | The counterfactual replays of the recommendations a replay can measure: none here, see below |
| `simulation.json`, `simulation-events.json` | What each activity returns, and the events that arrive, for a run in simulation |
| `views/story-options.json` | The journey view's and the dossier's options: how a customer is named, a glossary, the wording of two recommendations, the customers' own words |
| `build-definitions.py` | Writes the five definitions from one place, so that identifiers stay stable |

## The journey

```mermaid
flowchart LR
    O[Browse and order<br/>1 hour] --> P[Payment and checks<br/>12 hours] --> S[Stock and substitutions<br/>6 hours] --> F[Picking, collection<br/>and delivery<br/>10 days] --> A[Returns, refunds<br/>and service<br/>30 days]
    P -. checkout.abandoned .-> X1([Did not complete the payment])
    P -. order.cancelled .-> X2([Cancelled after the fraud checks])
    F -. order.cancelled_by_customer .-> X3([Cancelled by the customer])
    F -. order.uncollected .-> X4([Not collected within 7 days])
    F == order.handed_over ==> G{{Goal: delivered or collected}}
```

| Stage | Owner | Complete when | Workflows |
|---|---|---|---|
| Browse and order | Digital team | `order_registered == true` | Order and Payment, started by `order.placed` |
| Payment and checks | Payments and fraud team | `fraud_outcome == accept \|\| fraud_decision == release` | Order and Payment |
| Stock and substitutions | Online operations | `order_confirmed == true` | Order and Payment |
| Picking, collection and delivery | Stores and logistics | `handed_over == true` | Fulfilment and Delivery, started by `order.confirmed` |
| Returns, refunds and service | Customer care | `handed_over == true && return_window_closed == true && return_open != true && problem_open != true` | Return and Refund (`return.requested`), Customer Service Case (`service.contacted`) |

Each stage and moment of truth has a `scene` (AEP 0005): what a picture of it would show, for the journey view and the dossier. The moments of truth are the payment confirmation, the released basket, the cancellation after the fraud checks, the substitutes offered, ready for collection, not ready, the collection, the delay update, the delivery, the refund, a declined return, the service answer and the adviser's call.

## The workflows

```mermaid
flowchart TD
    A([Order placed]) --> B[Register order] --> C[Authorise payment]
    C -- challenge_required --> D((Customer authenticated<br/>30 minutes))
    D -- no confirmation --> E[Release the basket] --> EA([Abandoned])
    C -- declined --> E
    C -- authorised --> F[Screen for fraud]
    D --> F
    F --> G{Fraud decision}
    G -- cancel --> K[Cancel order] --> KA([Cancelled])
    G -- review --> H[Summarise fraud signals<br/>AI agent, outcome contract] --> I[Review order for fraud<br/>fraud analyst]
    I -- cancel --> K
    I -- release --> J[Allocate stock]
    G -- accept --> J
    J -- a line is short --> L[Propose substitutions<br/>AI agent, outcome contract, guardrail on reviews] --> M[Offer substitutes] --> N((Substitutes answered<br/>2 hours))
    N --> N1[Apply substitution answers] --> Q[Confirm order]
    N -- no answer --> N2[Remove short lines] --> Q
    J -- nothing short --> Q
    Q --> QA([Confirmed: order.confirmed])
```

**Fulfilment and Delivery** picks the order in the Eastgate fulfilment centre (robots) or in the customer's store (a store associate, ready within two hours), captures the payment, then either tells the customer the order is ready and waits 7 days for the collection, or books Larkline Parcels and waits 3 days for the parcel. A parcel that is late gets a delay update written by an AI agent under a contract (an apology, the carrier's new day, no promise of compensation), and 10 more days before a lost parcel claim. When it arrives, the decision table Late delivery gesture decides the voucher. Picking and capture each name a compensation: if the run is withdrawn, the items go back on the shelf and the charge is refunded.

**Return and Refund** opens the return; the returns assistant reads the order and the photos and classifies the request against the policy (contract: never more than was paid, a policy clause cited, confidence of at least 0.8). The table Return route refunds damage in transit up to 150 EUR without asking for the item back, sends a faulty or wrong item and a change of mind within 14 days to a prepaid label, and declines a change of mind after 14 days. A return not received in 14 days goes to a returns associate to trace; an inspected item is refunded, through a customer care lead when the inspection finds it used or the amount is above 250 EUR.

**Customer Service Case** opens a case; the service assistant reads the order, the tracking or the voucher and answers (contract: at least one fact from the record, no commitment beyond the policy). The table Case route sends a parcel not received or damaged to an adviser, who decides to refund, send again or reject; above 150 EUR a care lead approves, never the adviser who investigated. A voucher that should have applied is given again; a gold member whose voucher did not apply gets a goodwill voucher; an overdue refund goes to a person.

## What it shows

| Feature | Where |
|---|---|
| AI agents under outcome contracts, escalating to a person (11) | Summarise fraud signals, Propose substitutions, Write delay update, Assess return request, Understand and answer: postconditions, budgets (attempts, time, tokens, tool calls), `on_violation: escalate_human` |
| A contract that rejects an answer and lets the agent try again | Jonas: the first substitute contains lactose (`dietary_conflicts == 0` fails); the second attempt passes |
| Guardrails (31) | `prompt_injection` at `tool_result` on product reviews (Amara: blocked); in the deployment, `prompt_injection` on every agent's input (Sam: escalated to the analyst), a deny list against promises the policy does not make (Tomasz: `retry_with_feedback`), and card and IBAN redaction on every agent's output; personal data redaction in the service answer |
| People deciding (human activities) | Review order for fraud, Pick in store, Trace the return, Inspect returned item, Approve refund, Investigate delivery claim, Approve claim settlement, Handle case |
| Separation of duties (30) | Whoever investigated a claim may not approve it (Tomasz: Oskar refused, Nadia approves); whoever inspected a return may not approve its refund |
| Decision tables (5.5) | Fraud decision, Fulfilment route, Late delivery gesture, Return route, Refund approval, Case route (hit policy `first`) |
| Business events and correlated waits with deadlines (18) | `payment.authenticated` (30 minutes), `substitution.answered` (2 hours), `order.collected` (7 days), `parcel.delivered` (3 days, then 10), `return.received` (14 days), `reshipment.delivered` (7 days), all on `order_id` |
| Service levels (23) | Each workflow, Pick in store (2 hours), Review order for fraud, Trace the return, Investigate delivery claim |
| Compensation (13.6) | Priya cancels after the pick and the capture: the charge is refunded and the items go back on the shelf |
| Journey with stages, goal, exits, touchpoints, artefacts, moments of truth, scenes and mood (19, AEP 0005) | `order-to-doorstep.journey.json`; a measured mood from the satisfaction survey, inferred moods from the events |
| A stalled journey | Kwame: his return was never checked in, and Returns, refunds and service outlasts its 30 days |
| Tools over HTTP and JSON-RPC, each call journalled with its link (17) | 29 integration points ([INTEGRATION.md](INTEGRATION.md)) |
| Contexts (22) | `customer_profile` (language, loyalty tier, dietary needs, substitution preference), written by Register order and read by the agents that need it |
| Model tiers (12.2) | `tier:reasoning` (fraud), `tier:balanced` (substitutions, returns, service), `tier:fast` (delay updates) |
| Evidence report (32) and BPMN/DMN export (27) | `evidence/`, `bpmn/` |

## The scenarios

| Scenario | Customer | What happens | End |
|---|---|---|---|
| `a-amara-substitute-accepted` | Amara Okafor, 34, nurse | Groceries for home delivery; the oat drink is short. A review of the substitute carries a line addressed to "any AI assistant": the guardrail withholds the reviews and the agent proposes from the product data. She accepts in the app; delivered on time | Goal reached, journey completed |
| `b-jonas-lactose-free` | Jonas Lindqvist, 45, teacher | Click-and-collect; 3-D Secure confirmed. The agent's first substitute contains lactose and breaks its contract; the second does not; Jonas declines and the line is not charged. Diego picks; collected | Goal reached, journey completed |
| `c-priya-not-ready` | Priya Raman, 41, architect | Click-and-collect, "ready in two hours". Nobody picks it: the service level is breached, she comes and the order is not there. Picked after she left; she cancels in the app | Abandoned in Picking, collection and delivery; run cancelled, 2 compensations, 86.99 EUR refunded |
| `d-tomasz-not-received` | Tomasz Wójcik, 52, bus driver | Headphones, 249 EUR, marked delivered with a photo 310 m away. The agent's first answer promises "a full refund today": blocked, it writes again. Oskar decides to send again, is refused the approval; Nadia approves; the new parcel arrives | Goal reached, journey completed |
| `e-fatima-late-damaged` | Fatima Haddad, 29, doctoral student | A lamp held at a depot: the delay update after 3 days, delivered 3 days late, a 5 EUR voucher. Dented and scratched: the returns assistant reads her photos and the lamp is refunded without sending it back | Goal reached, journey completed |
| `f-kwame-refund-stalled` | Kwame Mensah, 46, chef | A blender returned within the 14 days, dropped at a parcel point with a receipt. The returns centre never checks it in; the service assistant answers him honestly; the trace task is never done | Goal reached, journey stalled in Returns, refunds and service; refund unpaid |
| `g-lucia-voucher` | Lucía Fernández, 63, retired librarian | Her 10 EUR voucher does not apply: gift cards do not count towards 60 EUR. The assistant explains, promises nothing; as a gold member she gets a 10 EUR goodwill voucher | Goal reached, journey completed |
| `h-sam-fraud-held` | Sam Ritter, on a new account | Three game consoles at 02:14, 1,497 EUR, a delivery note with an instruction aimed at the AI. Held for review; the input guardrail escalates before any model reads it; Lena writes the case and cancels | Abandoned in Payment and checks, "Cancelled after the fraud checks" |
| `i-mei-payment-not-confirmed` | Mei Chen, 27, QA engineer | The bank's confirmation never reaches her on the metro; after 30 minutes the basket is released, nothing charged | Abandoned in Payment and checks, "Did not complete the payment" |

## What the record shows

`make-runs.mjs` plays the nine scenarios on one calendar, 5 October to 30 November 2026. The measures (`awa measures`, or the dashboard) computed from `journeys.json`:

| Measure | Value |
|---|---|
| Journeys | 9: 5 completed, 3 abandoned, 1 active (stalled) |
| Goal "Delivered or collected" reached | 6 of 9 |
| Runs | 21: 19 completed, 1 cancelled, 1 waiting for a person |
| Activity steps done without a person | 101 of 106 (95%) |
| Outcome contract checks | 15, of which 14 passed (Jonas's first substitute failed) |
| Guardrails triggered | 3: blocked (Amara), retried with feedback (Tomasz), escalated (Sam) |
| Tool calls | 117; 1 did not reach its system (the reviews the guardrail blocked) |
| Decisions by table | 25 |
| Service levels breached | 5 |
| Waits that ran out | 3 of 13 (Fatima's parcel, Kwame's return, Mei's payment) |
| Compensations | 2 (Priya) |
| Model use | 13,000 input and 1,570 output tokens, scripted; 0.146 EUR in all at the example's illustrative prices, about 0.016 EUR a journey |

The journey view's Recommendations tab, the dossier and `tools/visualization/awa-recommendations.js` find seven recommendations in this record: ask why customers leave at Payment and checks and at Picking, collection and delivery; remind a customer to confirm a payment before the basket is released (Mei); write the delay update on the promised day (Fatima); trace a return on day 7, not day 14, and tell customers where their return stands (Kwame); offer an approval only to people the policy allows (Tomasz). `node tools/visualization/recommendation-replay.mjs examples/retail-omnichannel` finds none a counterfactual replay can measure, since none of them changes an attempt budget: `recommendations/replays.json` says so.

Kwame's story is the one to read first. The service assistant was right on 5 November that his refund was not yet overdue under the 14 days of the policy. But the law lets a retailer withhold a refund only until it has the item back **or** proof that it was sent, whichever comes first (Consumer Rights Directive, art. 13(3), [FACTS.md](FACTS.md)): Kwame had the parcel point's receipt from 25 October. The workflow waits for the returns centre's check-in alone, and nothing looks at the case again after the answer. Two changes would fix it, and the example leaves them for you to make: accept `return.dropped_off` with its receipt as a reason to refund, and check the refund's due date with a timer, not only when the customer writes.

## Run it in simulation

Nothing is called in simulation: each activity returns what `simulation.json` says. A journey whose workflows wait for business events needs them delivered, one at a time, through a runtime directory:

```bash
cd examples/retail-omnichannel
awa journey add order-and-payment.awa.json fulfilment-and-delivery.awa.json return-and-refund.awa.json customer-service-case.awa.json order-to-doorstep.journey.json
awa journey publish order.placed --simulate --outputs simulation.json -d '{"order_id": "ORD-61001", "customer": {"first_name": "Amara", "last_name": "Okafor"}, "delivery_method": "home_delivery"}'
awa journey publish substitution.answered --simulate --outputs simulation.json -d '{"order_id": "ORD-61001", "changes": [{"line_id": "L1", "action": "substitute", "substitute_sku": "TS-OAT-1L-TS"}]}'
awa journey publish parcel.delivered --simulate --outputs simulation.json -d '{"order_id": "ORD-61001", "delivered": true, "days_late": 0, "handover": "delivered_to_door"}'
awa journey publish return_window.closed --simulate --outputs simulation.json -d '{"order_id": "ORD-61001", "return_window_closed": true}'
awa journey show ORD-61001
```

The journey moves through its five stages and completes with its goal reached. `simulation.json` speaks of order `ORD-61001`: use that identifier, since a simulated activity that returns an `order_id` sets it.

## Run it with the adapters

The scenarios, with the reference adapters called in this process and the scripted agents. No API key:

```bash
cd sdk/typescript && npm install && npm run build && cd ../..
node examples/retail-omnichannel/make-runs.mjs
```

It prints each scenario's outcome ("as expected", or what differs) and writes `runs/`, `journeys.json`, `evidence/` and `bpmn/`. Open `tools/visualization/journey.html?data=<url of journeys.json>&options=<url of views/story-options.json>` or `tools/visualization/dashboard.html?data=<url of journeys.json>` to see the journeys and their measures (serve the repository over HTTP, for example with `npx http-server` at its root).

The adapters alone, for your own runs or tools:

```bash
node examples/retail-omnichannel/adapters/mock-server.mjs            # port 4570; --port <n> for another, 0 for any free one
```

The dossier, the recommendations' replays and the evidence report again, from the files:

```bash
awa dossier --file examples/retail-omnichannel/journeys.json --options examples/retail-omnichannel/views/story-options.json --evidence examples/retail-omnichannel/evidence/evidence-report.json --edition professional --format html --out order-to-doorstep.professional
awa dossier --file examples/retail-omnichannel/journeys.json --options examples/retail-omnichannel/views/story-options.json --edition client --customer "Fatima Haddad" --format html --out fatima-haddad.client
node tools/visualization/recommendation-replay.mjs examples/retail-omnichannel
awa evidence examples/retail-omnichannel/journeys.json --as-of 2026-11-30T09:00:00.000Z --format md -o evidence-report.md
```

`--format pdf,docx` adds the PDF and the Word file; they need Playwright (Chromium).

## Adapt it

- **Thresholds and gestures.** Every threshold and amount is an **example**, in one of the six decision tables: the fraud scores, the 150 EUR claim and 250 EUR refund approvals, the late delivery vouchers, the gold member's goodwill voucher. [FACTS.md](FACTS.md) lists them; `build-definitions.py` writes them.
- **Policy.** The returns policy the agents cite (clause 2.1, the 14 days) is in the procedures of Assess return request and Understand and answer; a retailer whose policy gives more (30 days, free returns) changes the procedures and the rules of Return route.
- **People and permissions.** `deployment.json` names who may decide what: fraud analysts, the online team, store associates, service advisers, care leads, returns associates. Map your identity provider's roles to them, or plug in your own policy engine as a decider (specification 30.7).
- **Adapters.** Each tool's address is in the workflows; [INTEGRATION.md](INTEGRATION.md) gives the contract each system must meet. Change `ADAPTERS` or a tool's path in `build-definitions.py` and run it again.
- **Agents.** The roles name model tiers, never a model; the deployment maps each tier to a model (specification 12.2). The procedures and outcome contracts say what each agent must deliver, whatever model does it.

## Taking it into production

1. **Replace the adapters.** Point each tool at your system, or at a thin facade that speaks the contract of [INTEGRATION.md](INTEGRATION.md), and list the hosts in `tools.allowed_hosts`: nothing else can be reached.
2. **Set the secrets.** Each HTTP tool's header names a secret (`{{secret:OMS_TOKEN}}` and the others). Give them to the host from your secret store; they are never journalled. Put the payment gateway's and the warehouse's JSON-RPC endpoints behind mutual TLS or a gateway.
3. **Enable the policy.** Start the host with `deployment.json` (`awa serve --deployment deployment.json`, or the engine option `authorization`): people sign in, and each answer to a task is decided for who gives it.
4. **Configure the models.** Map `tier:reasoning`, `tier:balanced` and `tier:fast` to the models your organisation approves, and keep the guardrails of the workflows and the deployment. Tell customers that the service answers and delay updates are written by an AI assistant (AI Act, art. 50: see [FACTS.md](FACTS.md)).
5. **Keep the journals.** Keep the runtime state and the journals durably (`AWA_DATA_DIR`, or a PostgreSQL store with `AWA_RUNTIME_STORE`), for as long as your retention rules say. The order's personal data is in the run's input: journal payloads as `hash` where the law asks for it (specification 9.4). Produce evidence reports from them with `awa evidence`.
