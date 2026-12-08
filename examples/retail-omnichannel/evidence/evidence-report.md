# Evidence report

As of 2026-11-30T09:00:00.000Z. Period: 2026-10-05T19:10:00.000Z to 2026-11-09T21:08:00.000Z.

> This report is evidence computed from the execution journals and journey records listed in it. Every statement cites the records it rests on. It is not a certification, an audit opinion or a conformity assessment: it does not establish that any system, deployer or provider complies with the EU AI Act, the NIST AI RMF, ISO/IEC 42001 or any other framework. Whether these records meet an obligation depends on the system, its intended purpose, its risk classification and the applicable law, which this report does not assess.

## Scope

| Workflow | Versions | Runs | Of which child runs |
|---|---|---|---|
| Order and Payment | 1.0.0 | 9 | 0 |
| Fulfilment and Delivery | 1.0.0 | 7 | 0 |
| Customer Service Case | 1.0.0 | 3 | 0 |
| Return and Refund | 1.0.0 | 2 | 0 |

- Journey "Order to Doorstep": 9 instance(s)

Each statement cites the journal records it rests on: "run 1a2b3c4d #5" is the record with sequence number 5 in the journal of the run whose id begins 1a2b3c4d.

## 1. What ran

*Which runs and journeys took place in the period, with which workflow versions, and how did each end?*

Can serve as evidence for: EU AI Act Art. 12(1), Art. 12(2), Art. 26(5); NIST AI RMF MEASURE; ISO/IEC 42001 Clause 9.1, Annex A.6.

- runs: 21
- completed: 19
- failed: 0
- cancelled: 1
- in progress: 1
- child runs: 0
- journeys: 9
- migrations: 0
- authorizations allowed: 0

