# What this example rests on

**Everything here is fictional.** Northlight Mobility, the city of Port Calder, its streets, its vehicles and the people in the scenarios do not exist. No real operator, vehicle maker, place or person is named or meant. The scenarios are **composites** of experiences that riders of driverless ride-hailing services commonly report in the press, in rider forums and in operators' own help pages: none of them retells one person's ride.

This file separates three kinds of statement, so that nobody takes an example term for a fact about a real service:

- **Commonly reported**: riders of driverless ride-hailing services describe it often, in many places. It shapes a scenario; no figure is taken from it.
- **Standard or law**: a standard or a legal text says it. Each is marked as **Checked** (a source found when this was written says it) or **To be confirmed** (to be confirmed by a lawyer or a specialist before anyone relies on it).
- **Term of this fictional operator**: a figure or a rule that Northlight's workflows apply. Every operator sets its own; these are examples of how one encodes them, not anyone's prices or policies.

The sources were searched on 8 December 2026. The standards themselves were not opened: what is marked Checked rests on the text of the pages as the search returned it.

## Commonly reported experiences, and the scenario each shapes

| Experience | Scenario | What the workflows do about it |
|---|---|---|
| The car stops at a construction zone, a lane closure or a flagger, and waits until a remote person gives it guidance | `b-diego-roadworks` | The driving system reports `needs_guidance`; a remote assistance operator, a person, answers under a service level; the trip explainer tells the rider why and how many minutes it adds |
| The car meets an emergency scene (fire engines, police, a cordon) and is rerouted, adding time to a trip with a deadline | `f-sofia-detour-refund` | The same, and the refund policy refunds a share of the fare for a long detour |
| The car stops on the other side of the street, or away from the pin, at busy places such as station exits; the rider cannot find it | `c-mei-wrong-side` | The pickup point check sends the pickup guide at once; after the boarding window, a person calls |
| A rider with a mobility aid needs more time to board than the usual window | `d-walter-extra-time` | The boarding needs table gives fifteen minutes and, for a wheelchair, a vehicle with a ramp |
| Something is left in the car: a bag, a phone, keys | `d-walter-extra-time` | The cabin check sees it; the car drives itself to the depot; a person takes it out; the rider chooses a courier or collection |
| A rider feels unsafe (a stranger at the window, a stop in a dark street at night) and wants a person, not a machine | `e-priya-feels-unsafe` | The help button always goes to a person; the ride can end at a safe place; the fare is waived; a safety specialist calls back |
| The car cannot reach the destination (a closed road, an event) and drops the rider short of it | `i-hana-road-closed` | The remote assistance operator chooses where to stop; the refund policy sends the claim to a person |
| A long wait for a car at busy times, and a cancellation | `h-lucas-cancels` | The trip explainer says the wait the dispatch system gives, never less; leaving the journey withdraws the work under way |
| A fare dispute after a delay, by message to support | `f-sofia-detour-refund`, `g-jonah-hidden-instruction` | The support agent checks the claim against the ride's record; a decision table sets any refund; people decide above a limit |

A message to an AI support assistant with an instruction hidden in it (scenario `g-jonah-hidden-instruction`) is not a reported rider experience: it is the prompt injection that any agent reading what customers write must expect, and the reason the deployment's guardrail reads those messages first.

## Standards and law

