---
translation_of: docs/compliance/eu-ai-act.md
source_sha256: ba8b061e6c2936a59f6be91ff10b70b5568575d663c0dd6666067511a857efc3
---
# AWA-Nowäiser fir d'KI-Verordnung benotzen

Dëse Guide weist, wéi eng Organisatioun, déi Prozesser mat KI-Ënnerstëtzung op AWA leeft, d'Opzeechnung vun dëse Prozesser als Nowäis fir hir Flichten ënnert der KI-Verordnung (EU) 2024/1689 benotzt. En ordent déi selwecht Nowäiser och dem NIST AI Risk Management Framework 1.0 an der ISO/IEC 42001:2023 zou.

AWA liwwert Nowäiser. D'Organisatioun entscheet mat hire Beroder fir Recht a Konformitéit, ob hire System an de Gëltungsberäich fält, zu wéi enger Risikoklass e gehéiert, an ob d'Nowäiser all Flicht erfëllen. Den Nowäisbericht seet dat op senger éischter Zeil, an den Abschnitt 32 vun der Spezifikatioun definéiert en.

## Fir wien dëse Guide ass

- **Bedreiwer** vun Héichrisiko-KI-Systemer, déi de Fonctionnement vum System iwwerwaachen, d'mënschlech Opsiicht zouweisen an d'Logs vum System halen (Artikel 26).
- **Ubidder** vu KI-Systemer, déi als AWA-Workflows gebaut sinn, déi d'Opzeechnung, d'mënschlech Opsiicht, d'Genauegkeet an d'Robustheet an de System anbauen (Artikelen 12 bis 15) an en iwwerwaachen, nodeems en a Verkéier bruecht gouf (Artikel 72).
- **Auditeuren a Konformitéitsverantwortlecher**, déi den Nowäisbericht liesen an all Aussoe bis op d'Opzeechnungen zréckverfollegen, op deenen se baséiert.

D'Datumer, vun deenen u all Flicht gëllt, ginn duerch den Artikel 113 vun der Verordnung an duerch all spéider Ännerung festgeluecht. Kontrolléiert d'Datumer, déi fir Äre System a Kraaft sinn.

## Wéi AWA Nowäiser liwwert

AWA liwwert Nowäiser an dräi Schrëtt.

1. **De Workflow deklaréiert d'Moossnamen.** E Workflow-Dokument a seng Deployment-Fichier soen, wien all Schrëtt ausféiert, wat all Schrëtt erreeche muss, wéi eng Kontrollen op all Resultat gëllen, wou eng Persoun entscheet, wéi eng Leitplanken Inputen an Outpute préiwen a wien wat dierf.
2. **De Motor zeechent op, wat geschitt ass.** All Duerchlaf schreift e Journal, an deen nëmmen ugehaange gëtt (Abschnitt 9 vun der Spezifikatioun): all Aktivitéit, all Kontroll an hiert Resultat, all Modell an d'Decisioun, déi e geholl huet, all Decisioun vun enger Persoun a wien se geholl huet, all Refus, all Leitplank, déi agegraff huet, an all Tool-Opruff.
3. **Den Nowäisbericht seet, wat d'Opzeechnung weist.** `awa evidence` berechent e Bericht aus de Journaler (Abschnitt 32 vun der Spezifikatioun). All Aussoe zitéiert d'Journalentréeën, op deenen se baséiert, an all Deel vum Bericht nennt d'Bestëmmungen, fir déi en déngen kann.

Well de Bericht aus dem Journal berechent gëtt, kréien zwou Persounen, déi en op deene selwechten Opzeechnunge lafe loossen, dee selwechte Bericht. Béid SDKen erstellen aus deene selwechte Journaler identesch Berichter.

## D'Flichten an d'Nowäiser, déi hinne déngen

D'Tabell lëscht d'Bestëmmungen op, deenen d'Opzeechnung vun AWA déngt, wat AWA fir all eenzel opzeechent, an deen Deel vum Nowäisbericht, deen et seet. D'Zouuerdnung ass informativ, wéi den Abschnitt 32.4 vun der Spezifikatioun et erkläert.

