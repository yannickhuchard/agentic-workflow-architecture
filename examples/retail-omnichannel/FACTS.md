# EU facts this example uses

**This is not legal advice.** The example is fictional: Tessaly, its stores, its fulfilment centre, Larkline Parcels, the products and the customers do not exist. The rules below are what the workflows apply, with where each comes from. Before a retailer relies on any of them, a lawyer confirms them for the countries it sells in: the directives below are transposed into each member state's law, which may give the consumer more.

The articles were written from the published texts of the acts, as the author knew them; they were not opened online again for this example. The marks mean:

- **Text of the act**: the article named states it.
- **Example**: a business choice of the fictional retailer, not a legal requirement. A retailer sets its own.
- **To be confirmed by a lawyer**: the rule depends on national law, on facts of the case, or on a reading the text leaves open.

The figures the workflows apply live in their decision tables (Fraud decision, Fulfilment route, Late delivery gesture, Return route, Refund approval, Case route), written by `build-definitions.py`, so that a change of policy or of law is a new rule of a table, not a change of code.

## Buying at a distance: Consumer Rights Directive 2011/83/EU

| Fact | Used where | Mark | Source |
|---|---|---|---|
| A consumer who buys at a distance may withdraw within **14 days** without giving a reason; for goods, the period starts on the day the consumer, or a third party they name other than the carrier, **acquires physical possession** of the goods | Return route (`within_withdrawal_period`); Assess return request (clause 2.1); the event `return_window.closed`, 14 days after delivery or collection | Text of the act | Directive 2011/83/EU, art. 9(1) and 9(2)(b) |
| The trader reimburses all payments received, **including the standard delivery costs**, without undue delay and **within 14 days** of being informed of the decision to withdraw | Issue refund; Kwame's scenario: requested on 24 October, the refund is due by 7 November | Text of the act | Art. 13(1) |
| The trader **may withhold the reimbursement** until it has received the goods back **or** the consumer has supplied evidence of having sent them back, **whichever is earliest** | Kwame's scenario: he has the parcel point's receipt from 25 October, so the returns centre's missing check-in does not delay what he is owed. The example's workflow waits for `return.received` only, which is why his refund stalls: see the README | Text of the act | Art. 13(3) |
| The consumer bears the **direct cost of returning** the goods unless the trader agreed to bear it or did not inform them | Issue return label: Tessaly's labels are prepaid, a choice | Text of the act; the prepaid label is an Example | Art. 14(1) |
| The consumer is liable for any **diminished value** resulting from handling the goods beyond what is necessary to establish their nature, characteristics and functioning | Inspect returned item (`used_or_damaged_by_customer`); Refund approval sends such a refund to a care lead | Text of the act | Art. 14(2) |
| Unless agreed otherwise, the trader delivers **without undue delay and at the latest 30 days** after the contract; if it does not, the consumer may set an additional period and then terminate | Not modelled as a rule: the example's waits (3 days, then 10 more, then a lost parcel claim) are far shorter | Text of the act | Art. 18(1) and 18(2) |
| The **risk of loss of or damage to the goods passes to the consumer** only when they, or a third party they name other than the carrier, acquire physical possession | Tomasz's scenario (a parcel marked delivered that never arrived) and Fatima's (a lamp broken in transit): the loss is the retailer's, not the customer's | Text of the act | Art. 20 |

## Goods that are not as they should be: Sale of Goods Directive (EU) 2019/771

| Fact | Used where | Mark | Source |
|---|---|---|---|
| The seller is liable for a **lack of conformity** that exists when the goods are delivered; the consumer is entitled to bring the goods into conformity (repair or replacement), or to a price reduction or termination | Return route: `damaged_in_transit`, `faulty`, `wrong_item`, `not_as_described` go to return and inspection; damaged in transit or the wrong item, up to 150 EUR with clear photos, is refunded without a return | Text of the act | Directive (EU) 2019/771, arts. 10 and 13 |
| The liability lasts at least **two years** from delivery; a lack of conformity that appears within **one year** is presumed to have existed at delivery (member states may extend this to two) | Not a rule of the example, whose aftercare ends with the 14 days to withdraw | Text of the act; the national periods are To be confirmed by a lawyer | Arts. 10(1) and 11(1) |
| Refunding a damaged item **without asking for it back** is not required by law | Return route, rule 1: up to 150 EUR, damaged in transit or the wrong item, with photos the assessment finds clear | Example | A choice that saves a return trip; the threshold is the retailer's |