| Statement | Used where | Mark | Source |
|---|---|---|---|
| SAE J3016 defines six levels of driving automation. At **level 4, high driving automation**, the automated driving system performs the whole dynamic driving task and its fallback within its operational design domain; nobody in the car is expected to take over | The driving system's role; the glossary | Checked in outline | [SAE, "SAE revises levels of driving automation"](https://sae.org/news/2021/06/sae-revises-levels-of-driving-automation) (2021); the standard's own text was not opened |
| J3016 (2021) distinguishes **remote assistance** (a remote person gives information or advice, the driving system keeps driving) from **remote driving** (a remote person performs part or all of the driving task in real time). Remote assistance is compatible with level 4; whether every form of remote human support is, is debated | The remote assistance operator gives guidance through `apply_guidance`; nobody drives the car remotely | Checked in outline; to be confirmed against the standard | [Taxonomy and survey on remote human input systems for driving automation systems](https://arxiv.org/abs/2109.08599) (arXiv 2109.08599) |
| Under the EU AI Act (Regulation (EU) 2024/1689), the vehicle type-approval regulations (EU) 2018/858 and (EU) 2019/2144 are listed in **Annex I, Section B**. For AI systems that are safety components of those vehicles, the Act applies only in part (Article 2(2)); its high-risk requirements reach them through the vehicle type-approval acts | README, "AI and the EU AI Act": the driving system is outside the scope of what this example claims | To be confirmed by a lawyer | [AI Act Service Desk, Annex I](https://ai-act-service-desk.ec.europa.eu/en/ai-act/annex-1); [Regulation (EU) 2024/1689 on EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/en) |
| The EU has type-approval rules for the automated driving systems of fully automated vehicles (a 2022 implementing regulation under 2018/858, and a delegated regulation amending 2018/858 for fully automated vehicles) | README, "Taking it into production" | To be confirmed by a lawyer | [Delegated Regulation (EU) 2022/2236 on EUR-Lex](https://eur-lex.europa.eu/eli/reg_del/2022/2236/eng); the implementing regulation was not opened |
| An AI system that talks to people must let them know they are dealing with an AI system, unless it is obvious (AI Act, Article 50(1)) | The trip explainer, the pickup guide, the support agent and the lost property assistant write to riders; the rider app must say so | To be confirmed by a lawyer | [Regulation (EU) 2024/1689 on EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/en) |

Rules on passenger transport, taxi and ride-hailing licences, the operation of driverless vehicles on public roads, consumer refunds and lost property are national and often local. This example applies none of them: it shows where they would sit (decision tables, service levels, the deployment's policy), not what they say. An operator has them confirmed for each city it serves.

## Terms of this fictional operator

Every figure below is a **term of Northlight**, chosen to make the scenarios work. None is a real service's price or policy.

| Term | Value | Where it lives |
|---|---|---|
| Upfront fare | 3.20 EUR, plus 1.35 EUR a kilometre and 0.30 EUR a minute of the planned route, at least 6 EUR, to the ten cents; fixed before the ride; a detour never raises it | The pricing adapter (`TARIFF` in `adapters/mock-server.mjs`) |
| Fare after the ride | The quote; nothing when the rider left the car because they felt unsafe; the share of the planned distance driven (at least the minimum) for a ride ended early for another reason | Decision table **Fare rules** |
| No-show fee | 5 EUR when the car waited the whole boarding window and the rider never came | The dispatch adapter |
| Boarding window | 5 minutes; 15 for a wheelchair (with a ramp vehicle), a walker, a cane, crutches, a service animal or extra time asked for; 10 more after a call from rider support | Decision table **Boarding needs** and the waits of Ride Request and Pickup |
| Car not at the pickup point | The ride is released after 40 minutes | The wait Vehicle at the pickup point |
| Pickup guide | Called when the car stopped on the other side of the street or more than 40 m from the pin | Decision table **Pickup point check** |
| Refunds | 0 when the record does not support the claim; a person decides a rider's third refund in 90 days, a fare error and a disputed no-show fee; 100% confirmed by a person for a drop-off more than 200 m short; 50% for a detour of 10 minutes or more; 25% for 5 to 9 minutes; 20% when the car stopped more than 40 m from the pin | Decision table **Refund policy** |
| Who pays a refund | At once up to 15 EUR when the policy allows; above, or when the policy asks, a support lead | Decision table **Refund approval** |
| Service levels | A vehicle's request for guidance answered within 1 minute (3 at most); the help button within 30 seconds (1 minute at most); a support request resolved within a day (2 at most) | `sla` of Guide the vehicle, Talk to the rider and Rider Support and Refund |
| Feedback | Two days to rate a ride | The wait Feedback given |
| Lost property | Kept seven days at the depot, then it stays in lost property under the office's rules; a courier the next afternoon | The wait Return option chosen and the lost property adapter |

The shares, thresholds and windows live in the decision tables of the workflows (written by `build-definitions.py`), so that an operator changes a term by changing a rule of a table, not code.