| Bestëmmung | Wat se verlaangt | Wat AWA opzeechent a mécht | Deel vum Bericht |
|---|---|---|---|
| **Art. 12(1)** Opzeechnungspflicht | Automatesch Opzeechnung vun Evenementer iwwer d'ganz Liewensdauer vum System | De Journal vun all Duerchlaf, mat all Evenement vun 1 un nummeréiert an ouni Lécken; Opzeechnunge vu Parcoursen fir Prozesser, déi sech iwwer e puer Duerchleef erstrecken | `operation`, `data`, `retention` |
| **Art. 12(2)** Protokolléierung fir Risiken, d'Beobachtung nom Inverkéierbréngen an de Betrib | Logs, déi Risikosituatiounen erkennen, d'Beobachtung nom Inverkéierbréngen ënnerstëtzen an d'Iwwerwaachung duerch de Bedreiwer ënnerstëtzen | Refusen, Feeler, nei Versich, Dead Letters, Aktioune vu Leitplanken, Warnungen a Verstéiss bei de Service-Levelen, Tool-Opruffer no Zil | `refusals`, `failures`, `service_levels`, `tools`, `guardrails` |
| **Art. 12(3)(d)** Identifikatioun vun de Persounen, déi d'Resultater verifizéieren (Systemer aus dem Annex III Punkt 1(a)) | D'Identitéit vun all Persoun, déi bei der Verifikatioun vun de Resultater bedeelegt ass | De Principal vun all Persoun, déi eng Aufgab ofschléisst oder approuvéiert, mat all Approbatioun vun enger Regel vum Véier-Aen-Prinzip | `oversight` |
| **Art. 13(3)(b)** Charakteristiken a Leeschtung | Informatiounen iwwer d'Genauegkeet an d'Leeschtung vum System | All benotzte Modell, pro Aktivitéit, mat den Decisiounen, déi e geholl huet; all Kontraktkontroll an all Resultat vun enger Verifikatioun | `models`, `outcomes` |
| **Art. 13(3)(d)** Moossname fir d'mënschlech Opsiicht | Eng Beschreiwung vun de Moossname fir d'Opsiicht | Eskalatiounen un eng Persoun, mënschlech Decisiounen, Annulatiounen, Reegele vun der Funktiounstrennung an dem Véier-Aen-Prinzip, Eskalatioune vu Leitplanken | `oversight` |
| **Art. 13(3)(f)** Mechanismen fir d'Logs | Wéi d'Logs gesammelt, gespäichert an interpretéiert ginn | Déi gehalen Opzeechnungen, hir Zäitspan, hire Payload-Modus an d'Journaler selwer | `retention`, `data` |
| **Art. 14(4)** Effektiv mënschlech Opsiicht | Persounen, déi den Output interpretéieren, dergéint entscheeden, en iwwerschreiwen oder réckgängeg maachen an de System ënnerbrieche kënnen | Resultatskontrakter, déi un eng Persoun eskaléieren, mënschlech Aufgaben, Leitplanken, déi eskaléieren, d'Annulatioun vun engem Duerchlaf; all mënschlech Decisioun mat hirem Principal a mam Output, dee se ersat huet | `oversight`, `guardrails` |
| **Art. 14(5)** Verifikatioun duerch zwou Persounen (Systemer aus dem Annex III Punkt 1(a)) | Separat Verifikatioun duerch mindestens zwou natierlech Persounen | Reegele vum Véier-Aen-Prinzip, déi ënnerschiddlech Approbateure zielen, a Funktiounstrennung, déi verhënnert, datt deen, deen d'Ufro gestallt huet, se approuvéiert | `oversight` |
| **Art. 15(1)** an **15(3)** Genauegkeet | Eng ugemoosse Genauegkeet, mat deklaréierte Metriken | Resultatskontrakter a Verifikatioun op all Resultat, mat all Bestoen an all Verstouss; Kennzuele wéi „op Anhieb richteg“; Evaluatiounsdatesätz a Scoren (Abschnitt 33) | `outcomes` |
| **Art. 15(4)** Robustheet | Widderstandsfäegkeet géint Feeler a Stéierungen, mat Redundanz a Fail-safe-Pläng | Nei Versich mat Backoff, Dead Letters, Modell-Fallback iwwer Ubidder ewech, Kompensatioun vun ofgeschlossene Schrëtt, Leitplanken, déi blockéieren | `failures`, `compensations`, `refusals`, `guardrails` |
| **Art. 15(5)** Cybersécherheet | Widderstandsfäegkeet géint Versich, d'Benotzung oder d'Outpute vum System z'änneren | Markéierer fir Prompt-Injektiounen an Inputen an an Tool-Resultater, Autorisatiounsentscheedungen iwwer all Aktioun, Deployment-Berechtegungen op Tools an Agenten | `refusals`, `guardrails` |
| **Art. 26(2)** Opsiicht duerch kompetent Persounen | Opsiicht, déi Persoune mat der néideger Kompetenz, Formatioun an Autoritéit zougewise gëtt | Principale mat Rollen an Attributer, an eng Richtlinn, déi nëmmen dës Rollen entscheeden léisst | `oversight` |
| **Art. 26(5)** Iwwerwaachung vum Betrib | Iwwerwaachung op Basis vun der Gebrauchsuweisung | Kennzuelen (Abschnitt 21), OpenTelemetry-Traces (Abschnitt 26), Service-Levelen (Abschnitt 23), den Nowäisbericht selwer | `operation`, `failures`, `service_levels`, `tools` |
| **Art. 26(6)** Logs halen | Logs, déi mindestens sechs Méint gehale ginn, ausser anert Recht gesäit eppes anescht vir | Journaler an engem Runtime-Verzeechnes oder an engem gedeelte PostgreSQL-Späicher; de Bericht seet, wéi eng Opzeechnunge gehale ginn an iwwer wéi eng Zäitspan | `retention`, `data` |

