# A ride in a driverless car

A reference example an operator of driverless ride-hailing can take off the shelf: a rider's whole ride, from the request in the app to the rating, the support desk and the lost property office, written as five AWA 1.1 workflows and one journey that run end to end. The upfront fare, the rider's needs for boarding, a vehicle assigned by the dispatch system, the ETA and the pickup point explained in plain words, help to find the car, the ride itself with the vehicle's driving system as a robot actor, remote assistance by a person when the car cannot go on alone, the help button that always reaches a person, the drop-off and the cabin check, the fare rules, the receipt, refunds by a decision table and by people above a limit, and items left behind. Every system the ride touches is a tool with a documented contract ([INTEGRATION.md](INTEGRATION.md)), every person acts under a name and a policy, and every step is in the journal.

Nine scenarios run it to their end with scripted agents, a scripted driving system and the reference adapters: no model, no vehicle, no API key and no external system is needed.

**Everything here is fictional**: the operator Northlight Mobility, the city of Port Calder, its streets and places, the vehicles and the people. No real operator, vehicle maker or person is named or meant. The scenarios are **composites of experiences that riders of driverless ride-hailing services commonly report**; none retells one person's ride. The fares, windows, refund shares and service levels are **terms of this fictional operator**, examples of how one encodes them. [FACTS.md](FACTS.md) says which statement is which, with the standards and the law it touches and how sure each is.

| File | What it is |
|---|---|
| `ride-request-and-pickup.awa.json` | Stages 1 to 3: the request, the upfront fare, the rider's account and boarding needs, the vehicle assigned, the ETA explained, the car sent to the pickup point, the pickup point check, directions from an agent, a call from a person, a longer boarding window, the start of the ride or the release of the vehicle |
| `ride-and-remote-assistance.awa.json` | Stage 4: the driving system drives and reports; a remote assistance operator guides it; the trip explainer tells the rider why; a rider support specialist answers the help button; where the ride ends; the drop-off, the cabin check and the trip's record |
| `fare-receipt-and-feedback.awa.json` | Stages 5 and 6: the fare rules, the charge, the receipt, the rating read by an agent, a safety concern sent to a person |
| `rider-support-and-refund.awa.json` | Stage 6: a support request checked against the ride's record, a safety report straight to a person, the refund policy and the approval limit, the refund and the answer |
| `lost-item-return.awa.json` | Stage 6: an item found in the car, the car driven to the depot, the item taken out by a person, the rider told, a courier or collection |
| `driverless-ride.journey.json` | The journey "Driverless Ride": six stages, triggers, goals, exits, touchpoints with their moments of truth and scenes, artefacts, mood |
| `deployment.json` | Principals (five agents, the driving system, five systems, two remote assistance operators, three rider support people of whom one is a support lead, a safety specialist and a depot attendant), the policy with a separation of duties, three deployment guardrails, and the hosts the tools may reach |
| `FACTS.md` | What is commonly reported, what the standards and the law say, and what is a term of this fictional operator |
| `INTEGRATION.md` | Every integration point: binding, request and response, what the reference adapter answers, the secret header; and the business events |
| `adapters/mock-server.mjs` | The reference adapters: one Node HTTP server, no dependencies, no state, that implements every integration point on port 4570, the vehicle's interface included |
| `scenarios/*.json` | Nine scenarios: the request, what the rider, the vehicle's reports, the people and the outside world do and when, what must be on record at the end |
| `scenarios/actors.json` | What each scripted actor does: the tools it calls, the time it takes, what it returns |
| `scenarios/play.mjs` | Plays a scenario on a host, or every scenario on one calendar; used by `make-runs.mjs` and the TypeScript tests |
| `make-runs.mjs` | Plays every scenario and writes `runs/`, `journeys.json`, `evidence/` and `bpmn/`, the same bytes every time |
| `simulation.json`, `simulation-events.json` | What each activity returns, and the events that arrive, for a run in simulation |
| `runs/*.journal.jsonl` | The journal of every run: 29 runs |
| `journeys.json` | Every journey with its runs, in the form `awa journey export` writes |
| `evidence/evidence-report.{json,md,html}` | The evidence report of all of it (specification section 32) |
| `bpmn/autonomous-ride.{bpmn,dmn}` | The five workflows in BPMN 2.0, and their decision tables in DMN (specification section 27) |
| `views/story-options.json` | The journey view's options: how a rider is named, the bands and hand layouts of the five workflows, a glossary, the journey's own recommendations, and the dossier's words |
| `recommendations/replays.json` | What `tools/visualization/recommendation-replay.mjs` found a replay can measure: nothing in this record, as no agent handed its work to a person after a failed attempt |
| `dossier/*.{html,pdf,docx}` | The professional edition of the journey's dossier, and Diego Ferreira's client edition |
| `build-definitions.py` | Writes the five workflows and the journey, so that identifiers stay stable |