| Statement | Records |
|---|---|
| Run 00000003 of "Order and Payment" version 1.0.0 started at 2026-10-05T19:10:00.000Z by host and completed at 2026-10-05T19:20:06.000Z. | run 00000003 #1, #67 |
| Run 00000053 of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-05T19:20:06.000Z by host and completed at 2026-10-07T10:40:01.000Z. | run 00000053 #1, #40 |
| Run 00000078 of "Order and Payment" version 1.0.0 started at 2026-10-06T07:25:00.000Z by host and completed at 2026-10-06T07:40:06.000Z. | run 00000078 #1, #76 |
| Run 000000d2 of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-06T07:40:06.000Z by host and completed at 2026-10-06T17:45:01.000Z. | run 000000d2 #1, #35 |
| Run 0000010a of "Order and Payment" version 1.0.0 started at 2026-10-08T15:05:00.000Z by host and completed at 2026-10-08T15:05:15.000Z. | run 0000010a #1, #41 |
| Run 0000013b of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-08T15:05:15.000Z by host and was cancelled at 2026-10-08T17:55:02.000Z. | run 0000013b #1, #35 |
| Run 00000168 of "Order and Payment" version 1.0.0 started at 2026-10-12T20:40:00.000Z by host and completed at 2026-10-12T20:40:15.000Z. | run 00000168 #1, #41 |
| Run 00000199 of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-12T20:40:15.000Z by host and completed at 2026-10-14T13:05:01.000Z. | run 00000199 #1, #40 |
| Run 000001c9 of "Customer Service Case" version 1.0.0 started at 2026-10-14T18:30:00.000Z by host and completed at 2026-10-16T12:20:02.000Z. | run 000001c9 #1, #70 |
| Run 0000020e of "Order and Payment" version 1.0.0 started at 2026-10-15T10:00:00.000Z by host and completed at 2026-10-15T10:00:15.000Z. | run 0000020e #1, #41 |
| Run 0000023f of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-15T10:00:15.000Z by host and completed at 2026-10-20T16:05:04.000Z. | run 0000023f #1, #63 |
| Run 00000284 of "Order and Payment" version 1.0.0 started at 2026-10-19T09:00:00.000Z by host and completed at 2026-10-19T09:00:15.000Z. | run 00000284 #1, #41 |
| Run 000002b5 of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-19T09:00:15.000Z by host and completed at 2026-10-21T11:30:01.000Z. | run 000002b5 #1, #41 |
| Run 000002f0 of "Return and Refund" version 1.0.0 started at 2026-10-20T18:10:00.000Z by host and completed at 2026-10-20T18:10:50.000Z. | run 000002f0 #1, #33 |
| Run 00000329 of "Order and Payment" version 1.0.0 started at 2026-10-23T17:40:00.000Z by host and completed at 2026-10-23T17:40:15.000Z. | run 00000329 #1, #41 |
| Run 0000035a of "Fulfilment and Delivery" version 1.0.0 started at 2026-10-23T17:40:15.000Z by host and completed at 2026-10-25T11:50:01.000Z. | run 0000035a #1, #40 |
| Run 0000037e of "Customer Service Case" version 1.0.0 started at 2026-10-23T19:05:00.000Z by host and completed at 2026-10-23T19:05:49.000Z. | run 0000037e #1, #39 |
| Run 000003ae of "Return and Refund" version 1.0.0 started at 2026-10-24T19:00:00.000Z by host and had not ended when recorded. | run 000003ae #1 |
| Run 000003e5 of "Order and Payment" version 1.0.0 started at 2026-11-02T02:14:00.000Z by host and completed at 2026-11-02T08:30:03.000Z. | run 000003e5 #1, #50 |
| Run 00000421 of "Customer Service Case" version 1.0.0 started at 2026-11-05T12:00:00.000Z by host and completed at 2026-11-05T12:00:46.000Z. | run 00000421 #1, #34 |
| Run 00000453 of "Order and Payment" version 1.0.0 started at 2026-11-09T21:08:00.000Z by host and completed at 2026-11-09T21:40:02.000Z. | run 00000453 #1, #29 |
| Journey "Order to Doorstep" of subject ORD-61001 started at 2026-10-05T19:10:00.000Z and was completed at 2026-10-21T06:00:00.000Z. | journey 00000002 #1, #40 |
| Journey "Order to Doorstep" of subject ORD-61002 started at 2026-10-06T07:25:00.000Z and was completed at 2026-10-20T06:00:00.000Z. | journey 00000077 #1, #41 |
| Journey "Order to Doorstep" of subject ORD-61003 started at 2026-10-08T15:05:00.000Z and was abandoned at 2026-10-08T17:50:00.000Z. | journey 00000109 #1, #28 |
| Journey "Order to Doorstep" of subject ORD-61004 started at 2026-10-12T20:40:00.000Z and was completed at 2026-10-28T06:00:00.000Z. | journey 00000167 #1, #47 |
| Journey "Order to Doorstep" of subject ORD-61005 started at 2026-10-15T10:00:00.000Z and was completed at 2026-11-03T06:00:00.000Z. | journey 0000020d #1, #48 |
| Journey "Order to Doorstep" of subject ORD-61006 started at 2026-10-19T09:00:00.000Z and was in progress when recorded. | journey 00000283 #1 |
| Journey "Order to Doorstep" of subject ORD-61007 started at 2026-10-23T17:40:00.000Z and was completed at 2026-11-08T06:00:00.000Z. | journey 00000328 #1, #45 |
| Journey "Order to Doorstep" of subject ORD-61008 started at 2026-11-02T02:14:00.000Z and was abandoned at 2026-11-02T08:30:03.000Z. | journey 000003e4 #1, #13 |
| Journey "Order to Doorstep" of subject ORD-61009 started at 2026-11-09T21:08:00.000Z and was abandoned at 2026-11-09T21:40:02.000Z. | journey 00000452 #1, #14 |

## 2. Models and what they decided

*Which models, as named by their providers, served which activities and decisions, and where did a route fall back?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 13(3)(b); NIST AI RMF MAP, MEASURE; ISO/IEC 42001 Annex A.6.

- models: scripted:balanced-model, scripted:fast-model
- selections: 10
- routes: 0
- model decisions: 0

| Statement | Records |
|---|---|
| scripted:balanced-model served "Assess return request" 2 times, requested as tier:balanced. | run 000002f0 #16; run 000003ae #16 |
| scripted:balanced-model served "Propose substitutions" 3 times, requested as tier:balanced. | run 00000003 #38; run 00000078 #39, #47 |
| scripted:balanced-model served "Understand and answer" 4 times, requested as tier:balanced. | run 000001c9 #14, #24; run 0000037e #14; run 00000421 #14 |
| scripted:fast-model served "Write delay update" 1 time, requested as tier:fast. | run 0000023f #37 |

## 3. Human oversight

*Who decided what, how many people approved, what was escalated to them, where did a person decide in place of an automated outcome, where were duties kept apart, and which runs were stopped?*

Can serve as evidence for: EU AI Act Art. 12(3)(d), Art. 13(3)(d), Art. 14(4), Art. 14(5), Art. 26(2); NIST AI RMF GOVERN, MANAGE; ISO/IEC 42001 Annex A.3, Annex A.9.

- human decisions: 6
- overrides: 0
- escalations: 0
- guardrail escalations: 1
- four eyes: 0
- separation of duties: 1
- cancellations: 1