Aner Bestëmmunge stäipe sech op déi selwecht Opzeechnung:

- **Artikel 9 (Risikomanagement)** an **Artikel 72 (Beobachtung nom Inverkéierbréngen)** benotzen Evaluatiounsdatesätz, déi aus opgezeechente Duerchleef gebaut sinn, Schiet-Duerchleef vun engem Kandidat niewent der Produktioun, a kontrafaktescht Nospille vun opgezeechente Duerchleef mat engem geännerte Modell oder enger geännerter Regel (Abschnitter 20 an 33).
- **Artikel 11 (technesch Dokumentatioun)** benotzt d'Workflow-Dokument selwer, dat d'Logik vum Prozess festhält, an d'Rezept (Abschnitt 14), dat erkläert, wéi de Prozess gebaut ass.
- **Artikel 73 (schwéier Virfäll)** an d'Flicht vum Bedreiwer, den Ubidder z'informéieren (Artikel 26(5)), benotzen de Journal vun all Duerchlaf, deen d'Sequenz vun den Evenementer weist, déi zu engem Virfall gefouert hunn, an d'Deeler `failures` a `refusals` vum Bericht.

## En Asaz fir Nowäiser ariichten

En Asaz liwwert notzbar Nowäiser, wann en d'Moossnamen deklaréiert, déi d'Flichte verlaangen. Dat duerchgeschafft Beispill an [`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) benotzt all eenzel vun deene folgenden.

**1. D'Leit an d'Agente benennen.** `authorization.principals` vum Asaz gëtt all Agent an all Applikatioun eng Identitéit, an déi authentifizéiert Ufro gëtt d'Identitéit vun all Persoun. All Decisioun an der Opzeechnung nennt dann, wien se geholl huet.

```json
{ "id": "agent:assessor", "kind": "ai_agent", "name": "Damage assessment agent", "acts_for": { "roles": ["Damage assessor"] } }
```

**2. Soen, wien entscheeden dierf.** D'Richtlinn erlaabt all Roll d'Aktiounen, déi se brauch. D'Funktiounstrennung verhënnert, datt déi Persoun, déi eng Schuedmeldung opgemaach huet, se approuvéiert, an eng Regel vum Véier-Aen-Prinzip verlaangt zwee ënnerschiddlech Approbateuren.

```json
"separation_of_duties": [{ "id": "opener-does-not-approve", "activities": ["Adjuster review"], "includes_starter": true }],
"four_eyes": [{ "id": "two-adjusters-approve", "activities": ["Adjuster review"], "approvals": 2 }]
```

Setzt `record_allows` op `true`, fir all erlaabt Decisioun esou wéi all Refus opzezeechnen.

**3. Leitplanke derbäisetzen.** Eng Leitplank um Kontrollpunkt `input` mat der Kontroll `prompt_injection` an der Aktioun `escalate` gëtt e manipuléierten Input enger Persoun, éier iergendeen Agent e gesäit. Eng Leitplank um Kontrollpunkt `output` mat der Kontroll `personal_data` an der Aktioun `redact` hëlt perséinlech Donnéeën aus deem eraus, wat Agente schreiwen. De Journal hält fest, wou eng Leitplank agegraff huet a wéi eng Zort Saach se fonnt huet, an hält de fonnten Text aus der Opzeechnung eraus.

**4. All KI-Aktivitéit e Resultatskontrakt ginn.** En Output-Schema, Postkonditiounen an eng Eskalatioun un eng Persoun maachen all KI-Resultat kontrolléierbar, an all Kontroll erschéngt am Deel `outcomes`.

**5. D'Journaler halen.** Start de Server mat `AWA_DATA_DIR` fir e Runtime-Verzeechnes oder mat `AWA_RUNTIME_STORE` fir e gedeelte PostgreSQL-Späicher, an haalt d'Journaler esou laang, wéi Är Flichten et verlaangen. `awa run --journal <file>` schreift de Journal vun engem eenzegen Duerchlaf.

**6. De Betrib iwwerwaachen.** `awa measures` an `GET /api/v1/measures?format=openmetrics` ginn d'Kennzuele vu Parcoursen a Workflows, an d'Variabelen `OTEL_EXPORTER_OTLP_*` schécken all Duerchlaf un en OpenTelemetry-Collector.

## De Bericht erstellen

De Bericht gëtt aus engem Runtime-Verzeechnes oder aus Journal-Fichiere berechent.

```bash
awa evidence .awa --from 2026-09-01 --to 2026-10-01 --format html -o evidence.html
```

```bash
awa evidence examples/claims-settlement/evidence/journals --as-of 2026-11-26T09:00:00.000Z --format md -o evidence-report.md
```

| Optioun | Wierkung |
|---|---|
| `--from`, `--to` | Behält d'Duerchleef an d'Parcoursen, déi an der Period ugefaangen hunn. En Ënnerduerchlaf gëtt mat sengem iewechsten Duerchlaf behalen. |
| `--workflow` | Behält d'Duerchleef vun de genannte Workflows, mat hiren Ënnerduerchleef. |
| `--format json\|md\|html` | JSON an der Form vun `spec/json-schema/evidence-report.schema.json`, Markdown oder eng HTML-Säit. |
| `--as-of` | Leet de Moment fest, op deen de Bericht bezunn ass, sou datt déi selwecht Opzeechnungen ëmmer dee selwechte Bericht ginn. |

E Server, dee mat `awa serve` gestart gouf, bitt dee selwechte Bericht ënner `GET /api/v1/evidence` un. `awa evidence` vum Python-SDK erstellt aus deene selwechte Journaler dee selwechte Bericht.

## Dat duerchgeschafft Beispill

[`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) leet dräi Autosschied duerch de Workflow fir d'Schuedregulatioun, ënnert engem Asaz mat Principalen, enger Richtlinn, enger Funktiounstrennung, enger Regel vum Véier-Aen-Prinzip an zwou Leitplanken. Duerno erstellt et de Bericht a JSON, Markdown an HTML. De Script leet d'Auer an d'Identifikatore fest, sou datt d'Fichieren bei all Duerchlaf identesch sinn.