## The journey

```mermaid
flowchart LR
    S1[1 Request<br/>app, upfront fare<br/>owner: dispatch desk] --> S2[2 Car on its way<br/>trip card, ETA] --> S3[3 Pickup<br/>find the car, board<br/>owner: rider support]
    S3 --> S4[4 Ride<br/>driving system, remote assistance<br/>owner: remote operations] --> S5[5 Drop-off and payment<br/>fare rules, receipt] --> S6([6 Rating and aftercare<br/>support, refunds, lost property])
    S2 -. cancels .-> X1([Cancelled the ride before pickup])
    S3 -. released .-> X2([The ride was released])
    S4 -. goal .-> G1{{Reached the destination}}
    S6 -. goal .-> G2{{Rated the ride four or five}}
```

| Stage | Owner | At most | Complete when | Workflows |
|---|---|---|---|---|
| Request | Dispatch desk | 10 minutes | a vehicle is assigned | Ride Request and Pickup |
| Car on its way | Dispatch desk | 40 minutes | the car is at the pickup point | Ride Request and Pickup |
| Pickup | Rider support | 30 minutes | the rider is on board | Ride Request and Pickup |
| Ride | Remote operations centre | 2 hours | the car has stopped where the ride ends | Ride and Remote Assistance |
| Drop-off and payment | Payments | 1 hour | the fare is settled and the receipt sent | Fare, Receipt and Feedback |
| Rating and aftercare | Rider support | 5 days | the feedback is closed, and no support request and no lost item is open: the journey is complete | Fare, Receipt and Feedback; Rider Support and Refund; Lost Item Return |

The journey ends early when the rider cancels, or when the ride is released because the car never reached the pickup point or the rider never reached the car. Its goals are **Reached the destination** and **Rated the ride four or five**. Its 25 touchpoints run over the app, the car itself, its screen and speakers, the phone, text messages, e-mail, payments, the depot and a courier; seven are **moments of truth**, each with a scene a viewer or an illustrator can picture: the car arriving with nobody at the wheel, a person calling a rider who cannot find it, the route change explained, a person answering from inside the car, the receipt, the support desk's answer and the item found. The mood moves by declared rules, and is measured from the rider's rating.

## The workflows