## Paying online: PSD2 and strong customer authentication

| Fact | Used where | Mark | Source |
|---|---|---|---|
| A payment service provider applies **strong customer authentication** when the payer initiates an electronic payment transaction, such as an online card payment | Authorise payment (`challenge_required`), the wait Customer authenticated; Jonas's and Mei's scenarios | Text of the act | Directive (EU) 2015/2366 (PSD2), art. 97(1)(b) |
| Exemptions exist, among them **low-value** remote payments and payments the provider's **transaction risk analysis** finds low-risk; the issuer, not the merchant, decides whether to apply one | Why most orders of the example are `authorised` at once | Text of the act | Commission Delegated Regulation (EU) 2018/389, arts. 16 and 18 |
| The order is released if the payment is **not confirmed within 30 minutes**, and the basket is kept in the app | The wait's timeout and Release the basket | Example | The retailer's choice; acquirers and issuers set their own limits on how long a challenge stays open |

## Reviews: the Omnibus Directive (EU) 2019/2161

| Fact | Used where | Mark | Source |
|---|---|---|---|
| A trader that gives access to consumer reviews states **whether and how it ensures** they come from consumers who used or bought the product; submitting or commissioning **fake reviews** is a prohibited practice | Propose substitutions reads the reviews of a candidate product; they are third-party text, so the activity's guardrail blocks one that carries instructions aimed at an AI (Amara's scenario) | Text of the act | Directive 2005/29/EC as amended by Directive (EU) 2019/2161: art. 7(6) and Annex I, points 23b and 23c |

## AI: the AI Act (EU) 2024/1689 and the GDPR

| Fact | Used where | Mark | Source |
|---|---|---|---|
| AI systems that evaluate the creditworthiness of natural persons are **high-risk**, **with the exception of AI systems used for the purpose of detecting financial fraud** | Summarise fraud signals: it explains the fraud screening's signals to an analyst, who decides. It is not a high-risk use under this point | Text of the act; whether a given fraud model is ever used for more than fraud is To be confirmed by a lawyer | Regulation (EU) 2024/1689, Annex III, point 5(b) |
| Providers ensure that AI systems **intended to interact directly with natural persons** inform them that they are interacting with an AI system, unless obvious; this applies from **2 August 2026** | Understand and answer writes the replies of customer service; Write delay update writes an e-mail. The scripted answers of the scenarios do not show the notice: a deployment adds it to the reply and message templates (`send_reply`, `send_message`) | Text of the act; how the notice is given is To be confirmed by a lawyer | Art. 50(1); art. 113 for the date |
| A person has the right **not to be subject to a decision based solely on automated processing** that produces legal effects or similarly significantly affects them, unless an exception applies | Fraud decision, rule 1: a score of 0.9 or more cancels the order without a person. Scores from 0.6 go to an analyst | To be confirmed by a lawyer: whether cancelling an unpaid order is such a decision, and which exception applies, depends on the case | Regulation (EU) 2016/679, art. 22 |

## The thresholds and the amounts of the example

Every one of these is an **Example**:

- Fraud decision: cancel from a score of 0.9; review from 0.6; review from 0.3 for an account less than a day old with an order above 1,000 EUR; review above 300 EUR when the delivery address is not the card's.
- Fulfilment: click-and-collect from the store the customer chose, ready within two hours (target 90 minutes); home delivery from the Eastgate fulfilment centre, free from 50 EUR, otherwise 4.90 EUR.
- Late delivery gesture: 15 EUR from 5 days late; 10 EUR from 2 days for a gold member; 5 EUR from 2 days otherwise.
- Substitutions: never more expensive than the product ordered, never against a dietary need; the customer has two hours to answer, after which the short line is removed and not charged.
- Collection: an order not collected in 7 days goes back on sale and is refunded in full.
- Returns: a refund above 250 EUR, or of an item the inspection finds used or damaged by the customer, is approved by a customer care lead; a delivery claim above 150 EUR too, and never by the adviser who investigated it.
- Customer service: a gold member whose voucher did not apply is given a goodwill voucher of 10 EUR.
- The loyalty voucher `LOY-10-60`: 10 EUR off from 60 EUR of goods, gift cards excluded.