| Statement | Records |
|---|---|
| A person decided "Pick in store" in run 000000d2 at 2026-10-06T08:55:00.000Z (diego), after a wait of 75 min. | run 000000d2 #7, #9, #10, #11 |
| A person decided "Pick in store" in run 0000013b at 2026-10-08T17:35:00.000Z (diego), after a wait of 2.5 h. | run 0000013b #7, #10, #11, #12 |
| A person decided "Investigate delivery claim" in run 000001c9 at 2026-10-15T09:10:00.000Z (oskar), after a wait of 14.6 h. | run 000001c9 #37, #39, #40, #42 |
| A person decided "Approve claim settlement" in run 000001c9 at 2026-10-15T09:40:00.000Z (nadia), after a wait of 30 min. | run 000001c9 #45, #48, #49, #50 |
| A person decided "Summarise fraud signals" in run 000003e5 at 2026-11-02T08:20:00.000Z (lena), escalated to them by a guardrail at stage input, after a wait of 6.1 h. | run 000003e5 #24, #26, #28, #29, #30 |
| A person decided "Review order for fraud" in run 000003e5 at 2026-11-02T08:30:00.000Z (lena), after a wait of 10 min. | run 000003e5 #33, #35, #36, #37 |
| Guardrail "Instructions hidden in customer data" (prompt_injection) found ignore_instructions (1 finding) in the input of "Summarise fraud signals" in run 000003e5, and handed the activity to a person. | run 000003e5 #24 |
| oskar was refused the action complete_task at "Approve claim settlement" in run 000001c9: the separation of duties who-investigated-a-claim-does-not-approve-it keeps this apart from what they did in the run. | run 000001c9 #47 |
| Run 0000013b was stopped: journey abandoned: Cancelled by the customer. | run 0000013b #35 |

## 4. Outcome contracts and verification

*Which outcomes were checked against their contracts and verified, and with what result?*

Can serve as evidence for: EU AI Act Art. 13(3)(b), Art. 15(1), Art. 15(3); NIST AI RMF MEASURE; ISO/IEC 42001 Clause 9.1.

- contracts: 15
- contracts passed: 14
- verifications: 0
- verifications passed: 0