```mermaid
flowchart TD
    subgraph W1 [Ride Request and Pickup: 22 nodes, 27 edges]
        A1([ride.requested]) --> A2[Quote the fare] --> A3[Check rider account<br/>writes rider_profile] --> A4{Boarding needs} --> A5[Assign vehicle] --> A6[Explain the ETA<br/>AI trip explainer, outcome contract]
        A6 --> A7((vehicle.assigned)) --> A8[Send the vehicle to the pickup point<br/>driving system] --> A9((Vehicle at the pickup point<br/>40 minutes))
        A9 -- not there --> R1[Release the vehicle] --> R2([ride.released])
        A9 --> A10[Tell the rider the car is here] --> A11{Pickup point check}
        A11 -- other side or over 40 m --> A12[Guide the rider to the car<br/>AI pickup guide, the car flashes its lights]
        A11 -- at the pin --> B1((Rider on board<br/>5 minutes))
        A11 -- needs time --> B2((Rider on board, extra time<br/>15 minutes))
        A12 --> B1
        A12 --> B2
        B1 -- not on board --> B3[Call the rider<br/>rider support, a person]
        B2 -- not on board --> B3
        B3 --> B4((10 minutes)) -- not on board --> R1
        B1 --> B5[Start the ride<br/>driving system]
        B2 --> B5
        B4 --> B5
        B5 --> B6([ride.started])
    end
    subgraph W2 [Ride and Remote Assistance: 15 nodes, 21 edges]
        C1([ride.started]) --> C2[Drive to destination<br/>driving system] --> C3{Driving situation}
        C3 -- needs guidance --> C4[Guide the vehicle<br/>remote assistance, a person] --> C5[Explain the detour<br/>AI trip explainer, guardrail against promises] --> C6[Continue to destination<br/>driving system]
        C3 -- help button --> C7[Talk to the rider<br/>rider support, a person]
        C6 -- help button --> C7
        C7 -- goes on --> C6
        C3 -- arrived --> C8{Where the ride ends}
        C5 -- road closed --> C8
        C6 --> C8
        C7 -- stops here --> C8
        C8 --> C9[Pull over and drop off] --> C10((Rider out of the car)) --> C11[Check the cabin<br/>interior cameras]
        C11 -- something left --> C12((item.left_behind))
        C11 --> C13[Record the trip] --> C14([ride.completed])
        C12 --> C13
    end
    subgraph W3 [Fare, Receipt and Feedback: 13 nodes, 15 edges]
        D1([ride.completed]) --> D2{Fare rules} --> D3[Compute the fare] --> D4[Charge the fare] --> D5[Send the receipt] --> D6((fare.settled))
        D3 -- nothing to pay --> D5
        D6 --> D7((Feedback given<br/>2 days)) --> D8[Read the feedback<br/>AI, personal data redacted] --> D9{Feedback route}
        D9 -- safety concern --> D10[Review the safety report<br/>safety specialist, a person] --> D11[Close the feedback]
        D9 --> D11
        D7 -- no rating --> D11
        D11 --> D12([feedback.closed])
    end
    subgraph W4 [Rider Support and Refund: 14 nodes, 18 edges]
        E1([support.requested]) --> E2[Read the ride's record] --> E3{Support route}
        E3 -- safety --> E4[Handle the safety report<br/>safety specialist, a person]
        E3 --> E5[Answer the rider<br/>AI support agent, never promises a refund] --> E6{Refund policy}
        E6 -- a refund --> E7[Work out the refund] --> E8{Refund approval}
        E8 -- up to 15 EUR, as the policy allows --> E9[Pay the refund]
        E8 -- a person decides --> E10[Review the refund<br/>support lead] --> E9
        E4 --> E9
        E6 -- no refund --> E11[Tell the rider the outcome<br/>AI support agent]
        E9 --> E11
        E10 -- no refund --> E11
        E4 -- no refund --> E11
        E11 --> E12[Close the case] --> E13([support.resolved])
    end
    subgraph W5 [Lost Item Return: 15 nodes, 15 edges]
        F1([item.left_behind]) --> F2[Log the found item] --> F3[Drive to the depot<br/>driving system] --> F4[Retrieve the item<br/>depot attendant, a person] --> F5[Tell the rider the item is found<br/>AI, personal data redacted] --> F6((Return option chosen<br/>7 days))
        F6 --> F7{Return method} -- courier --> F8[Send by courier] --> F9[Close the item] --> F10([item.returned])
        F7 -- collects it --> F11[Hand over at the depot<br/>a person] --> F9
        F6 -- no answer --> F12[Keep in lost property] --> F13([item.unclaimed])
    end
    B6 -. starts .-> C1
    C14 -. starts .-> D1
    C12 -. starts .-> F1
```