| Schuedmeldung | Wat geschitt | Wou de Bericht et seet |
|---|---|---|
| Routine | D'Schuedmeldung gëtt ouni Persoun reguléiert. Eng feelgeschloe Kontraktkontroll an en Timeout gi jee nach eng Kéier probéiert, an d'Leitplank zensuréiert eng Telefonsnummer an eng E-Mail-Adress am Bréif un de Geschiedegten. | `outcomes`, `failures`, `guardrails` |
| Iwwerpréift | D'Decisiounstabell schéckt eng deier Schuedmeldung an d'Iwwerpréiwung. De Sachbeaarbechter, dee se opgemaach huet, gëtt vun der Funktiounstrennung refuséiert, d'Alice approuvéiert, eng zweet Approbatioun vun der Alice gëtt vun der Regel vum Véier-Aen-Prinzip refuséiert, an de Bob approuvéiert. | `models`, `oversight`, `refusals`, `operation` |
| Injektioun | D'Beschreiwung vun der Schuedmeldung enthält Instruktiounen un d'Agenten. D'Input-Leitplank gëtt d'Bewäertung an d'Bedruchskontroll engem erfuerene Schuedregulateur, éier iergendeen Agent opgeruff gëtt. | `guardrails`, `oversight` |

All Aussoe zitéiert hir Opzeechnungen an der Form `run 0000003f #37`: d'Entrée mat der Sequenznummer 37 am Journal vum Duerchlaf, deem säin Identifikator mat `0000003f` ufänkt. En Auditeur mécht dee Journal op a liest d'Entrée.