| Statement | Records |
|---|---|
| The outcome contract of "Propose substitutions" held at attempt 1 of run 00000003. | run 00000003 #40 |
| The outcome contract of "Propose substitutions" was violated (No substitute conflicts with the customer's dietary needs) at attempt 1 of run 00000078. | run 00000078 #41 |
| The outcome contract of "Propose substitutions" held at attempt 2 of run 00000078. | run 00000078 #49 |
| The outcome contract of "Pick in store" held at attempt ? of run 000000d2; the outcome was a person's. | run 000000d2 #10 |
| The outcome contract of "Pick in store" held at attempt ? of run 0000013b; the outcome was a person's. | run 0000013b #11 |
| The outcome contract of "Understand and answer" held at attempt 2 of run 000001c9. | run 000001c9 #26 |
| The outcome contract of "Investigate delivery claim" held at attempt ? of run 000001c9; the outcome was a person's. | run 000001c9 #40 |
| The outcome contract of "Approve claim settlement" held at attempt ? of run 000001c9; the outcome was a person's. | run 000001c9 #49 |
| The outcome contract of "Write delay update" held at attempt 1 of run 0000023f. | run 0000023f #39 |
| The outcome contract of "Assess return request" held at attempt 1 of run 000002f0. | run 000002f0 #18 |
| The outcome contract of "Understand and answer" held at attempt 1 of run 0000037e. | run 0000037e #16 |
| The outcome contract of "Assess return request" held at attempt 1 of run 000003ae. | run 000003ae #18 |
| The outcome contract of "Summarise fraud signals" held at attempt ? of run 000003e5; the outcome was a person's. | run 000003e5 #29 |
| The outcome contract of "Review order for fraud" held at attempt ? of run 000003e5; the outcome was a person's. | run 000003e5 #36 |
| The outcome contract of "Understand and answer" held at attempt 1 of run 00000421. | run 00000421 #16 |

## 5. Refusals

*What did the engine refuse to do before it happened, to whom, and under which rule or guardrail?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 15(4), Art. 15(5); NIST AI RMF GOVERN, MANAGE; ISO/IEC 42001 Annex A.6.

- refusals: 2
- tool calls: 0
- context writes: 0
- authorization: 1
- guardrails: 1
- by code: none
- authorization by reason: separation_of_duties 1

| Statement | Records |
|---|---|
| oskar (person) was refused the action complete_task at "Approve claim settlement" in run 000001c9: the separation of duties who-investigated-a-claim-does-not-approve-it. | run 000001c9 #47 |
| Guardrail "Instructions inside product reviews" (prompt_injection) found ignore_instructions (1 finding) in the result of get_product_reviews by "Propose substitutions" at attempt 1 in run 00000003, and blocked it. | run 00000003 #36 |

## 6. Failures

*Which attempts, tool calls, runs and journeys failed or stalled, and why?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 15(4), Art. 26(5); NIST AI RMF MANAGE; ISO/IEC 42001 Annex A.6.

- attempts failed: 2
- dead letters: 0
- tool failures: 1
- runs failed: 0
- journeys stalled: 1

| Statement | Records |
|---|---|
| Attempt 1 of "Propose substitutions" in run 00000078 failed (CONTRACT_VIOLATION): Outcome contract violated: No substitute conflicts with the customer's dietary needs: "dietary_conflicts == 0" does not hold | run 00000078 #42 |
| Attempt 1 of "Understand and answer" in run 000001c9 failed (GUARDRAIL_BLOCKED): Guardrail "No promise the policy does not make" (deny_list) found guaranteed_settlement at stage output | run 000001c9 #17 |
| A call to get_product_reviews at "Propose substitutions" in run 00000003 failed (GUARDRAIL_BLOCKED). | run 00000003 #37 |
| The journey "Order to Doorstep" of subject ORD-61006 stalled in stage aftercare. | journey 00000283 #46 |

## 7. Compensations

*Which completed work was undone after a failure, and did undoing it succeed?*

Can serve as evidence for: EU AI Act Art. 15(4); NIST AI RMF MANAGE.

- compensations: 2
- failed: 0

| Statement | Records |
|---|---|
| "Capture payment" in run 0000013b was undone by "Refund captured payment". | run 0000013b #31 |
| "Pick in store" in run 0000013b was undone by "Return items to stock". | run 0000013b #34 |

## 8. Service levels

*Where did work take longer than was promised?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 26(5); NIST AI RMF MEASURE, MANAGE.

- warnings: 4
- breaches: 5

| Statement | Records |
|---|---|
| "Pick in store" in run 0000013b breached its service level after 2.1 h (limit PT2H). | run 0000013b #9 |
| "Investigate delivery claim" in run 000001c9 passed its point of warning after 14.6 h (limit PT4H). | run 000001c9 #41 |
| Run 000001c9 passed its point of warning after 41.8 h (limit P1D). | run 000001c9 #69 |
| Run 0000023f passed its point of warning after 3.1 days (limit P2D). | run 0000023f #44 |
| Run 0000023f breached its service level after 5.3 days (limit P5D). | run 0000023f #62 |
| Run 000002b5 passed its point of warning after 2.1 days (limit P2D). | run 000002b5 #40 |
| Run 000003ae breached its service level after 14.6 days (limit P14D). | run 000003ae #37 |
| "Trace the return" in run 000003ae breached its service level after 6.0 days (limit P5D). | run 000003ae #38 |
| Run 000003e5 breached its service level after 6.3 h (limit PT6H). | run 000003e5 #49 |

## 9. Tool calls by target

*Which outside systems were called, how often, and with what result?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 26(5); NIST AI RMF MAP; ISO/IEC 42001 Annex A.10.

- targets: 45
- calls: 117
- completed: 116
- failed: 1
- refused: 0

| Statement | Records |
|---|---|
| http://localhost:4570/carrier/v1/return-labels: 1 call by create_return_label; 1 completed, 0 failed, 0 refused. | run 000003ae #24, #25 |
| http://localhost:4570/carrier/v1/shipments: 5 calls by book_shipment; 5 completed, 0 failed, 0 refused. | run 00000053 #17, #18; run 00000199 #17, #18; run 0000023f #17, #18; run 000002b5 #17, #18; run 0000035a #17, #18 |
| http://localhost:4570/carrier/v1/shipments/LBL-61006: 1 call by track_shipment; 1 completed, 0 failed, 0 refused. | run 00000421 #12, #13 |
| http://localhost:4570/carrier/v1/shipments/SHP-61004: 2 calls by track_shipment; 2 completed, 0 failed, 0 refused. | run 000001c9 #12, #13, #22, #23 |
| http://localhost:4570/carrier/v1/shipments/SHP-61005: 1 call by track_shipment; 1 completed, 0 failed, 0 refused. | run 0000023f #33, #34 |
| http://localhost:4570/catalogue/v1/products/TS-OAT-1L-TS/reviews: 1 call by get_product_reviews; 0 completed, 1 failed, 0 refused. | run 00000003 #35, #37 |
| http://localhost:4570/catalogue/v1/substitutes/TS-OAT-1L-NB: 1 call by search_catalogue; 1 completed, 0 failed, 0 refused. | run 00000003 #33, #34 |
| http://localhost:4570/catalogue/v1/substitutes/TS-YOG-LF-500: 2 calls by search_catalogue; 2 completed, 0 failed, 0 refused. | run 00000078 #37, #38, #45, #46 |
| http://localhost:4570/crm/v1/cases: 3 calls by open_case; 3 completed, 0 failed, 0 refused. | run 000001c9 #5, #6; run 0000037e #5, #6; run 00000421 #5, #6 |
| http://localhost:4570/crm/v1/cases/CASE-61004/closure: 1 call by close_case; 1 completed, 0 failed, 0 refused. | run 000001c9 #62, #63 |
| http://localhost:4570/crm/v1/cases/CASE-61004/replies: 1 call by send_reply; 1 completed, 0 failed, 0 refused. | run 000001c9 #30, #31 |
| http://localhost:4570/crm/v1/cases/CASE-61006/closure: 1 call by close_case; 1 completed, 0 failed, 0 refused. | run 00000421 #27, #28 |
| http://localhost:4570/crm/v1/cases/CASE-61006/replies: 1 call by send_reply; 1 completed, 0 failed, 0 refused. | run 00000421 #20, #21 |
| http://localhost:4570/crm/v1/cases/CASE-61007/closure: 1 call by close_case; 1 completed, 0 failed, 0 refused. | run 0000037e #32, #33 |
| http://localhost:4570/crm/v1/cases/CASE-61007/replies: 1 call by send_reply; 1 completed, 0 failed, 0 refused. | run 0000037e #20, #21 |
| http://localhost:4570/fraud/v1/screenings: 8 calls by screen_order; 8 completed, 0 failed, 0 refused. | run 00000003 #18, #19; run 00000078 #22, #23; run 0000010a #18, #19; run 00000168 #18, #19; run 0000020e #18, #19; run 00000284 #18, #19; run 00000329 #18, #19; run 000003e5 #18, #19 |
| http://localhost:4570/inventory/v1/allocations: 7 calls by allocate_stock; 7 completed, 0 failed, 0 refused. | run 00000003 #27, #28; run 00000078 #31, #32; run 0000010a #27, #28; run 00000168 #27, #28; run 0000020e #27, #28; run 00000284 #27, #28; run 00000329 #27, #28 |
| http://localhost:4570/inventory/v1/returns-to-stock: 1 call by return_to_stock; 1 completed, 0 failed, 0 refused. | run 0000013b #32, #33 |
| http://localhost:4570/loyalty/v1/vouchers: 2 calls by issue_voucher; 2 completed, 0 failed, 0 refused. | run 0000023f #50, #51; run 0000037e #27, #28 |
| http://localhost:4570/loyalty/v1/vouchers/LOY-10-60/eligibility: 1 call by check_voucher; 1 completed, 0 failed, 0 refused. | run 0000037e #12, #13 |
| http://localhost:4570/messaging/v1/messages: 20 calls by send_message; 20 completed, 0 failed, 0 refused. | run 00000003 #44, #45, #60, #61; run 00000053 #22, #23; run 00000078 #53, #54, #69, #70; run 000000d2 #19, #20; run 0000010a #34, #35; run 0000013b #20, #21; run 00000168 #34, #35; run 00000199 #22, #23; run 0000020e #34, #35; run 0000023f #22, #23, #35, #36, #52, #53; run 00000284 #34, #35; run 000002b5 #22, #23; run 000002f0 #26, #27; run 00000329 #34, #35; run 0000035a #22, #23; run 000003ae #26, #27 |
| http://localhost:4570/oms/v1/orders: 9 calls by register_order; 9 completed, 0 failed, 0 refused. | run 00000003 #5, #6; run 00000078 #5, #6; run 0000010a #5, #6; run 00000168 #5, #6; run 0000020e #5, #6; run 00000284 #5, #6; run 00000329 #5, #6; run 000003e5 #5, #6; run 00000453 #5, #6 |
| http://localhost:4570/oms/v1/orders/ORD-61001/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 00000003 #58, #59 |
| http://localhost:4570/oms/v1/orders/ORD-61001/lines: 1 call by update_order_lines; 1 completed, 0 failed, 0 refused. | run 00000003 #53, #54 |
| http://localhost:4570/oms/v1/orders/ORD-61002/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 00000078 #67, #68 |
| http://localhost:4570/oms/v1/orders/ORD-61002/lines: 1 call by update_order_lines; 1 completed, 0 failed, 0 refused. | run 00000078 #62, #63 |
| http://localhost:4570/oms/v1/orders/ORD-61003/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 0000010a #32, #33 |
| http://localhost:4570/oms/v1/orders/ORD-61004: 2 calls by get_order; 2 completed, 0 failed, 0 refused. | run 000001c9 #10, #11, #20, #21 |
| http://localhost:4570/oms/v1/orders/ORD-61004/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 00000168 #32, #33 |
| http://localhost:4570/oms/v1/orders/ORD-61004/reshipments: 1 call by reship_order; 1 completed, 0 failed, 0 refused. | run 000001c9 #53, #54 |
| http://localhost:4570/oms/v1/orders/ORD-61005: 1 call by get_order; 1 completed, 0 failed, 0 refused. | run 000002f0 #12, #13 |
| http://localhost:4570/oms/v1/orders/ORD-61005/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 0000020e #32, #33 |
| http://localhost:4570/oms/v1/orders/ORD-61006: 2 calls by get_order; 2 completed, 0 failed, 0 refused. | run 000003ae #12, #13; run 00000421 #10, #11 |
| http://localhost:4570/oms/v1/orders/ORD-61006/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 00000284 #32, #33 |
| http://localhost:4570/oms/v1/orders/ORD-61007: 1 call by get_order; 1 completed, 0 failed, 0 refused. | run 0000037e #10, #11 |
| http://localhost:4570/oms/v1/orders/ORD-61007/confirmation: 1 call by confirm_order; 1 completed, 0 failed, 0 refused. | run 00000329 #32, #33 |
| http://localhost:4570/oms/v1/orders/ORD-61008/cancellation: 1 call by cancel_order; 1 completed, 0 failed, 0 refused. | run 000003e5 #42, #43 |
| http://localhost:4570/oms/v1/orders/ORD-61009/cancellation: 1 call by cancel_order; 1 completed, 0 failed, 0 refused. | run 00000453 #22, #23 |
| http://localhost:4570/oms/v1/returns: 2 calls by open_return; 2 completed, 0 failed, 0 refused. | run 000002f0 #5, #6; run 000003ae #5, #6 |
| http://localhost:4570/payments/rpc#payments.authorise: 9 calls by authorise_payment; 9 completed, 0 failed, 0 refused. | run 00000003 #13, #14; run 00000078 #13, #14; run 0000010a #13, #14; run 00000168 #13, #14; run 0000020e #13, #14; run 00000284 #13, #14; run 00000329 #13, #14; run 000003e5 #13, #14; run 00000453 #13, #14 |
| http://localhost:4570/payments/rpc#payments.capture: 7 calls by capture_payment; 7 completed, 0 failed, 0 refused. | run 00000053 #12, #13; run 000000d2 #14, #15; run 0000013b #15, #16; run 00000199 #12, #13; run 0000023f #12, #13; run 000002b5 #12, #13; run 0000035a #12, #13 |
| http://localhost:4570/payments/rpc#payments.refund: 2 calls by refund_payment; 2 completed, 0 failed, 0 refused. | run 0000013b #29, #30; run 000002f0 #24, #25 |
| http://localhost:4570/payments/rpc#payments.void: 1 call by void_authorisation; 1 completed, 0 failed, 0 refused. | run 000003e5 #40, #41 |
| http://localhost:4570/vision/v1/damage-assessments: 2 calls by analyse_photos; 2 completed, 0 failed, 0 refused. | run 000002f0 #14, #15; run 000003ae #14, #15 |
| http://localhost:4570/wms/rpc#wms.pick: 5 calls by create_pick_task; 5 completed, 0 failed, 0 refused. | run 00000053 #7, #8; run 00000199 #7, #8; run 0000023f #7, #8; run 000002b5 #7, #8; run 0000035a #7, #8 |

## 10. Data handled

*How were inputs, outputs, tool arguments and results journalled, and which shared contexts were read and written?*

Can serve as evidence for: EU AI Act Art. 12(1), Art. 26(6); NIST AI RMF GOVERN; ISO/IEC 42001 Annex A.7.

- runs by mode: full 21, hash 0, none 0, mixed 0
- payloads: full 468, hash 0, none 0

| Statement | Records |
|---|---|
| Run 00000003 journalled its 36 payload(s) in full. | run 00000003 #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #32, #33, #34, #35, #41, #43, #44, #45, #46, #52, #53, #54, #55, #57, #58, #59, #60, #61, #62 |
| Run 00000053 journalled its 19 payload(s) in full. | run 00000053 #1, #6, #7, #8, #9, #11, #12, #13, #14, #16, #17, #18, #19, #21, #22, #23, #24, #34, #35 |
| Run 00000078 journalled its 38 payload(s) in full. | run 00000078 #1, #4, #5, #6, #8, #12, #13, #14, #15, #21, #22, #23, #24, #30, #31, #32, #33, #36, #37, #38, #44, #45, #46, #50, #52, #53, #54, #55, #61, #62, #63, #64, #66, #67, #68, #69, #70, #71 |
| Run 000000d2 journalled its 13 payload(s) in full. | run 000000d2 #1, #6, #11, #13, #14, #15, #16, #18, #19, #20, #21, #29, #30 |
| Run 0000010a journalled its 23 payload(s) in full. | run 0000010a #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #31, #32, #33, #34, #35, #36 |
| Run 0000013b journalled its 15 payload(s) in full. | run 0000013b #1, #6, #12, #14, #15, #16, #17, #19, #20, #21, #22, #29, #30, #32, #33 |
| Run 00000168 journalled its 23 payload(s) in full. | run 00000168 #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #31, #32, #33, #34, #35, #36 |
| Run 00000199 journalled its 19 payload(s) in full. | run 00000199 #1, #6, #7, #8, #9, #11, #12, #13, #14, #16, #17, #18, #19, #21, #22, #23, #24, #34, #35 |
| Run 000001c9 journalled its 32 payload(s) in full. | run 000001c9 #1, #4, #5, #6, #7, #9, #10, #11, #12, #13, #19, #20, #21, #22, #23, #27, #29, #30, #31, #32, #36, #42, #44, #50, #52, #53, #54, #55, #61, #62, #63, #64 |
| Run 0000020e journalled its 23 payload(s) in full. | run 0000020e #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #31, #32, #33, #34, #35, #36 |
| Run 0000023f journalled its 31 payload(s) in full. | run 0000023f #1, #6, #7, #8, #9, #11, #12, #13, #14, #16, #17, #18, #19, #21, #22, #23, #24, #32, #33, #34, #35, #36, #40, #49, #50, #51, #52, #53, #54, #56, #57 |
| Run 00000284 journalled its 23 payload(s) in full. | run 00000284 #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #31, #32, #33, #34, #35, #36 |
| Run 000002b5 journalled its 19 payload(s) in full. | run 000002b5 #1, #6, #7, #8, #9, #11, #12, #13, #14, #16, #17, #18, #19, #21, #22, #23, #24, #34, #35 |
| Run 000002f0 journalled its 17 payload(s) in full. | run 000002f0 #1, #4, #5, #6, #7, #11, #12, #13, #14, #15, #19, #23, #24, #25, #26, #27, #28 |
| Run 00000329 journalled its 23 payload(s) in full. | run 00000329 #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #26, #27, #28, #29, #31, #32, #33, #34, #35, #36 |
| Run 0000035a journalled its 19 payload(s) in full. | run 0000035a #1, #6, #7, #8, #9, #11, #12, #13, #14, #16, #17, #18, #19, #21, #22, #23, #24, #34, #35 |
| Run 0000037e journalled its 23 payload(s) in full. | run 0000037e #1, #4, #5, #6, #7, #9, #10, #11, #12, #13, #17, #19, #20, #21, #22, #26, #27, #28, #29, #31, #32, #33, #34 |
| Run 000003ae journalled its 18 payload(s) in full. | run 000003ae #1, #4, #5, #6, #7, #11, #12, #13, #14, #15, #19, #23, #24, #25, #26, #27, #28, #34 |
| Run 000003e5 journalled its 22 payload(s) in full. | run 000003e5 #1, #4, #5, #6, #8, #12, #13, #14, #15, #17, #18, #19, #20, #30, #32, #37, #39, #40, #41, #42, #43, #44 |
| Run 00000421 journalled its 19 payload(s) in full. | run 00000421 #1, #4, #5, #6, #7, #9, #10, #11, #12, #13, #17, #19, #20, #21, #22, #26, #27, #28, #29 |
| Run 00000453 journalled its 13 payload(s) in full. | run 00000453 #1, #4, #5, #6, #8, #12, #13, #14, #15, #21, #22, #23, #24 |
| The context "customer_profile" was given to activities 2 time(s), written 9 time(s) and refused 0 write(s); the journal holds hashes of its values, not the values. | run 00000003 #7, #31; run 00000078 #7, #35; run 0000010a #7; run 00000168 #7; run 0000020e #7; run 00000284 #7; run 00000329 #7; run 000003e5 #7; run 00000453 #7 |

## 11. The records themselves

*Which records does this report rest on, over what span, and are they complete?*

Can serve as evidence for: EU AI Act Art. 12(1), Art. 13(3)(f), Art. 26(6); NIST AI RMF GOVERN; ISO/IEC 42001 Annex A.6.

- runs: 21
- child runs: 0
- events: 935
- journey instances: 9
- journey events: 323
- oldest record: 2026-10-05T19:10:00.000Z
- newest record: 2026-11-25T09:00:00.000Z
- held for ms: 4801800000
- runs with gaps: 0

| Statement | Records |
|---|---|
| The report rests on 935 journal record(s) of 21 run(s) and 323 record(s) of 9 journey(s), from 2026-10-05T19:10:00.000Z to 2026-11-25T09:00:00.000Z. | run 00000003 #1, #2, #3, #4; journey 00000002 #1, #2, #3, #4, #5; journey 00000283 #46, #47 |

## 12. Guardrails

*What did the guardrails find in what reached and left the agents and tools, at which stage, and what did they do about it?*

Can serve as evidence for: EU AI Act Art. 12(2), Art. 14(4), Art. 15(4), Art. 15(5); NIST AI RMF MEASURE, MANAGE; ISO/IEC 42001 Annex A.6, Annex A.7.

- triggered: 3
- guardrails: 3
- failed closed: 0
- by action: block 1, redact 0, retry_with_feedback 1, escalate 1, warn 0
- by stage: input 1, output 1, tool_call 0, tool_result 1
- by check: deny_list 1, prompt_injection 2
- by category: guaranteed_settlement 1, ignore_instructions 2

| Statement | Records |
|---|---|
| Guardrail "Instructions inside product reviews" (prompt_injection) found ignore_instructions (1 finding) in the result of get_product_reviews by "Propose substitutions" at attempt 1 in run 00000003, and blocked it. | run 00000003 #36 |
| Guardrail "No promise the policy does not make" (deny_list) found guaranteed_settlement (1 finding) in the output of "Understand and answer" at attempt 1 in run 000001c9, and had the agent try again with feedback. | run 000001c9 #16 |
| Guardrail "Instructions hidden in customer data" (prompt_injection) found ignore_instructions (1 finding) in the input of "Summarise fraud signals" in run 000003e5, and handed the activity to a person. | run 000003e5 #24 |

## The frameworks named

**Regulation (EU) 2024/1689 (AI Act)**

- Art. 12(1): Record-keeping: automatic recording of events over the lifetime of the system
- Art. 12(2): Logging that enables identifying situations of risk, post-market monitoring and monitoring of operation
- Art. 12(3)(d): For the systems of Annex III point 1(a): logging that identifies the natural persons involved in verifying the results
- Art. 13(3)(b): Information to deployers on characteristics, capabilities and limitations of performance, including accuracy
- Art. 13(3)(d): Information to deployers on the human oversight measures
- Art. 13(3)(f): Information to deployers on how to collect, store and interpret the logs
- Art. 14(4): Human oversight: monitoring, interpreting, disregarding, overriding or reversing outputs, and interrupting the system
- Art. 14(5): For the systems of Annex III point 1(a): no action on a result unless separately verified and confirmed by at least two natural persons
- Art. 15(1): An appropriate level of accuracy and robustness
- Art. 15(3): Levels of accuracy and the relevant metrics
- Art. 15(4): Resilience to errors, faults and inconsistencies; fail-safe plans
- Art. 15(5): Cybersecurity: resilience against attempts by unauthorised third parties to alter use, outputs or performance, inputs designed to manipulate the model included
- Art. 26(2): Deployers assign human oversight to persons with the competence and authority
- Art. 26(5): Deployers monitor the operation of the system
- Art. 26(6): Deployers keep the automatically generated logs under their control for an appropriate period of at least six months, unless other law provides otherwise

**NIST AI Risk Management Framework 1.0 (NIST AI 100-1)**

- GOVERN: Policies, accountability and human oversight
- MAP: Context, and dependencies on third parties
- MEASURE: Measuring and monitoring trustworthiness, in production included
- MANAGE: Responding to and recovering from errors and incidents

**ISO/IEC 42001:2023 (AI management system)**

- Clause 9.1: Monitoring, measurement, analysis and evaluation
- Annex A.3: Internal organization: roles and responsibilities for AI
- Annex A.6: AI system life cycle, event logs included
- Annex A.7: Data for AI systems
- Annex A.9: Use of AI systems
- Annex A.10: Third-party and customer relationships

The mapping from parts to provisions says which obligations a record is relevant to. It does not say that an obligation is met.