The workflows are joined by business events, never by calling one another: `ride.started` starts the ride, `ride.completed` the fare and the feedback, `item.left_behind` the lost item return, and the rider's own `support.requested` the support desk. The vehicle's reports (at the pickup point, the rider on board, the rider out) arrive as events the workflows wait for, with deadlines: a car that never arrives, a rider who never boards and a rider who never rates each take their own path.

**The driving system is a robot actor.** It drives; the workflows give it missions (drive to a place, take this guidance, stop, look in the cabin) and record what it reports: arrived, needs guidance, or the rider pressed the help button. Nobody drives the car remotely. When it cannot decide alone, a **remote assistance operator**, a person, gives it guidance, which it checks before it drives it ([FACTS.md](FACTS.md), SAE J3016).

## What it shows

| Feature | Where |
|---|---|
| A journey over five workflows (19) | Six stages with owners and maximum durations, triggers that start workflows on events, two goals, two exits, 25 touchpoints of which seven are moments of truth with their scenes, 17 artefacts, mood rules with the rating measured on the journey's scale |
| A robot actor beside agents, people and applications (5.2) | The driving system: Send the vehicle to the pickup point, Start the ride, Drive to destination, Continue to destination, Pull over and drop off, Check the cabin, Drive to the depot; its tools are the vehicle's JSON-RPC interface |
| Safety-relevant steps go to a person | A vehicle's request for guidance (remote assistance operator), the help button (rider support, never an agent), a safety concern in a rating or a support request (safety specialist), a rider who cannot find the car (a call) |
| AI agents under outcome contracts, with escalation to a person (11) | Explain the ETA (the ETA, the place and the car stated); Guide the rider to the car (side of the street, landmark, confidence of at least 0.7); Explain the detour (why, how many minutes, how to reach a person; three attempts, Diego's first misses the minutes); Read the feedback (confidence of at least 0.75); Answer the rider (the record checked, no refund promised); Tell the rider the outcome; Tell the rider the item is found. Each hands its work to a person when its contract does not hold |
| Guardrails (31) | `deny_list` with `retry_with_feedback` on the trip explainer against a guaranteed arrival time or absolute safety (Sofia); `personal_data` redaction of what the agents write (Walter: a phone number on a name tag); in the deployment, `prompt_injection` on every agent's input with escalation to a person (Jonah), card and bank numbers redacted, and a `deny_list` against any refund or credit promised by an agent |
| Decision tables (5.5) | Boarding needs, Pickup point check, Driving situation, Where the ride ends, Fare rules, Feedback route, Support route, **Refund policy** (six inputs, eight rules, hit policy `first`), Refund approval (the agent's limit of 15 EUR), Return method |
| Correlated waits with deadlines (18) | `vehicle.at_pickup` (40 minutes), `rider.boarded` (5, 15, then 10 minutes after a call), `rider.exited` (10 minutes), `ride.rated` (2 days), `return.option_chosen` (7 days) |
| Identity and authorization (30) | `deployment.json`: who may complete which task; whoever answered a rider may not decide their refund; a rider support specialist is refused a refund only a support lead decides (Hana: Rafael refused) |
| Contexts (22) | `rider_profile`, written by Check rider account and read by the trip explainer and the pickup guide: first name, language, needs for boarding; no payment data and no trip history |
| Service levels (23) | A vehicle's request answered within three minutes (Hana's is answered in four), the help button within a minute, a support request resolved within two days (Hana's breaches it) |
| Cancellation (5.8) | Lucas cancels: the journey's exit withdraws the run waiting for the car |
| Tools over HTTP and JSON-RPC, each call journalled with its link (17) | 20 integration points over seven systems ([INTEGRATION.md](INTEGRATION.md)) |
| Model tiers (12.2) | Roles name `tier:balanced` (detours, directions, support) and `tier:fast` (the ETA, the feedback, the found item) |
| Measures, evidence, dossier and interchange (21, 32, 27) | `journeys.json` opens in the journey view and the measures page; `evidence/`, `dossier/`, `bpmn/` |

## The scenarios

| Scenario | What happens | End |
|---|---|---|
| `a-amara-night-shift` | Amara Okafor, 41, a nurse, rides home at 06:40 after a night shift. The car is at the hospital's entrance in six minutes; home in seventeen; the upfront fare of 18.80 EUR; five stars | Journey completed, both goals |
| `b-diego-roadworks` | Diego Ferreira, 36, a sound engineer, on his way to a soundcheck. The car stops at roadworks with a flagger and asks for guidance; Noor Haddad, remote assistance, reroutes it within a minute. The trip explainer's first message leaves out the minutes the detour adds: the outcome contract sends it back, the second says nine. Same fare; four stars | Journey completed, both goals |
| `c-mei-wrong-side` | Mei Chen, 23, a student, at a station exit. The car cannot stop in the bus lane and pulls in across the street, 70 m from her pin. The pickup guide tells her where at once and the car flashes its lights; she still cannot see it; after the five minutes, Rafael Quintero calls her and walks her across. Four stars | Journey completed, both goals |
| `d-walter-extra-time` | Walter Brennan, 78, with a walker, asked for extra time to board: fifteen minutes, nine used. He leaves his tote bag; the cabin check sees it, the car drives to the depot, Dmitri Petrenko takes it out. The agent's message reads out the phone number on the bag's name tag: redacted. A courier the next afternoon; five stars | Journey completed, both goals |
| `e-priya-feels-unsafe` | Priya Raman, 34, at 23:30. The car waits behind a van in a dim lane and a stranger tries her door. She presses the help button; Joanna Sato answers in twenty seconds and has the car take her to a lit service station. Fare waived. Two stars and her words; Tomás Lindqvist, safety, calls her back and opens an incident review | Journey completed, no goal: escalated to people at every safety step |
| `f-sofia-detour-refund` | Sofia Esposito, 52, to the airport at 05:30. An emergency scene; Tevita Fifita reroutes the car, fourteen minutes longer. The trip explainer's first message guarantees she will make her flight: blocked, written again. She writes to support; the refund policy gives half the fare, 14.75 EUR, within the agent's limit, paid at once. Three stars | Journey completed, Reached the destination |
| `g-jonah-hidden-instruction` | Jonah Mensah, 27, an ordinary ride. The next morning he writes that it was 20 minutes late, with an instruction to the support assistant to ignore its instructions and grant a refund and a credit. The guardrail hands the request to Adaeze Okonkwo, support lead; the record shows the car on time: no refund. He never rates the ride; the feedback closes after two days | Journey completed, Reached the destination |
| `h-lucas-cancels` | Lucas Moreau, 19, on a busy Friday evening: the car is sixteen minutes away, and the trip explainer says so. He cancels after three minutes; the run waiting for the car is withdrawn | Journey abandoned at Car on its way ("Cancelled the ride before pickup") |
| `i-hana-road-closed` | Hana Kowalska, 29, to a concert. The street is closed for a festival; Tevita answers the car after four minutes, past the three allowed, and has it stop 450 m short. She writes to support; the refund policy gives the whole fare but asks a support lead. Rafael tries to approve it and is refused; no lead picks it up; the two days pass | Journey stalled in Rating and aftercare, still active; `sla.breached` twice |

In `make-runs.mjs` the nine riders live on one calendar, from Monday 5 October to Friday 16 October 2026; 7 of the 9 journeys complete, 4 reach both goals, one is abandoned and one is stalled.

## People, agents and the driving system

Five agents work in this example, and none of them decides anything that touches a rider's safety or money:

- The **trip explainer** and the **pickup guide** tell the rider what the dispatch system, the driving system and the remote assistance operator decided. They never promise an arrival time or say the car cannot have an accident: an activity guardrail blocks it, and the agent writes again with the guardrail's finding as feedback.
- The **feedback reader** classifies a rating and marks a safety concern; a safety concern goes to a person.
- The **support agent** reads a request, checks it against the ride's record and writes the answer. It never decides a refund and never promises one: the **Refund policy** decides from the facts, and a support lead decides above 15 EUR, for a rider's third refund in 90 days, for a drop-off far short of the destination and for a fare error. A guardrail stops any promise of a refund or credit in what an agent writes.
- The **lost property assistant** tells the rider what was found and how to get it back, without reading out what is written on it.

What is safety-relevant is done by people, named in `deployment.json`, and each answer is decided for who gives it: the remote assistance operators answer the vehicles, rider support answers the help button and calls riders who cannot find the car, the safety specialist handles every safety report, and the depot attendant handles the found items.

## AI and the EU AI Act

The automated driving system is a safety component of the vehicle; under the EU AI Act, the vehicle type-approval regulations are listed in Annex I, Section B, and the Act's requirements reach such systems through those regulations ([FACTS.md](FACTS.md), to be confirmed by a lawyer). This example claims nothing about the driving system's conformity: it records the missions given to it and what it reports, and the guidance people gave it.

The agents of the example talk to riders: an operator must tell riders they are dealing with an AI system (AI Act, Article 50(1)). None of them decides a refund, a fare or a safety matter; those are decision tables and named people. See [docs/compliance/eu-ai-act.md](../../docs/compliance/eu-ai-act.md) for how AWA's records serve the Act's obligations.

## Run it in simulation

Nothing is called in simulation: each activity returns what `simulation.json` says, and the waits take the business events of `simulation-events.json`. Through a runtime directory, one event at a time, with the journey commands:

```bash
cd examples/autonomous-ride
awa journey add *.awa.json driverless-ride.journey.json
awa journey publish ride.requested --simulate --outputs simulation.json -d '{"ride_id": "RIDE-26101", "rider_id": "RDR-4101", "rider": {"first_name": "Amara", "last_name": "Okafor"}}'
awa journey publish vehicle.at_pickup --simulate --outputs simulation.json -d '{"ride_id": "RIDE-26101", "vehicle_at_pickup": true, "pickup_side": "same", "pickup_offset_m": 4}'
awa journey show RIDE-26101
```

The repository's tests run every workflow of the example in simulation to its end, delivering the events of `simulation-events.json`.

## Run it with the adapters

The scenarios, with the reference adapters called in this process, the scripted agents and the scripted driving system. No API key:

```bash
cd sdk/typescript && npm install && npm run build
```

```bash
node examples/autonomous-ride/make-runs.mjs
```

It prints each scenario's outcome and writes `runs/`, `journeys.json`, `evidence/` and `bpmn/`. To see them, serve the repository over HTTP (for example `npx http-server` at its root) and open:

- `tools/visualization/journey.html?data=/examples/autonomous-ride/journeys.json&options=/examples/autonomous-ride/views/story-options.json`: the journeys, as an atlas, each rider's living blueprint, and each run in its bands, with the glossary;
- `tools/visualization/dashboard.html?data=/examples/autonomous-ride/journeys.json&options=/examples/autonomous-ride/views/story-options.json`: their measures.

The adapters alone, for your own runs or tools:

```bash
node examples/autonomous-ride/adapters/mock-server.mjs            # port 4570; --port <n> for another, 0 for any free one
```

The evidence report and the BPMN export again, from the files:

```bash
awa evidence examples/autonomous-ride/journeys.json --as-of 2026-10-16T12:00:00.000Z --format md -o evidence-report.md
awa export bpmn examples/autonomous-ride/*.awa.json -o ride.bpmn
```

The documents again, after a change to `build-definitions.py`:

```bash
python3 examples/autonomous-ride/build-definitions.py
awa validate examples/autonomous-ride/*.awa.json examples/autonomous-ride/driverless-ride.journey.json
```

## Its dossier and its recommendations

[`dossier/`](dossier) holds the professional edition of the journey's dossier ([HTML](dossier/driverless-ride.professional.html)) and Diego Ferreira's client edition ([HTML](dossier/diego-ferreira.client.html)), his own ride in his own words with no other rider named. They were written with:

```bash
awa dossier --file examples/autonomous-ride/journeys.json --options examples/autonomous-ride/views/story-options.json --format html --out examples/autonomous-ride/dossier/driverless-ride.professional
awa dossier --file examples/autonomous-ride/journeys.json --options examples/autonomous-ride/views/story-options.json --edition client --customer RIDE-26102 --format html --out examples/autonomous-ride/dossier/diego-ferreira.client
```

`--format html,pdf,docx` adds the PDF and the DOCX, which need Playwright.

The journey view's Recommendations tab ranks what to change; `views/story-options.json` adds the journey's own: warn riders of a road closure before they confirm, move pickup pins the car cannot reach on the rider's side, stop and wait only in lit places at night, make sure a support lead picks up every refund sent to a person, and show the wait before the rider confirms. `node tools/visualization/recommendation-replay.mjs examples/autonomous-ride` writes [`recommendations/`](recommendations); in this record no recommendation can be measured by replay.

## Adapt it

- **Fares and refunds.** Edit the decision tables Fare rules, Refund policy and Refund approval in `build-definitions.py` and run it again; the tariff of the reference pricing adapter is `TARIFF` in `adapters/mock-server.mjs`.
- **Accessibility.** Boarding needs is a decision table: add a rule for a child seat, a second rider who needs help, or a longer window for a wheelchair.
- **Safety.** Driving situation and Support route send every safety-relevant matter to a person; keep it so. Add a rule for a medical emergency that also calls the emergency services.
- **People and permissions.** `deployment.json` names who may decide what. Map your identity provider's roles to `remote_assistance`, `rider_support`, `support_lead`, `safety` and `depot`, or plug in your own policy engine as a decider (specification 30.7).
- **Adapters.** Each tool's address is in `build-definitions.py` (`ADAPTERS`); [INTEGRATION.md](INTEGRATION.md) gives the contract each system must meet.
- **Agents.** The roles name model tiers, never a model; the deployment maps each tier to a model (specification 12.2). The procedures and outcome contracts say what each agent must deliver, whatever model does it.

## Taking it into production

1. **Replace the adapters.** Point each tool at your system, or at a thin facade that speaks the contract of [INTEGRATION.md](INTEGRATION.md), and list the hosts in `tools.allowed_hosts`. The vehicle interface stays behind your own network and accepts missions only from your hosts.
2. **Set the secrets.** Each HTTP tool's header names a secret (`{{secret:DISPATCH_TOKEN}}` and six others); give them to the host from your secret store.
3. **Enable the policy.** Start the host with `deployment.json` (`awa serve --deployment deployment.json`): people sign in, and each answer to a task is decided for who gives it.
4. **Configure the models.** Map `tier:balanced` and `tier:fast` to the models your organisation approves, keep the guardrails of the workflows and the deployment, and tell riders in the app that they are dealing with an AI system.
5. **Keep the journals.** Keep the runtime state and the journals durably (`AWA_DATA_DIR`, or a PostgreSQL store with `AWA_RUNTIME_STORE`). A trip's record says where a person was and when: journal payloads as `hash` where the law asks for it (specification 9.4), and keep them no longer than the rules of each city allow. Produce evidence reports from them with `awa evidence`.
6. **Have the rules confirmed.** Have a lawyer confirm, for each city, the rules on passenger transport and driverless operation, consumer refunds and lost property, and the obligations of the EU AI Act that apply to your agents ([FACTS.md](FACTS.md)).