## De Bericht liesen

De Bericht huet zwielef Deeler, ëmmer an der selwechter Reiefolleg: `operation`, `models`, `oversight`, `outcomes`, `refusals`, `failures`, `compensations`, `service_levels`, `tools`, `data`, `retention` an `guardrails`. All Deel beäntwert eng Fro, nennt d'Bestëmmungen, deenen en déngen kann, gëtt e Resumé vun Zuelen a lëscht seng Aussoe mat hiren Zitater op.

De Bericht seet, wat d'Opzeechnunge weisen. Dräi Bewäertunge bleiwen der Organisatioun:

- ob eng Moossnam dem Risiko vum System ugemooss war, zum Beispill ob eng Richtlinn d'Opsiicht deene richtege Leit zougewisen huet;
- wat d'Leitplanken ënnersicht hunn, ouni eppes ze fannen, well de Journal d'Momenter festhält, an deenen eng Leitplank agegraff huet;
- ob d'Zäitspan, iwwer déi d'Opzeechnunge gehale ginn, dem Artikel 26(6) an dem Gesetz iwwer perséinlech Donnéeën entsprécht.

## Checklëscht fir e Bedreiwer

1. Entscheet mat Äre Beroder, ob Äre System an de Gëltungsberäich fält an a wéi eng Risikoklass.
2. Gitt all Agent, all Applikatioun an all Persoun eng Identitéit am Asaz.
3. Schreift eng Richtlinn, déi nëmme kompetent Rollen entscheeden léisst, mat Funktiounstrennung a Reegele vum Véier-Aen-Prinzip, do wou eng Decisioun se brauch.
4. Gitt all KI-Aktivitéit e Resultatskontrakt an, wou vill um Spill steet, eng Eskalatioun un eng Persoun.
5. Setzt Input- an Output-Leitplanke fir Prompt-Injektiounen a perséinlech Donnéeën derbäi.
6. Haalt d'Journaler an engem Runtime-Verzeechnes oder an engem gedeelte Späicher esou laang, wéi Är Flichten et verlaangen.
7. Erstellt den Nowäisbericht fir all Iwwerwaachungsperiod mat engem fixe `--as-of`, an archivéiert e mat de Journaler, déi en zitéiert.
8. Iwwerpréift d'Deeler `oversight`, `refusals`, `failures` an `guardrails` an all Period, an handelt no deem, wat se weisen.

## Déi selwecht Nowäiser fir NIST AI RMF an ISO/IEC 42001

All Deel vum Bericht nennt och d'Funktioune vum NIST AI RMF an d'Klauselen vun der ISO/IEC 42001, deenen en déngt.

| Deel vum Bericht | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|
| `operation` | MEASURE | 9.1, Annex A.6 |
| `models` | MAP, MEASURE | Annex A.6 |
| `oversight` | GOVERN, MANAGE | Annex A.3, Annex A.9 |
| `outcomes` | MEASURE | 9.1 |
| `refusals` | GOVERN, MANAGE | Annex A.6 |
| `failures` | MANAGE | Annex A.6 |
| `compensations` | MANAGE | |
| `service_levels` | MEASURE, MANAGE | |
| `tools` | MAP | Annex A.10 |
| `data` | GOVERN | Annex A.7 |
| `retention` | GOVERN | Annex A.6 |
| `guardrails` | MEASURE, MANAGE | Annex A.6, Annex A.7 |

## Referenzen

- Abschnitt 32 vun der Spezifikatioun, Nowäiser: [`docs/specification.md`](../specification.md#32-evidence)
- Abschnitter 30 (Identitéit an Autorisatioun) an 31 (Leitplanken) vun der Spezifikatioun
- D'Schema vum Bericht: [`spec/json-schema/evidence-report.schema.json`](../../spec/json-schema/evidence-report.schema.json)
- De Befeel: [`awa evidence`](../../sdk/typescript/docs/cli-guide.md#awa-evidence)
