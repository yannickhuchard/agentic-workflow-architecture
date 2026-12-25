---
translation_of: docs/specification.md
source_sha256: 9850698e9ae53ab0190b45a3ade58c35ac7ae0ad2eae04a7d8c3de9c9f69de97
---
# AWA-Spezifikatioun

**Versioun 1.1 (Entworf)**

Agentic Workflow Architecture (AWA) ass eng Spezifikatioun, fir Workflows ze definéieren, auszeféieren, ze beobachten an doraus ze léieren, an deenen Mënschen, KI-Agenten, Roboteren an Applikatiounen zesummeschaffen.

Den englesche Text vun dësem Dokument ass normativ. Wou hien an e SDK sech widderspriechen, huet hie Recht, an de SDK huet e Feeler.

## Inhaltsverzeechnes

1. [Ëmfang](#1-scope)
2. [Konformitéit](#2-conformance)
3. [Terminologie](#3-terminology)
4. [Dokumenter](#4-documents)
5. [Ausféierungssemantik](#5-execution-semantics)
6. [Konditiounsausdréck](#6-condition-expressions)
7. [Verifikatioun](#7-verification)
8. [Referenz vum Datemodell](#8-data-model-reference)
9. [Ausféierungsjournal](#9-execution-journal)
10. [Resilienz](#10-resilience)
11. [Resultatskontrakter](#11-outcome-contracts)
12. [Modellbindung](#12-model-binding)
13. [Flosssteierung](#13-flow-control)
14. [En Duerchlaf erklären](#14-explaining-a-run)
15. [Wëssen](#15-knowledge)
16. [Decisioune vun engem Modell](#16-model-decisions)
17. [Tools](#17-tools)
18. [Geschäftsevenementer](#18-business-events)
19. [Parcoure](#19-journeys)
20. [Kontrafaktescht Nospillen](#20-counterfactual-replay)
21. [Kennzuelen](#21-measures)
22. [Kontexter](#22-contexts)
23. [Service-Levelen](#23-service-levels)
24. [Ënnerworkflows](#24-sub-workflows)
25. [E Workflow änneren, während Duerchleef lafen](#25-changing-a-workflow-while-runs-are-in-flight)
26. [Telemetrie](#26-telemetry)
27. [Austausch](#27-interchange)
28. [Agenten iwwer A2A](#28-agents-over-a2a)
29. [Hosten, déi e Späicher deelen](#29-hosts-that-share-a-store)
30. [Identitéit an Autorisatioun](#30-identity-and-authorization)
31. [Leitplanken](#31-guardrails)
32. [Nowäiser](#32-evidence)
33. [Evaluatioun](#33-evaluation)

## 1. Ëmfang

AWA standardiséiert véier Saachen:

- **D'Dokument**: wéi e Workflow opgeschriwwe gëtt (Sektioun 4).
- **D'Verhalen**: wat e Motor mat deem Dokument mécht (Sektiounen 5 bis 7).
- **D'Opzeechnung**: wat e Motor opschreift, während e leeft, fir datt en Duerchlaf erkläert, nogespillt an nei opgebaut ka ginn (Sektiounen 9 an 14).
- **D'Wëssen**: wéi dat, wat aus den Duerchleef geléiert gouf, gehale an ausgetosch gëtt (Sektioun 15).

De Leetprinzip ass **fixt Resultat, fräi Strategie**. E KI-Agent kann e Resultat bei verschiddenen Duerchleef op verschidde Weeër erreechen. AWA probéiert net, de Wee festzeleeën. Et leet fest, wat iwwer d'Resultat muss wouer sinn, zeechent op, wéi d'Resultat erreecht gouf, a refuséiert Resultater, déi et net verifizéiere kann.

## 2. Konformitéit

D'Schlësselwierder MUSS, DÄERF NET, SOLL, SOLL NET a KANN sinn esou ze liesen, wéi am RFC 2119.

### 2.1 Konformitéitsstufen

Eng Implementatioun reklaméiert eng oder méi Stufen. All Stuf huet Testfäll a `spec/conformance/`, mam Numm vun der Stuf markéiert.

| Stuf | Eng Implementatioun op dëser Stuf | Sektiounen |
|---|---|---|
| `document` | Liest AWA-Dokumenter an applizéiert d'Schema- an d'Integritéitsvalidatioun | 4 |
| `core` | Féiert Sequenzen a bedéngt Routing aus a mellt d'Resultat vum Duerchlaf | 5.1 bis 5.4, 5.7, 6 |
| `decision` | Evaluéiert Decisiounstabellen | 5.5 |
| `verified` | Applizéiert Verifikatiounsrichtlinnen a refuséiert am Zweiwel | 7 |
| `recorded` | Schreift den Ausféierungsjournal | 9 |
| `resilient` | Probéiert Duerchleef nach eng Kéier, schéckt se an d'Dead Letters a stellt se erëm hir | 10 |
| `contract` | Setzt Resultatskontrakter, Budgeten an Eskalatioun duerch | 11 |
| `routing` | Léist Modellreferenzen op a leet Modellopriff iwwer Stufe mat geuerdnete Fallbacks | 12 |
| `flow` | Parallel Verzweigung an Zesummeféierung, Evenementer, Timer a Kompensatioun | 13 |
| `knowledge` | Destilléiert Journaler zu Wëssen, dat sech ophäuft, a gëtt den Akteuren nëmmen dat, wat eng Persoun nogekuckt huet | 15.1 bis 15.4 |
| `events` | Publizéiert Geschäftsevenementer an hält Tokens zréck, bis eent ukënnt oder eng Frist ofleeft | 18 |
| `model_decision` | Léisst e Modell un engem Decisiounsknuet entscheeden, bannent opgezielten Optiounen | 16 |
| `tools` | Féiert Tool-Opriff duerch een eenzege Runner, dee se refuséiert, opzeechent a begrenzt | 17 |
| `journeys` | Hält Parcoure: Etappen, Ausléiser, Ausgäng, Kontaktpunkten, Stëmmung, méi Parcoure, an en Host, deen nei start | 19 |
| `replay` | Spillt en opgezeechenten Duerchlaf mat engem geännerte Workflow oder Modell no a mellt den Ënnerscheed | 20 |
| `measures` | Berechent d'Kennzuele vu Parcoure a Workflows aus deem, wat opgezeechent gouf | 21 |
| `contexts` | Gëtt enger Aktivitéit d'Kontexter, un déi se gebonnen ass, a keng aner, a refuséiert Schreifzougrëffer, déi hir Bindungen net erlaben | 22 |
| `service_levels` | Vergläicht d'Zäit, déi d'Aarbecht dauert, mat deem, wat versprach gouf, an zeechent Warnungen an Iwwerschreidungen op | 23 |
| `subworkflows` | Féiert eng Aktivitéit duerch en Ënnerduerchlaf vun engem anere Workflow aus, ënnert dem Kontrakt, der Verifikatioun, den Neiversich, de Waardezäiten an der Annulatioun vun der Aktivitéit, mat deenen zwee Duerchleef an hire Journaler matenee verlinkt | 24 |
| `versioning` | Hält Duerchleef op der Versioun vun hirem Workflow, op där se ugefaangen hunn, a réckelt en Duerchlaf, deen am Rascht ass, op eng aner Versioun, no engem explizitte Plang, deen als éischt komplett gepréift gëtt, mat genannte Grënn refuséiert ka ginn an opgezeechent gëtt | 25 |
| `telemetry` | Leet OpenTelemetry-Traces aus dem Journal an der Opzeechnung vum Parcours of, mat Identifikateuren, déi all Implementatioun deelt, an exportéiert se, ouni jeemools en Duerchlaf opzehalen | 26 |
| `interchange` | Importéiert an exportéiert BPMN 2.0 an DMN ouni Verloscht, refuséiert dat, wat AWA net ausdrécke kann, an exportéiert CNCF Serverless Workflow 1.0 | 27 |
| `a2a` | Léisst en Agent, deen iwwer de Protokoll Agent2Agent erreecht gëtt, eng Aktivitéit ausféieren, ënnert dem selwechte Kontrakt, der selwechter Verifikatioun, de selwechte Berechtegungen an der selwechter Opzeechnung wéi all Akteur | 28 |
| `authorization` | Weess, wien handelt (Mënschen, Agenten, Applikatiounen), entscheet mat der Richtlinn vum Deployment, ob se dierfen, mat Deny-Overrides, Standardrefus, Funktiounstrennung a Véier-Aen-Prinzip, refuséiert mat `FORBIDDEN` an zeechent op, wie wat gemaach huet a wie refuséiert gouf | 30.1 bis 30.6 |
| `shared_store` | Léisst méi Hoste Parcoure an Duerchleef an engem eenzege Späicher halen an all Aarbecht iwwerhuelen, mam Resultat vun engem eenzegen Host: keen Evenement zweemol geholl oder verluer, keng Opzeechnung mat enger Lück | 29 |
| `guardrails` | Kontrolléiert, wat an d'KI-Agenten an d'Tools erageet an erauskënnt, wärend der Lafzäit, blockéiert, schwäerzt, probéiert nach eng Kéier, eskaléiert oder warnt, wéi et deklaréiert ass, an zeechent all Befond op, ouni dat, wat getraff gouf | 31 |
| `evidence` | Berechent Nowäisberichter aus Journaler an Opzeechnunge vu Parcoure, wou all Aussot d'Opzeechnungen zitéiert, op deene se baséiert: wat gelaf ass, Ënnerduerchleef abegraff, wie gehandelt huet a wie refuséiert gouf, wat Mënschen decidéiert a fräiginn hunn, a wat d'Leitplanke fonnt hunn | 32 |
| `evaluation` | Baut Evaluatiounsdatesätz aus Journaler a bewäert e Kandidat géint se | 33.1 bis 33.4 |

Eng Implementatioun DÄERF NET eng Stuf reklaméieren, ausser se besteet all Testfall, dee mat där Stuf markéiert ass. Si MUSS d'Testfäll mellen, déi se iwwersprangt; si DÄERF se NET stëllschweigend ewechloossen.

### 2.2 Aktuell Implementatiounen

| SDK | Reklaméiert Stufen |
|---|---|
| TypeScript (Referenz) | `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` mat PostgreSQL, iwwer de fakultative Package `pg`). Agebaute MCP- a gRPC-Executeuren (17.7, 17.8); stellt Workflows als A2A-Agenten zur Verfügung (28.8) |
| Python | all Stufen: `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` mat PostgreSQL, iwwer d'Extra `postgres`). Agebaute MCP- a gRPC-Executeuren (gRPC mat der Extra `grpc`); stellt Workflows als A2A-Agenten zur Verfügung. Ouni d'Rezept an ouni den Austausch am Open Knowledge Format |
| Java | keng: en Datemodell, dee 1.1-Dokumenter getrei liest a schreift, ouni se ze validéieren, a kee Motor |

### 2.3 Versiounen

Zwou Saachen droen eng Versioun, an déi sinn onofhängeg.

| Wat | Versioun | Wou se steet | Ännert sech, wann |
|---|---|---|---|
| D'Spezifikatioun | `major.minor`, z. B. 1.1 | `awa_version` an Dokumenter, `spec_version` an Evenementer vum Journal | D'Reegelen an dësem Dokument sech änneren |
| E SDK | Semantesch Versioun, z. B. 2.0.0 | De Package | Säi Verhale sech ännert: Major fir all Ännerung, déi e virdru gültege Workflow feele léisst oder anescht verhale léisst, Minor fir Ergänzungen, Patch fir Korrekturen |

| SDK | Implementéiert d'Spezifikatioun |
|---|---|
| TypeScript 1.x, Python 1.x | 1.0 |
| TypeScript 2.x, Python 2.x | 1.1 |

E SDK ass fir d'Spezifikatioun 1.1 vun 1.x op 2.0 gewiesselt, well 1.1 méi strikt ass: den Annex B lëscht op, wat sech geännert huet.

### 2.4 Normativ an informativ Artefakten

D'JSON Schemaen a `spec/json-schema/` an dëst Dokument sinn normativ. D'Avro-, OpenAPI-, GraphQL- a PostgreSQL-DDL-Fichieren a `spec/` sinn informativ Projektioune vum selwechte Modell, déi mat der Versioun 1.1 synchron gehale ginn; wou se vun de JSON Schemaen ofwäichen, gëllen d'JSON Schemaen. D'XML Schema `spec/xsd/awa-interchange.xsd` definéiert den Nummraum `awa:`, deen d'BPMN- an DMN-Exporter benotzen (27.7).

## 3. Terminologie

- **Workflow**: e geriichtete Graph aus Kniet, déi duerch Kante verbonne sinn.
- **Knuet**: eng Aktivitéit, en Evenement oder en Decisiounsknuet.
- **Aktivitéit**: eng Aarbechtseenheet, déi vun engem eenzegen Akteur gemaach gëtt.
- **Akteur**: wien eng Aktivitéit ausféiert: `human`, `ai_agent`, `robot` oder `application`.
- **Kant**: eng geriichte Verbindung vun engem Quellknuet zu engem Zilknuet, optional mat enger Konditioun.
- **Duerchlaf**: eng Ausféierung vun engem Workflow.
- **Token**: d'Markéierung vum Fortschrëtt an engem Duerchlaf. En Token ass op genee engem Knuet an dréit Daten.
- **Motor**: Software, déi Duerchleef ausféiert.

## 4. Dokumenter

### 4.1 Form

En AWA-Dokument ass e JSON-Objet an enger vun zwou Formen:

- **Workflow-Form**: den Objet ass e Workflow a validéiert géint `workflow.schema.json`. Dat ass déi kanonesch Form.
- **Ëmschlag-Form**: den Objet huet eng Eegenschaft `workflow`, déi e Workflow enthält, an huet selwer keng Eegenschaft `activities`.

E Prozessor MUSS béid Forme akzeptéieren. En Dokument SOLL d'Versioun vun der Spezifikatioun, op déi et ofzielt, an `awa_version` uginn (fir dës Versioun `"1.1"`).

### 4.2 Identifikateuren

All `id` an all Referenz drop MUSS eng UUID sinn. D'Identifikateure vun Aktivitéiten, Evenementer, Decisiounskniet a Kante MUSSEN an engem Workflow eendeiteg sinn.

### 4.3 Validatioun

E Prozessor MUSS en Dokument an zwou Etappe validéieren a MUSS en Dokument refuséieren, dat bei enger vun hinnen duerchfält. En DÄERF en ongültegt Dokument NET ausféieren.

**Schemavalidatioun.** De Workflow validéiert géint `workflow.schema.json`.

**Integritéitsvalidatioun.** All déi folgend Reegele gëllen:

| Reegel | Feelercode |
|---|---|
| D'`source_id` an d'`target_id` vun all Kant nennen e Knuet am Workflow | `invalid_reference` |
| All Kontextbindung nennt e Kontext am Workflow | `invalid_reference` |
| D'`output_edge_id` vun all Decisiounsreegel an all `default_output_edge_id` nennen eng Kant, där hir Quell deen Decisiounsknuet ass | `invalid_reference` |
| D'Identifikateure vu Kniet a Kante sinn eendeiteg | `duplicate_id` |
| All `condition` vun enger Kant an all Nobedéngung ass e gültege Konditiounsausdrock (Sektioun 6); all Entrée vun enger Decisiounstabell ass eng gülteg Entrée (5.5.1) | `invalid_expression` |
| All Decisiounsreegel huet eng Input-Entrée pro Input-Kolonn an eng Output-Entrée pro Output-Kolonn | `invalid_rule` |
| All `compensation.activity_id` nennt eng Aktivitéit am Workflow | `invalid_reference` |
| Kee Kompensatiounshandler ass d'Zil vun enger Kant | `invalid_compensation` |
| All Timer-Evenement huet eng gülteg `event_definition.duration` | `invalid_timer` |
| All Message- oder Signal-Evenement huet en `event_definition.name`; en `timeout` ass eng gülteg Dauer; eng `timeout_edge_id` nennt eng Kant, déi aus dem Evenement erausgeet | `invalid_event` |
| Kee Knuet ass d'Quell vu méi wéi enger Kant mat `is_default: true` | `multiple_default_edges` |
| All Leitplank ass kohärent: hir Aktioun ass op jidderengem vun hire Kontrollpunkten erlaabt, si schwäerzt nëmme mat enger Kontroll, déi Positioune gëtt, eng Leitplank op engem Tool huet nëmmen Tool-Kontrollpunkten, hir Mustere loosse sech kompiléieren an hir Markéierunge existéieren, eng Gréisstekontroll huet eng Limit, an zwou Leitplanken deelen ni eng `id` (31.11). En Ausdrock vun enger Kontroll `topic` ass e gültege Konditiounsausdrock (`invalid_expression`) | `invalid_guardrail` |

### 4.4 Erweiderung

Prozessoren MUSSEN Eegenschaften ignoréieren, déi se net kennen, a MUSSEN se behalen, wa se en Dokument nei schreiwen. Erweiderungseegenschafte SOLLEN an engem Nummraum stoen, mat engem Präfix an engem Doppelpunkt (zum Beispill `acme:cost_centre`), fir datt se net mat zukünftege Versioune vun dëser Spezifikatioun kollidéiere kënnen.

## 5. Ausféierungssemantik

### 5.1 Duerchleef an Tokens

En Duerchlaf fänkt mat engem Token un. Parallel Verzweigungen (13.1) erstelle méi der. En Token huet e Status:

| Status | Bedeitung |
|---|---|
| `active` | De Motor wäert den aktuelle Knuet vum Token veraarbechten |
| `waiting` | Den Token ass ugehalen, bis eng extern Partei en erëm weiderlafe léisst |
| `completed` | Den Token huet e Knuet ouni erausgoend Kanten erreecht |
| `failed` | Den Token konnt net weidergoen |
| `cancelled` | Den Token gouf zréckgezunn, well den Duerchlaf feelgeschloen ass (13.3) |
| `joining` | Den Token steet bei enger Zesummeféierung a waart op déi aner Zweigen (13.2) |
| `joined` | Den Token gouf bei enger Zesummeféierung mat engem aneren zesummegeluecht (13.2) |

### 5.2 Daten

En Token dréit e JSON-Objet, seng Daten.

- D'Date fänke mam Input un, deen um Start vum Duerchlaf geliwwert gëtt.
- Wann eng Aktivitéit fäerdeg ass, gëtt hire Resultatobjet an d'Date vum Token agefouert, Eegenschaft fir Eegenschaft. Spéider Wäerter ersetze fréier Wäerter vun der selwechter Eegenschaft.
- Wann d'Resultat eng Eegenschaft `output` huet, déi e JSON-Objet ass, ginn d'Eegenschafte vun deem Objet och agefouert. D'Resultatfelder vun engem KI-Agent sinn dofir direkt adresséierbar: nodeems en Agent `{ "output": { "score": 9 } }` zréckginn huet, ass d'Konditioun `score > 5` wouer.
- De Motor zeechent ausserdeem d'Resultat vun all Aktivitéit ënner `activities.<activity id>.output` op, fir datt e Resultat net verluer geet, wann eng spéider Aktivitéit en Eegenschaftsnumm nach eng Kéier benotzt.
- Eegenschaften, där hir Nimm mat `_` ufänken, si fir de Motor reservéiert. E Motor MUSS se aus dem Input vun engem Duerchlaf ewechhuelen, fir datt keen Opruffer Motorzoustänn wéi eng Waardezäit oder eng Fortsetzung setzt.

Konditiounen (Sektioun 6) gi géint d'Date vum Token evaluéiert.

### 5.3 Start a Sequenz

De Startknuet ass deen éischten, deen existéiert, vun dësen:

1. Dat éischt Evenement, an der Reiefolleg vum Dokument, mat `event_type: "start"`.
2. Déi éischt Aktivitéit, an der Reiefolleg vum Dokument, déi d'Zil vu kenger Kant an och kee Kompensatiounshandler ass (13.6).
3. Déi éischt Aktivitéit am Dokument.

E Motor veraarbecht en aktiven Token, andeems en d'Aktivitéit op sengem Knuet mam Akteur vun der Aktivitéit ausféiert an den Token dono routt (5.4).

### 5.4 Routing

Wann en Token eng Aktivitéit oder en Evenement verléisst, wielt de Motor déi erausgoend Kanten esou aus, a bleift beim éischte Schrëtt stoen, deen zoutrëfft:

1. De Knuet huet keng erausgoend Kanten: den Token ass `completed`.
2. Déi éischt Kant, an der Reiefolleg vum Dokument, där hir `condition` als wouer evaluéiert gëtt. Si gëtt eleng geholl.
3. D'Kant mat `is_default: true`. Si gëtt eleng geholl.
4. All Kant ouni `condition`. Eng esou Kant ass eng Sequenz; méi der sinn eng parallel Verzweigung (13.1).
5. Soss gëtt et kee Wee: den Token ass `failed` mam Feelercode `NO_ROUTE`.

E Motor DÄERF NET eng Kant auswielen, där hir Konditioun als falsch evaluéiert gouf. Besonnesch DÄERF en NET op „déi éischt Kant“ zréckfalen, wann et Konditioune gëtt a keng dovu wouer ass.

### 5.5 Decisiounsknuet

En Decisiounsknuet routt en Token. E mécht keng Aarbecht. Wat entscheet, ass eent vun dësen:

| Entscheet vun | Feld | Natur |
|---|---|---|
| Enger Decisiounstabell | `decision_table` | Eegen zu AWA, deterministesch, hei spezifizéiert. All Motor evaluéiert se op déi selwecht Aart |
| Engem externen Decisiounsmotor | `decision_engine` | E Reegelmotor, deen den Deployment schonn huet (5.5.4) |
| Engem Sproochmodell | `decision_model` | Fir Uerteeler, déi sech net als Reegele schreiwe loossen (Sektioun 16) |

E Knuet huet eng Tabell oder en externe Motor, net béides, a KANN e Modell bäifüge fir d'Fäll, déi dës oppe loossen.

#### 5.5.1 Entréeën

All Reegel huet genee eng Input-Entrée pro Input-Kolonn. Eng Entrée ass en Test, deen op d'Eegenschaft vun den Token-Daten applizéiert gëtt, déi d'Kolonn nennt.

```
entry   := "-" | "*" | ""                          any value
         | "not(" tests ")"                        none of the tests holds
         | tests
tests   := test ( "," test )*                      at least one test holds
test    := "null" | "not null"
         | ( ">" | ">=" | "<" | "<=" | "=" | "==" | "!=" | "<>" ) literal
         | ( "[" | "(" ) literal ".." literal ( "]" | ")" )
         | "in" "(" literal ( "," literal )* ")"
         | "not in" "(" literal ( "," literal )* ")"
         | "contains(" string ")" | "starts with" string | "ends with" string | "matches(" string ")"
         | literal                                 equality
literal := number | "string" | 'string' | true | false | word
```

- E Wäert **feelt**, wann d'Eegenschaft net do oder null ass. E feelende Wäert erfëllt nëmmen `-`, `null` an Tester, déi Negatioune sinn: `!=`, `not in`, `not(...)`.
- Gläichheet mat enger Zuel vergläicht numeresch; mat engem Boolean mat deem Boolean; soss als Text. E bloe `word` ass Text.
- `>`, `>=`, `<`, `<=` a Beräicher vergläichen numeresch, wann d'Literal eng Zuel ass, a si falsch, wann de Wäert keng Zuel ass. Wann d'Literal Text ass, vergläiche se als Text, wat Datumen an Zäiten no ISO 8601 richteg sortéiert.
- An engem Beräich schléissen `[` an `]` d'Grenz an; `(` an `)` schléisse se aus.
- `matches` hëlt e reguläre Ausdrock, deen iwwerall am Wäert fonnt gëtt, ausser e gouf verankert.

Eng Entrée, déi net an d'Grammatik passt, ass e Feeler. E Prozessor MUSS se bei der Validatioun refuséieren (`invalid_expression`), sou wéi en eng Reegel refuséiere MUSS, där hir Zuel vun Input- oder Output-Entréeën vun der Zuel vun de Kolonnen ofwäicht (`invalid_rule`). De Fichier `spec/conformance/unary-tests.json` enthält Entréeën, Wäerter an erwaart Resultater, déi all Implementatioun reproduzéiere MUSS.

#### 5.5.2 Trefferreegelen

Eng Reegel trëfft zou, wann all hir Entréeën erfëllt sinn. D'Trefferreegel seet, wéi eng zoutreffend Reegel entscheet.

| Trefferreegel | Entscheedend Reegel | Wann d'Treffer der Reegel widderspriechen |
|---|---|---|
| `first` | Déi éischt zoutreffend Reegel an der Reiefolleg vum Dokument | |
| `unique` | Déi eenzeg zoutreffend Reegel | Méi wéi eng Reegel trëfft zou: Konflikt |
| `any` | Iergendeng zoutreffend Reegel, well all déi selwecht Outputen an déi selwecht Kant musse ginn | Zwou zoutreffend Reegelen ënnerscheede sech: Konflikt |
| `priority` | Déi zoutreffend Reegel mat der héchster `priority` (Standard 0); bei Gläichstand déi fréier | |
| `collect`, `rule_order` | All zoutreffend Reegelen. All Output ass d'Lëscht vun hire Wäerter an der Reiefolleg vum Dokument. D'Kant ass déi vun der éischter zoutreffender Reegel, déi eng nennt | |

E **Konflikt** ass e Feeler an der Tabell, kee Resultat vum Routing. Den Token MUSS mam Feelercode `DECISION_CONFLICT` feelschloen. E Motor DÄERF bei engem Konflikt NET d'Standardkant huelen, well dat de Feeler verstoppe géif.

Fir `unique` an `any` MUSS e Motor all Reegel evaluéieren, well en e Konflikt soss net erkenne kann.

#### 5.5.3 Outputen a Routing

D'Outpute vun der entscheedender Reegel, no den Output-Kolonne benannt, ginn **an d'Date vum Token agefouert**. Eng spéider Konditioun oder en aneren Decisiounsknuet ka also dat benotzen, wat eng Decisioun ofgeleet huet. Decisiounskniet KËNNEN direkt matenee verbonne ginn; deen zweete liest d'Outpute vum éischten. De Motor hält ausserdeem all Decisioun ënner `decisions.<node id>`.

Den Token geet laanscht d'`output_edge_id` vun der entscheedender Reegel. Wann d'Reegel keng nennt oder keng Reegel zoutrëfft, geet den Token laanscht d'`default_output_edge_id` vum Knuet. Wann et där keng gëtt, schléit den Token mat `NO_ROUTE` feel.

#### 5.5.4 Extern Decisiounsmotoren

Decisiounstabellen decken Decisiounen of, déi een eenzegen Duerchgang iwwer d'Fakte sinn. Verschidden Organisatiounen hunn hir Reegele schonn an engem Produktiouns-Reegelmotor mat Forward Chaining oder an engem Decisiounsservice. En Decisiounsknuet KANN amplaz vun enger Tabell sou e Motor konsultéieren:

| Feld | Bedeitung |
|---|---|
| `name` | De Motor, sou wéi en am Deployment registréiert ass |
| `ruleset` | Wat de Motor evaluéiere soll. Seng Bedeitung ass déi vum Motor |
| `options` | Déi eenzeg méiglech Decisiounen: all eng mat enger `id` an der `output_edge_id`, déi se hëlt |
| `inputs` | D'Eegenschafte vun den Token-Daten, déi de Motor kritt. Standard: all |
| `config` | Gëtt dem Motor onverännert weiderginn |

De Motor kritt de Knuet, de Reegelsaz, d'Optiounen an d'Fakten, a gëtt d'`id` vun enger Optioun zréck. En KANN och Outputen zréckginn, déi an d'Date vum Token agefouert ginn, eng Erklärung, an d'Nimm vun de Reegelen, déi gegraff hunn.

De Motor ass esou begrenzt wéi en Decisiounsmodell. Eng Optioun, déi net ugebuede gouf, keng Optioun oder e Feeler vum Motor ass **keng Decisioun**: de Modell vum Knuet entscheet, wann en eent huet, soss gëtt d'Standardkant geholl, soss schléit den Token feel. Wann de Motor, deen e Knuet nennt, net registréiert ass, schléit den Token mat `VALIDATION_ERROR` feel; e Motor DÄERF NET eng aner Aart ze entscheeden un seng Plaz setzen.

Dës Spezifikatioun definéiert net, wéi en externe Motor seng Reegelen evaluéiert. E Workflow, deen esou ee benotzt, ass nëmmen op Deploymente portabel, déi e Motor mat deem Numm registréieren. Workflows, déi portabel si sollen, SOLLEN Decisiounstabelle benotzen.

### 5.6 Waarden

Eng Aktivitéit, déi vun engem Akteur `human` ausgefouert gëtt, KANN hiren Token `waiting` loossen. De Motor léisst den Token weiderlafen, wann d'Aufgab erleedegt ass, féiert den Output vun der Persoun an d'Date vum Token an a routt en (5.4).

### 5.7 Resultat vum Duerchlaf

En Duerchlaf huet e Status, deen aus sengen Tokens ofgeleet gëtt:

| Status vum Duerchlaf | Konditioun |
|---|---|
| `running` | Mindestens een Token ass `active` |
| `waiting_human` | Keen Token ass `active` a mindestens een ass `waiting` op eng Persoun |
| `waiting_event` | Keen Token ass `active`, kee waart op eng Persoun, a mindestens een ass `waiting` op e Geschäftsevenement (18.3) |
| `failed` | Mindestens een Token ass `failed` (déi aner ginn dann annuléiert, 13.3) |
| `completed` | All Token ass `completed` oder `joined` |
| `cancelled` | Den Host huet den Duerchlaf zréckgezunn (5.8) |

E Motor DÄERF NET `completed` fir en Duerchlaf mellen, an deem iergendeen Token feelgeschloen ass.

Wann eng Aktivitéit e Feeler ausléist, ass hiren Token `failed`, an d'Feelermeldung gëtt an den Date vum Token als `_error` opgezeechent.

### 5.8 Annulatioun

En Host KANN en Duerchlaf, deen nach kee Resultat erreecht huet, zréckzéien, well d'Aarbecht net méi gebraucht gëtt: de Client huet sech zréckgezunn, d'Bestellung gouf ersat. De Motor annuléiert all Token, deen `active`, `waiting` oder `joining` ass (`token.cancelled` mam Grond `run_cancelled`), kompenséiert wéi bei engem Feeler (13.6) an zeechent `run.cancelled` mam Grond op, deen den Host uginn huet. Den Duerchlaf ass `cancelled`; en ass weder `completed` nach `failed`, an en akzeptéiert keng weider Evenementer. En Duerchlaf ze annuléieren, dee schonn e Resultat erreecht huet, ännert näischt.

## 6. Konditiounsausdréck

Eng eenzeg Ausdréckssprooch gëtt fir d'Konditioune vu Kanten an d'Verifikatiounskritäre benotzt.

### 6.1 Grammatik

```
expr     := and ( "||" and )*
and      := unary ( "&&" unary )*
unary    := "!" unary | "(" expr ")" | test
test     := "typeof" path "==" word
          | path "exists"
          | path operator literal
          | path
operator := "==" | "!=" | ">=" | "<=" | ">" | "<"
path     := name ( "." name )*
literal  := number | "string" | 'string' | true | false | null | word
```

### 6.2 Evaluatioun

- E `path` gëtt géint d'Daten opgeléist, eng Eegenschaft pro Segment. Wann iergendee Segment feelt, ass de Pfad **feelend**.
- `path` eleng ass wouer, wann de Wäert do a „truthy“ ass (net `false`, `0`, `""` oder `null`).
- `path exists` ass wouer, wann d'Eegenschaft do ass, och wann hire Wäert `null` ass.
- `typeof path == word` vergläicht mat engem vun `string`, `number`, `boolean`, `object`, `array`, `null`, `undefined`.
- E bloe `word` riets vun engem Operateur ass e String-Literal: `status == approved` an `status == "approved"` sinn dee selwechten Test.
- `==` géint eng Zuel vergläicht numeresch; géint e Boolean mat deem Boolean; géint `null` ass et wouer, wann de Wäert feelt oder null ass; soss vergläicht et als Strings.
- `>`, `>=`, `<`, `<=` géint eng Zuel vergläichen numeresch. Si si falsch, wann de Wäert feelt oder keng Zuel ass.
- `!=` ass d'Negatioun vun `==`. E feelende Wäert ass dofir net gläich mat iergendengem Literal, dat net null ass.

### 6.3 Feeler

D'Evaluatioun huet keng Niewewierkungen. En Ausdrock, deen net der Grammatik entsprécht, ass e Feeler. E Prozessor MUSS e bei der Validatioun refuséieren (4.3) an DÄERF en NET als wouer oder falsch behandelen.

## 7. Verifikatioun

Eng Aktivitéit KANN eng Richtlinn `verification` droen: Akzeptanzkritären, déi hiren Output muss erfëllen, ier den Token weidergoe kann.

### 7.1 Modi

| Modus | Wéi d'Kritären evaluéiert ginn |
|---|---|
| `schema_only` | D'`expression` vun all Kritär gëtt géint den Output evaluéiert. Deterministesch. |
| `ai_judge` | E Modell evaluéiert all Kritär a gëtt pro Kritär bestanen oder net bestanen zréck, mat Beleeg. |
| `custom` | E Verifikateur, dee beim Motor registréiert ass. |

### 7.2 Uerteel

All Kritär besteet oder besteet net. De Score ass d'Zomm vun de Gewiichter vun de bestanene Kritären, gedeelt duerch d'Zomm vun alle Gewiichter. D'Uerteel ass `pass`, wann all Kritär mat `required: true` besteet **an** de Score mindestens `pass_threshold` ass. Soss ass et `fail`. Wann d'Verifikatioun selwer net duerchgefouert konnt ginn, ass d'Uerteel `error`.

### 7.3 Am Zweiwel refuséieren

D'Verifikatioun MUSS am Zweiwel refuséieren (fail closed):

- Den Token geet nëmme bei engem Uerteel `pass` weider. Bei `fail` oder `error` schléit d'Aktivitéit feel.
- E Kritär, deen net evaluéiert ka ginn (zum Beispill keng `expression` am Modus `schema_only`), ass net erfëllt.
- E Motor DÄERF de Modus, deen d'Richtlinn nennt, NET duerch e méi schwaache Modus ersetzen. Eng Richtlinn `custom` ouni registréierte Verifikateur ergëtt `error`.
- Eng Äntwert vum Riichter, déi sech net parse léisst, ergëtt „net bestanen“ fir all Kritär.

### 7.4 Neiversuch

Wann d'Uerteel `fail` ass, den Akteur `ai_agent` ass an `retry_with_feedback` wouer ass, féiert de Motor d'Aktivitéit nach eng Kéier aus a gëtt dem Agent déi net bestane Kritären an de Beleeg, bis zu `max_retries` zousätzlech Versich. Dat éischt `pass` gëtt akzeptéiert. Aktivitéiten, déi vun aneren Akteurstypen ausgefouert ginn, gi vun der Verifikatioun net nach eng Kéier probéiert.

### 7.5 Opzeechnung

All Verifikatiounsversuch produzéiert eng Opzeechnung mat der Nummer vum Versuch, dem Uerteel, dem Resultat an dem Beleeg pro Kritär, dem Score an engem SHA-256-Hash vum Output, dee beuerteelt gouf.

## 8. Referenz vum Datemodell

D'JSON Schemae si maassgeblech fir d'Nimm an d'Type vun de Felder. Dës Sektioun faasst se zesummen.

### 8.1 Workflow

| Feld | Typ | Beschreiwung |
|---|---|---|
| `id` | UUID | Eendeitegen Identifikateur |
| `name` | String | Numm vum Workflow |
| `version` | String | Semantesch Versioun vun dësem Workflow, z. B. `1.0.0` |
| `awa_version` | String | Versioun vun der Spezifikatioun, op déi ofgezielt gëtt, z. B. `1.1` |
| `description` | String | Optional Beschreiwung |
| `roles` | Role[] | Rollen, op déi d'Aktivitéite verweisen, mat hire Modellreferenzen |
| `activities` | Activity[] | Aarbechtseenheeten |
| `edges` | Edge[] | Verbindungen tëscht Kniet |
| `events` | Event[] | Evenementer |
| `decision_nodes` | DecisionNode[] | Decisiounstabellen |
| `contexts` | Context[] | Gedeelt Kontexter |
| `sla` | SLA | Service-Level vum Duerchlaf als Ganzt (Sektioun 23) |
| `analytics` | Analytics | Metrike vum Wäertstroum |
| `guardrails` | Guardrail[] | Leitplanken op all Aktivitéit an hiren Tool-Opriff (Sektioun 31). Eng Roll kann och hir eege droen |

### 8.2 Aktivitéit

| Feld | Typ | Beschreiwung |
|---|---|---|
| `id` | UUID | Eendeitegen Identifikateur |
| `name` | String | Numm vun der Aktivitéit |
| `description` | String | Wat d'Aktivitéit mécht a firwat |
| `procedure` | String | Wéi se ausgefouert gëtt, Schrëtt fir Schrëtt |
| `role_id` | UUID | Roll, déi se ausféiert |
| `actor_type` | Enum | `human`, `ai_agent`, `robot`, `application` |
| `inputs`, `outputs` | DataObject[] | Deklaréiert Daten, all optional mat engem JSON Schema |
| `context_bindings` | ContextBinding[] | Kontexter, déi d'Aktivitéit liest oder schreift (Sektioun 22) |
| `access_rights` | AccessRight[] | Berechtegungen, déi gebraucht oder bereetgestallt ginn |
| `programs` | Program[] | Ausféierbare Code oder Tools |
| `controls` | Control[] | Gouvernance-Richtlinnen |
| `skills` | SkillBinding[] | Wëssen oder Kompetenz, déi gebraucht gëtt |
| `tool_requirements` | ToolRequirement[] | Tools oder Interfaces, déi gebraucht ginn |
| `join` | Enum | `any` (Standard) oder `all` (13.2) |
| `compensation` | Objet | D'Aktivitéit, déi dës réckgängeg mécht (13.6) |
| `knowledge` | Objet | Wéi e Wëssen aus fréieren Duerchleef den Akteur kritt (15.4) |
| `tools` | Tool[] | Funktiounen, déi den Akteur opruffe kann, all gebonnen un dat, wat se ausféiert (Sektioun 17) |
| `verification` | VerificationPolicy | Akzeptanzkritären (Sektioun 7) |
| `retry` | RetryPolicy | Wat ze maachen ass, wann den Akteur e Feeler ausléist (Sektioun 10) |
| `outcome_contract` | OutcomeContract | Wat iwwer d'Resultat muss wouer sinn (Sektioun 11) |
| `sla` | SLA | Service-Level op der Ebene vun der Aktivitéit (Sektioun 23) |
| `analytics` | Analytics | Metriken op der Ebene vun der Aktivitéit |
| `guardrails` | Guardrail[] | Kontrollen um Input, um Output an un den Tool-Opriff vun der Aktivitéit (Sektioun 31) |

### 8.3 Kant

| Feld | Typ | Beschreiwung |
|---|---|---|
| `id` | UUID | Eendeitegen Identifikateur |
| `source_id`, `target_id` | UUID | Déi verbonne Kniet |
| `condition` | String | Konditiounsausdrock (Sektioun 6) |
| `is_default` | Boolean | Gëtt geholl, wa keng Konditioun wouer ass |
| `label` | String | Ugewise Bezeechnung |

### 8.4 Kontexter

Kontexter si gedeelt Daten, déi fir d'Zesummenaarbecht tëscht Akteure benotzt ginn.

| Kontexttyp | Beschreiwung |
|---|---|
| `document` | Gedeelt Dokumenter |
| `data` | Strukturéiert Daten |
| `config` | Konfiguratioun |
| `state` | Zoustand vum Workflow |
| `memory` | Gedächtnes vum Agent |
| `artifact` | Generéiert Artefakten |

| Synchronisatiounsmuster | Beschreiwung |
|---|---|
| `shared_state` | Direkt Liesen a Schreiwe vum gedeelten Zoustand |
| `message_passing` | Kommunikatioun iwwer Messagen |
| `blackboard` | Blackboard-Muster |
| `event_sourcing` | Onverännerleche Log vun Evenementer |

| Zougrëffsmodus | Beschreiwung |
|---|---|
| `read`, `write`, `read_write` | Direkten Zougrëff |
| `subscribe`, `publish` | Aktualiséierungen empfänken oder schécken |

### 8.5 Zougrëffsrechter

En Zougrëffsrecht huet eng `direction` (`requires` oder `provisions`), e `resource_type` (`system`, `api`, `database`, `file`, `service`, `secret`) an eng `permission` (`read`, `write`, `execute`, `admin`, `delete`, `create`).

### 8.6 Analyse vum Wäertstroum

| Metrik | Beschreiwung |
|---|---|
| `process_time` | Zäit, déi mat Schaffe verbruecht gëtt |
| `cycle_time` | Zäit vum Ufank bis zum Enn vun engem Schrëtt |
| `lead_time` | Zäit vun der Ufro bis zur Liwwerung |
| `wait_time` | Zäit, déi mat Waarde verbruecht gëtt |
| `value_added` | Ob d'Aktivitéit Wäert bäidréit |
| `process_cycle_efficiency` | Undeel vun der Zäit, dee Wäert bäidréit |

Kategorie vu Verschwendung (DOWNTIME): `defects`, `overproduction`, `waiting`, `non_utilized_talent`, `transport`, `inventory`, `motion`, `extra_processing`.

## 9. Ausféierungsjournal

De Journal ass d'Opzeechnung vun engem Duerchlaf, an där nëmmen ugehaange gëtt (append-only). Hien ass déi eenzeg Quell fir alles, wat en Duerchlaf erkläert: Visualiséierung live an am Nospillen, Erhuelung, d'Rezeptdokument an destilléiert Wëssen. E Motor op der Stuf `recorded` MUSS e schreiwen.

### 9.1 Evenementer

E Journal ass eng geuerdent Sequenz vun Evenementer. All Evenement validéiert géint `journal-event.schema.json`:

| Feld | Beschreiwung |
|---|---|
| `spec_version` | Versioun vun dëser Spezifikatioun, `"1.1"` |
| `id` | Eendeitegen Identifikateur vum Evenement |
| `run_id` | Den Duerchlaf |
| `seq` | Positioun am Duerchlaf. Dat éischt Evenement ass 1, an et gëtt keng Lücken |
| `time` | Wéini d'Evenement opgezeechent gouf (RFC 3339) |
| `type` | Den Evenementstyp (9.3) |
| `level` | Den Trace-Niveau (9.2) |
| `workflow_id` | De Workflow |
| `token_id`, `node_id`, `node_name`, `attempt` | Wat d'Evenement betrëfft, wou et zoutrëfft |
| `data` | Payload, déi spezifesch fir den Evenementstyp ass |

E Motor DÄERF en Evenement, wann et eemol geschriwwen ass, NET änneren oder ewechhuelen.

### 9.2 Trace-Niveauen

| Niveau | Beäntwert | Geschriwwe vum |
|---|---|---|
| `execution` | Wat ass geschitt? | Motor |
| `reasoning` | Wéi ass den Akteur bei säi Resultat komm? | Akteur, iwwer de Motor |
| `meta` | Firwat huet de Motor d'Aarbecht esou behandelt? | Motor |

D'Evenementer `reasoning` droen dem Akteur säin eegene Bericht: säi `plan`, säi `rationale`, d'`alternatives_considered` a seng `confidence`. Bei engem KI-Agent ass dat eng Selbstauskunft, déi niewent dem Output produzéiert gëtt. Et ass e Beleeg iwwer den Duerchlaf, keng garantéiert getrei Spuer vun der interner Berechnung vum Modell, a Konsumenten DÄERFEN et NET als esou eng behandelen.

D'Evenementer `meta` zeechnen Decisioune vum Motor op, déi e Lieser soss net rekonstruéiere kéint. All eenzelt huet e `subject`, eng `decision` an e `rationale`:

| Sujet | Opgezeechent, wann |
|---|---|
| `model_selection` | E Modell fir e Versuch oder eng Decisioun gewielt gëtt |
| `model_route` | De Wee eppes anescht wéi „den éischte Kandidat gouf benotzt“ war: e Kandidat gouf iwwersprongen oder ass feelgeschloen, och wann et deen eenzege war (12.5) |
| `retry` | E Versuch e Feeler ausgeléist huet an nach eng Kéier probéiert gëtt |
| `verification_retry` | En Output vun der Verifikatioun refuséiert gouf an d'Aktivitéit mat Feedback nach eng Kéier ausgefouert gëtt |
| `contract_retry` | E Resultat säi Kontrakt verletzt huet an d'Aktivitéit mat Feedback nach eng Kéier ausgefouert gëtt |
| `guardrail_retry` | En Output vun enger Leitplank refuséiert gouf an d'Aktivitéit mat Feedback nach eng Kéier ausgefouert gëtt (31.5) |
| `escalation` | E refuséiert Resultat, oder dat, wat eng Leitplank eskaléiert huet, enger Persoun iwwerginn gëtt |

### 9.3 Evenementstypen

| Typ | Niveau | Opgezeechent, wann | Haapt-`data` |
|---|---|---|---|
| `run.started` | execution | En Duerchlaf ufänkt | `workflow_name`, `workflow_version`, `input` |
| `run.completed`, `run.failed` | execution | Den Duerchlaf säi Resultat erreecht (5.7) | `duration_ms`, `steps`, Zomme vun Tokens a Käschten; `errors` bei engem Feeler |
| `run.cancelled` | execution | Den Host den Duerchlaf zréckgezunn huet (5.8) | `reason`, `compensation` |
| `run.waiting` | execution | Keen Token aktiv ass a mindestens ee waart | `waiting_tokens` |
| `run.resumed` | execution | En Duerchlaf vun engem Checkpoint aus weidergeet (10.3) | `from_seq`, `from_checkpoint_at` |
| `run.migrated` | execution | En Duerchlaf am Rascht op eng aner Versioun vu sengem Workflow geréckelt gouf (25.3) | `from_version`, `to_version`, `nodes`, `restart`, `tokens`, `data_changes` |
| `token.created` | execution | En Token entsteet | `parent_token_id` a `reason: parallel_split` bei enger Verzweigung |
| `token.joined` | execution | Tokens bei enger Zesummeféierung zesummegeluecht ginn | `merged_token_ids`, `incoming_edge_ids` |
| `token.cancelled` | execution | En Token zréckgezu gëtt, well den Duerchlaf feelgeschloen ass | `reason` |
| `timer.started`, `timer.fired` | execution | En Token en Timer-Evenement erreecht; den Timer ofleeft | `duration`, `due_at` |
| `event.published` | execution | En Token e publizéierend Evenement passéiert (18.2) | `event_id`, `name`, `source`, `data`, `delivered` |
| `context.read` | execution | Eng Aktivitéit d'Kontexter kritt, un déi se zum Liese gebonnen ass (22.2) | `contexts`: fir all eenzelen `context_id`, `context_name`, `access_mode`, `present`, `value_hash` |
| `context.written`, `context.denied` | execution | E Schreifzougrëff op e Kontext applizéiert oder refuséiert gëtt (22.3) | `context_name`, `sync_pattern`, `access_mode`, `value_hash`, `written`; oder `reason` |
| `sla.warning`, `sla.breached` | execution | Aarbecht de Warnpunkt oder hir längst Zäit iwwerschratt huet (23.2) | `scope`, `elapsed_ms`, `threshold` oder `max_time`, `action`, `name`, `notify_roles` |
| `event.waiting` | execution | En Token bei engem waardenden Evenement zréckgehale gëtt (18.3) | `name`, `correlation_key`, `correlation_value`, `due_at` |
| `event.received` | execution | E Geschäftsevenement en zréckgehalenen Token fräiginn huet | `event_id`, `name`, `source`, `data` |
| `event.timed_out` | execution | D'Frist vun engem waardenden Evenement ofgelaf ass | `name`, `due_at` |
| `activity.compensated`, `activity.compensation_failed` | execution | E Kompensatiounshandler gelaf ass oder e Feeler ausgeléist huet | `compensates_activity_id`, `output` oder `error` |
| `token.moved` | execution | En Token enger Kant follegt | `from_node_id`, `to_node_id`, `edge_id`, `reason` (`condition`, `default`, `unconditional`, `parallel_split`, `decision`), `condition` |
| `token.completed`, `token.failed` | execution | En Token ophält | `error` bei engem Feeler |
| `token.waiting`, `token.resumed` | execution | En Token fir eng extern Partei ophält oder vun hir zréckkënnt | `reason`, `waited_ms` |
| `activity.started` | execution | E Versuch ufänkt | `actor_type`, `input`, `feedback` |
| `activity.completed` | execution | Den Output vun engem Versuch akzeptéiert gëtt | `output`, `duration_ms`, `attempts`, `usage` |
| `activity.failed` | execution | E Versuch e Feeler ausgeléist huet oder säin Output refuséiert gouf | `error.message`, `error.code`, `error.cause` wann en Ënnerduerchlaf feelgeschloen ass (24.3), `retryable` |
| `activity.retry_scheduled` | execution | No engem Feeler en anere Versuch follegt | `delay_ms`, `next_attempt` |
| `activity.dead_lettered` | execution | D'Neiversich opgebraucht sinn | `error`, `attempts` |
| `decision.evaluated` | execution | En Decisiounsknuet evaluéiert gëtt | `method` (`table`, `engine`, `model`, `default`, `none`), `inputs`, `matched_rules`, `outputs`, `edge_id`, `used_default`, `conflict`; bei engem externe Motor `engine` (Numm, Reegelsaz, Optioun, Reegelen, déi gegraff hunn, Erklärung); bei enger Decisioun vun engem Modell `model` (16.4) |
| `tool.invoked` | execution | En Tool-Opruff amgaang ass ze lafen | `call_id`, `tool`, `link`, `binding`, `arguments`, `documentation` |
| `tool.completed` | execution | En Tool-Opruff zréckkomm ass | `call_id`, `tool`, `link`, `status`, `duration_ms`, `result` |
| `tool.failed` | execution | En Tool-Opruff feelgeschloen ass oder virum Lafe refuséiert gouf | `call_id`, `tool`, `link`, `invoked`, `error`, `status`, `duration_ms` |
| `agent.message_sent` | execution | E Message iwwer A2A un en Agent geschéckt gëtt (28.7) | `agent`, `link`, `message_id`, `context_id`, `task_id`, `parts`, `simulated` |
| `agent.task_updated` | execution | En Agent geäntwert huet oder seng Aufgab den Zoustand gewiesselt huet (28.7) | `agent`, `task_id`, `context_id`, `state`, `duration_ms`, `reply` |
| `authorization.decided` | execution | D'Richtlinn eng Aktioun am Duerchlaf refuséiert, eng Fräigab erlaabt oder eng Aktioun erlaabt huet, wann Erlaabnisser opgezeechent ginn (30.6) | `action`, `decision`, `principal`, `resource`, `rule`, `reason`, `approval` |
| `verification.completed` | execution | En Output verifizéiert gouf | `mode`, `verdict`, `score`, `criteria`, `feedback`, `output_hash` |
| `contract.checked` | execution | E Resultat géint säi Kontrakt gepréift gouf | `passed`, `violations`, `tokens_used`, `output_hash`, `decided_by` |
| `contract.escalated` | execution | E refuséiert Resultat enger Persoun iwwerginn gëtt | `code`, `message`, `rejected_output` |
| `guardrail.triggered` | execution | Eng Leitplank eppes fonnt huet oder net kontrolléiere konnt (31.7) | `guardrail_id`, `name`, `source`, `stage`, `check`, `action`, `categories`, `findings`, `tool`, `call_id`, `error`; ni den Text, dee fonnt gouf |
| `knowledge.retrieved` | execution | En Akteur Wëssensentréeë kritt | `entries` (ID, Typ, Titel, Status, Observatiounen) |
| `reasoning.recorded` | reasoning | En Akteur säi Rasonnement mellt | `plan`, `rationale`, `alternatives_considered`, `confidence` |
| `meta.recorded` | meta | De Motor eng Decisioun hëlt, déi an 9.2 opgezielt ass | `subject`, `decision`, `rationale` |

All Versuch vun enger Aktivitéit ass agerummt: een `activity.started`, da genee eent vun `activity.completed` oder `activity.failed`, mat der selwechter Nummer `attempt`.

### 9.4 Payloads

Inputen an Outpute vun Aktivitéite kënne sensibel sinn. E Motor MUSS dräi Payload-Modi ënnerstëtzen a MUSS deen, deen ausgewielt gouf, op all `input`, `output`, Tool-`arguments`, Tool-`result` a Schreifzougrëff op e Kontext (`written`, 22.3) applizéieren, deen en am Journal festhält:

| Modus | De Journal enthält |
|---|---|
| `full` | De Wäert |
| `hash` | `{ "sha256": "<hex>" }`, de SHA-256 vum kanoneschen JSON vum Wäert |
| `none` | Näischt |

Am kanoneschen JSON sinn d'Schlëssele vun Objeten op all Déift sortéiert, an et gëtt keen onbedeitende Leerraum, sou datt gläich Wäerter dee selwechten Hash ginn. Eegenschaften, déi fir de Motor reservéiert sinn (5.2), ginn net als Payload am Journal festgehalen.

### 9.5 Austausch a Streaming

D'Austauschformat fir e Journal ass JSON Lines: een Evenement pro Linn, an der Reiefolleg vun `seq`, an engem Fichier mam Numm `<run_id>.journal.jsonl`.

E Motor, dee Journaler iwwer HTTP zur Verfügung stellt, SOLL se als Server-Sent Events ubidden, mat der SSE-`id` op `seq` an dem SSE-`event` op `type` gesat, an SOLL vun engem Header `Last-Event-ID` aus weidermaachen, fir datt e Client, dee sech nei verbënnt, näischt verpasst.

## 10. Resilienz

### 10.1 Neiversuch

Eng Aktivitéit KANN eng Richtlinn `retry` deklaréieren. E Motor KANN och mat enger Standardrichtlinn fir Aktivitéite konfiguréiert ginn, déi keng deklaréieren. Ouni déi eng oder déi aner gëtt eng Aktivitéit eemol ausgefouert.

| Feld | Standard | Bedeitung |
|---|---|---|
| `max_attempts` | 1 | Erlaabt Ausféierungen, wann den Akteur e Feeler ausléist, déi éischt abegraff |
| `initial_delay` | `PT1S` | Waardezäit virum zweete Versuch |
| `backoff_multiplier` | 2 | Faktor, deen no all feelgeschloene Versuch op d'Waardezäit applizéiert gëtt |
| `max_delay` | `PT30S` | Uewergrenz fir d'Waardezäit |
| `jitter` | true | All Waardezäit zoufälleg ëm bis zu 25 % variéieren |
| `non_retryable_errors` | kuckt hei ënnen | Feelercoden, déi d'Aktivitéit direkt beenden |

Wann e Versuch e Feeler ausléist, probéiert de Motor nach eng Kéier, wann et nach Versich gëtt an de Feeler nach eng Kéier probéiert ka ginn. D'Waardezäit virum Versuch *n* + 1 ass `min(initial_delay × backoff_multiplier^(n−1), max_delay)`.

E Feeler KANN e `code` droen. E Feeler gëtt net nach eng Kéier probéiert, wa säi Code an `non_retryable_errors` steet, wat als Standard `VALIDATION_ERROR`, `AUTHENTICATION_ERROR`, `PERMISSION_DENIED` an `NOT_FOUND` ass. E Motor DÄERF NET doriwwer entscheeden, ob e Feeler nach eng Kéier probéiert gëtt, andeems en Text an der Feelermeldung vergläicht.

Verschidde Feeler widderhuele sech bei all Versuch genee esou, egal wat d'Neiversuchsrichtlinn seet. E Motor DÄERF e Feeler NET nach eng Kéier probéieren, deem säi Code ee vun dëse **permanente Coden** ass:

| Code | Firwat bei all Versuch dee selwechte Feeler kënnt | Sektioun |
|---|---|---|
| `VERIFICATION_FAILED`, `CONTRACT_VIOLATION` | D'Resultat gouf beuerteelt; en neie Versuch gëtt vun der Verifikatioun an dem Kontrakt gereegelt, net vun `retry` | 7.4, 11.5 |
| `NO_ROUTE` | Fir dës Date geet keng Kant vum Knuet aus | 5.4 |
| `SLA_BREACH` | Déi versprach Zäit ass ofgelaf | 23.3 |
| `CONTEXT_MISSING`, `CONTEXT_ACCESS_DENIED`, `CONTEXT_INVALID`, `CONTEXT_NOT_FOUND` | D'Bindunge vun der Aktivitéit oder de Wäert vum Kontext si falsch | 22.2, 22.3 |
| `PERMISSION_DENIED` | Den Deployment léisst näischt dësen Host erreechen oder dëst Programm lafen | 17.4, 28.2 |
| `AGENT_UNSUPPORTED` | Den Agent bitt keen Interface, deen dëse Motor schwätzt | 28.2 |
| `FORBIDDEN` | D'Richtlinn refuséiert dësem Principal dës Aktioun | 30.5 |
| `GUARDRAIL_BLOCKED`, `GUARDRAIL_ERROR` | Eng Leitplank huet de Wäert gestoppt, oder konnt en net kontrolléieren an huet am Zweiwel refuséiert | 31.5 |
| `SUBWORKFLOW_NOT_FOUND`, `SUBWORKFLOW_DEPTH_EXCEEDED` | Den opgeruffene Workflow ass net registréiert, oder den Opruff ass ze déif verschachtelt | 24.1 |
| `TOKEN_LIMIT_EXCEEDED` | Den Duerchlaf hätt méi Tokens amgaang, wéi de Motor erlaabt | 13.1 |

En Ënnerduerchlaf, dee wéinst engem permanente Code feelgeschloen ass, oder wéinst engem Code, deen d'`non_retryable_errors` vun der opruffender Aktivitéit opzielen, beent seng opruffend Aktivitéit direkt (24.3).

Den Neiversuch gëllt fir Feeler. E refuséierten Output gëtt vun der Verifikatiounsrichtlinn gereegelt (7.4), net vun `retry`.

### 10.2 Dead Letters

Wann eng Aktivitéit mat enger Neiversuchsrichtlinn hir Versich opbraucht, MUSS de Motor `activity.dead_lettered` opzeechnen an den Token, seng Daten an de leschte Feeler fir d'Inspektioun an d'manuell Léisung zougänglech halen. Den Token ass `failed`.

### 10.3 Checkpoints an Erhuelung

E Motor op der Stuf `resilient` MUSS den Zoustand vun engem Duerchlaf no all Schrëtt persistent späichere kënnen an den Duerchlaf vun deem Zoustand aus an engem anere Prozess weiderféiere kënnen. De weidergefouerten Duerchlaf behält seng `run_id`, a säi Journal geet bei der nächster `seq` mat engem Evenement `run.resumed` weider.

En Token, deen `active` war, wéi de Checkpoint gemaach gouf, féiert seng aktuell Aktivitéit nach eng Kéier aus. Aktivitéite ginn dofir **mindestens eemol** ausgefouert.

### 10.4 Idempotenz

Fir datt eng Ausféierung „mindestens eemol“ sécher ass, MUSS de Motor all Ausféierung en Idempotenzschlëssel matginn, dee fir all Versuch vum selwechte Besuch vun engem Token bei enger Aktivitéit d'selwecht ass, och fir Versich no enger Erhuelung, a fir all anere Besuch anescht. Akteure mat Niewewierkunge SOLLEN e benotzen, fir Duplikater ze vermeiden. De Referenzmotor gëtt en als `_idempotency_key` mat, mat der Nummer vum Versuch als `_attempt`.

## 11. Resultatskontrakter

E KI-Agent kann all Kéier, wann e leeft, en anere Wee bei säi Resultat huelen. E Resultatskontrakt seet, wat iwwer d'Resultat muss wouer sinn, egal wéi de Wee ass. Sou mécht AWA Resultater virausseebar, ouni d'Strategie anzeschränken.

### 11.1 D'Resultat

D'**Resultat** vun enger Aktivitéit ass de Wäert vun der Eegenschaft `output` vun hirem Resultatobjet, wann dat e JSON-Objet ass; soss ass et de Resultatobjet selwer, ouni d'Eegenschaften, déi fir de Motor reservéiert sinn. Kontrakter a Verifikatioun gëllen allebéid fir d'Resultat.

### 11.2 Bedéngungen

Eng Aktivitéit KANN en `outcome_contract` droen:

| Bedéngung | Bedeitung |
|---|---|
| `output_schema` | E JSON Schema (2020-12), géint dat d'Resultat muss validéieren |
| `postconditions` | Benannt Konditiounsausdréck (Sektioun 6), vun deenen all eenzelen iwwer d'Resultat muss wouer sinn |
| `budgets` | Limitten op dat, wat d'Aktivitéit verbrauche kann (11.4) |
| `on_violation` | `fail` (Standard) oder `escalate_human` (11.5) |

D'Préiwung vun `output_schema` a `postconditions` MUSS deterministesch sinn: dat selwecht Resultat gëtt ëmmer dat selwecht Ergebnis. Eng Nobedéngung, déi kee gültegen Ausdrock ass, gëtt bei der Validatioun refuséiert (4.3).

### 11.3 Reiefolleg vun de Préiwungen

Fir all Versuch, deen zréckkënnt, MUSS e Motor an dëser Reiefolleg préiwen a bei der éischter Refus stoe bleiwen:

1. **Kontrakt**: `output_schema`, dann `postconditions`, dann `budgets.max_tokens`. Deterministesch a gratis.
2. **Verifikatioun** (Sektioun 7), wann d'Aktivitéit eng Richtlinn huet. Kann e Modell opruffen.

Leitplanken um Kontrollpunkt `output` (31.3) lafe virum Schrëtt 1, bei all Versuch, deen zréckkënnt; de Kontrakt an d'Verifikatioun gesinn den Output esou, wéi se e gelooss hunn, a gesinn ni een, dee se blockéiert hunn.

E Resultat gëtt nëmmen akzeptéiert, wann all Préiwung, déi zoutrëfft, bestanen ass. Wann de Kontrakt e Resultat refuséiert, den Akteur `ai_agent` ass an et nach Versich bannent `budgets.max_attempts` gëtt (Standard 3), féiert de Motor d'Aktivitéit nach eng Kéier aus, mat de verletzte Bedéngungen als Feedback. Aner Akteurstype ginn net nach eng Kéier ausgefouert.

### 11.4 Budgeten

| Budget | Bedeitung | Wann en iwwerschratt gëtt |
|---|---|---|
| `max_attempts` | Maximal Zuel vun Ausféierunge vum Akteur bei engem Besuch, **aus egal wéi engem Grond**: Feeler, Kontraktverletzungen an net bestane Verifikatiounen zesummen | Et gëtt kee weidere Versuch |
| `max_duration` | Längst Dauer, déi een eenzege Versuch dauere kann | De Versuch schléit mam Feelercode `TIMEOUT` feel, deen ënnert der Neiversuchsrichtlinn nach eng Kéier probéiert ka ginn |
| `max_tokens` | Maximal Zuel vu Modell-Tokens, Input plus Output, déi de Besuch verbrauche kann, d'Tokens vum Riichter matgezielt | D'Resultat gëtt refuséiert an net nach eng Kéier probéiert |
| `max_tool_calls` | Maximal Zuel vun Tool-Opriff an engem Versuch (Standard 16) | Weider Opriff gi refuséiert; en Agent, deen ouni se net fäerdeg gëtt, léisst de Versuch mat `TOOL_BUDGET_EXCEEDED` feelschloen |

`max_attempts` huet Virrang virun all méi héijer Limit an `retry` oder `verification`. E Motor kann Aarbecht, där hir Zäit ofgelaf ass, net ëmmer ofbriechen; en MUSS e Resultat ignoréieren, dat nom Timeout ukënnt.

### 11.5 Eskalatioun

Wann e Resultat refuséiert gëtt, vum Kontrakt oder vun der Verifikatioun, a keen automatesche Versuch méi iwwreg ass:

- Mat `on_violation: "fail"` schléit d'Aktivitéit mam Feelercode `CONTRACT_VIOLATION` oder `VERIFICATION_FAILED` feel.
- Mat `on_violation: "escalate_human"` iwwergëtt de Motor d'Aktivitéit enger Persoun, zesumme mam refuséierte Resultat an de Grënn, an zeechent `contract.escalated` op. Den Token waart (5.6), bis d'Persoun decidéiert.

Eng mënschlech Decisioun gëtt net vun engem Modell nei verifizéiert, mä `output_schema` a `postconditions` banne se nach ëmmer: e mënschlecht Resultat, dat se verletzt, léisst d'Aktivitéit feelschloen. Dat selwecht gëllt fir all Aktivitéit, déi vun engem Akteur `human` ausgefouert gëtt an e Kontrakt dréit.

E Motor, deen net op eng Persoun waarde kann, MUSS d'Aktivitéit feelschloe loossen. Eng oppen Aufgab ass keng Äntwert.

## 12. Modellbindung

E Workflow-Dokument nennt Modeller per **Referenz** an hänkt ni vun der API vun engem Hiersteller of. De Motor léist all Referenz op e Provider op, wann den Duerchlaf ausgefouert gëtt.

### 12.1 Modellreferenzen

Eng Modellreferenz steet iwwerall do, wou en Dokument e Modell nennt (`role.ai_model_config.model_id`, `verification.judge_model_id`). Si huet eng vun dräi Formen, déi an dëser Reiefolleg probéiert ginn:

| Form | Bedeitung |
|---|---|
| `tier:<name>` | Eng Fäegkeetsstuf, déi den Deployment op e Modell ofbild |
| `<provider>:<model>` | E bestëmmte Modell vun engem Provider, dee beim Motor registréiert ass |
| `<model>` | E Modell vum Standard-Provider vum Motor |

Den Deel virum éischten Doppelpunkt gëtt nëmmen als Provider behandelt, wann e Provider ënnert deem Numm registréiert ass; soss ass de ganze String en Numm vun engem Modell.

### 12.2 Stufen

Portabel Dokumenter SOLLE Stufen amplaz vun Nimm vu Modeller vun engem Hiersteller benotzen. All Deployment SOLL dës dräi ofbilden:

| Stuf | Geduecht fir |
|---|---|
| `tier:reasoning` | Planung an Aarbecht a méi Schrëtt, bei där d'Qualitéit am meeschten zielt |
| `tier:balanced` | Allgemeng Aarbecht |
| `tier:fast` | Einfach Aarbecht a groussem Volume, wéi Klassifikatioun a Beuerteelung |

En Deployment KANN weider Stufen definéieren. Eng Stuf MUSS op e Modell ofgebilt ginn, net op eng aner Stuf.

### 12.3 Opléisung

Wann e KI-Agent eng Aktivitéit ausféiert, ass d'Modellreferenz, an dëser Reiefolleg: déi, déi d'Roll vun der Aktivitéit nennt; soss de Standard vum Motor. Fir e Riichter ass et d'`judge_model_id` vun der Richtlinn; soss de Standard vum Motor.

De Standard vum Motor ass d'Konfiguratioun vum Deployment: d'Referenzimplementatioune liesen en aus enger eenzeger Astellung (`default_ai_model_id`, iwwerschriwwe vun `AWA_DEFAULT_AI_MODEL_ID`). En Deployment bild d'Standardstufen (`reasoning`, `balanced`, `fast`) op Modeller of; eng Standardstuf, déi en net ofbild, KANN eng Zouuerdnung kréien, déi d'Implementatioun fir déi registréiert Provider dokumentéiert (d'Referenzimplementatioune benotze publizéiert Virastellunge fir d'Provider, déi se kennen, an op aner Plazen de Standardmodell vum Standard-Provider). Egal wéi eng Zouuerdnung gegollt huet, gëtt se vu `model_selection` opgezeechent.

Eng Referenz, déi sech net opléise léisst (eng Stuf ouni Zouuerdnung oder kee Provider), ass e Feeler mam Code `VALIDATION_ERROR`. E Motor DÄERF NET stëllschweigend en anere Modell asetzen. Un engem Decisiounsknuet ass de Feeler eng Stëmm, déi net ofgi ka ginn: si ass ongülteg (16.3), also fält d'Decisioun op hir Standardkant zréck oder schléit mat `NO_ROUTE` feel.

De Motor MUSS all Opléisung als Evenement `meta.recorded` mam Sujet `model_selection` am Journal festhalen, mam Provider, dem Modell, der Stuf, wann eng benotzt gouf, a firwat dës Referenz gegollt huet.

### 12.4 Provider

E Provider ass en Adapter tëscht der vereenheetlechter Ufro vum Motor an dem Interface vun engem Hiersteller oder enger Lafzäitëmgéigend. D'vereenheetlecht Ufro dréit en Numm vun engem Modell, e Gespréich (System-, Benotzer-, Assistent- an Tool-Bäiträg), optional d'Tools, déi de Modell opruffe kann, ob eng JSON-Äntwert gewënscht ass, an d'Astellunge fir d'Sampling. Déi vereenheetlecht Äntwert dréit Text, all Tool-Opriff, déi de Modell ufrot, an d'Zuel vun den Input- an Output-Tokens.

En Adapter KANN mat enger Äntwert opak Fortsetzungsdaten zréckginn. Deen, deen opruff, MUSS se onverännert am Assistent-Bäitrag zréckginn, wann en d'Gespréich weiderféiert. Sou iwwerliewen Daten, déi spezifesch fir en Hiersteller sinn an déi e Modell zréckkréie muss (zum Beispill Ënnerschrëften, déi u seng Tool-Opriff gehaange sinn), ouni datt de Motor eppes dovu wësse muss.

E Provider deklaréiert, ob en Tools opruffe kann.

De Referenz-SDK liwwert dës Adapteren an akzeptéiert anerer iwwer `model_providers`:

| Provider | Erreecht | Tools |
|---|---|---|
| `google` | Google Gemini | jo |
| `openai` | OpenAI, iwwer d'Responses API | jo |
| OpenAI-kompatibel | All Server, deen `chat/completions` ubitt: gehost Gateways an déi üblech Weeër, fir Open-Source-Modeller zur Verfügung ze stellen (Ollama, llama.cpp, vLLM, LM Studio, LocalAI) | jo, wann den zur Verfügung gestallte Modell se ënnerstëtzt |
| `ollama` | Open-Source-Modeller op engem lokalen Ollama | wéi uewen |
| `embedded` | E klengen Open-Source-Modell, deen am eegene Prozess vum Motor leeft | neen |

### 12.5 Routing

All Modellopriff ginn duerch een eenzege Router. Mat enger Modellreferenz an enger Ufro mécht de Router dat hei:

1. E lëscht d'Kandidaten op. Eng Stuf KANN op eng geuerdent Lëscht vu Modellreferenzen ofgebilt ginn; eng direkt Referenz huet ee Kandidat. Kandidaten, där hire Provider an dësem Deployment net registréiert ass, ginn ewechgelooss, sou datt déi selwecht Zouuerdnung vu Stufen Deploymente mat verschiddene Provider déngt.
2. E sprangt iwwer e Kandidat, deem säi Provider d'Ufro net bedénge kann: besonnesch een, dee keng Tools opruffe kann, wann d'Ufro Tools dréit.
3. E rifft den éischte Kandidat op, deen iwwreg bleift. Wann de Provider feelschléit, probéiert en deen nächsten. E probéiert keng weider Kandidaten, nodeems e Provider d'Ufro als ongülteg refuséiert huet, well d'Ufro fir si och ongülteg wier.
4. E schléit mam ganze Wee feel, wa kee Kandidat d'Ufro bedéngt huet.

Ëmmer wann de Wee eppes anescht wéi „den éischte Kandidat gouf benotzt“ war, MUSS de Motor en als Evenement `meta.recorded` mam Sujet `model_route` am Journal festhalen, mat all Kandidat, deen iwwersprongen gouf oder feelgeschloen ass, a firwat.

En Deployment, deen ouni säi Cloud-Provider muss weiderschaffe kënnen, bild all Stuf op eng Lëscht of, déi mat engem lokale Modell ophält, zum Beispill `fast: [google:…, ollama:…, embedded:default]`.

### 12.6 Open-Source- an agebett Modeller

E Motor MUSS sech nëmme mat Open-Source-Modeller benotze loossen, ouni datt e proprietäre Provider registréiert ass.

De Provider `embedded` leeft e klenge Modell am Prozess vum Motor: kee Server, kee Schlëssel, a keng Date verloossen d'Maschinn. De Referenz-SDK benotzt ONNX-Modeller iwwer Transformers.js (eng optional Ofhängegkeet), als Standard e Modell vun e puer honnert Millioune Parametere mat 4-Bit-Gewiichter, a ka Gewiichter aus engem lokale Verzeechnes lueden, fir ouni Netzzougang ze schaffen. En agebettene Modell hält e Workflow um Lafen, wa keen anere Modell erreechbar ass, a passt fir einfach Opriff a groussem Volume. E rifft keng Tools op, dofir wielt de Router en ni fir eng Ufro, déi Tools dréit.

Kleng Modeller halen e Format vun der Äntwert méi zouverlässeg an, wéi se beuerteelen. An de Miessunge vun der Referenzimplementatioun (`docs/embedded-models.md`) hu Modeller ënner enger Milliard Parameteren ëmmer eng gülteg Optioun zréckginn, an hunn net méi dacks richteg gewielt wéi den Zoufall. En Deployment SOLL en agebettene Modell dofir als lescht an eng Stuf setzen, an SOLL Decisiounen, déi esou e Modell hëlt, mat `min_confidence` an enger Standardkant kombinéieren, déi bei eng Persoun féiert (Sektioun 16).

### 12.7 Konformitéit

D'Stuf `routing` deckt 12.1, 12.2, 12.5 an d'Reegel vun 12.3 of, datt keen anere Modell agesat gëtt, do wou e Motor selwer e Modell opruff, dat heescht un engem Decisiounsknuet mat engem `decision_model` (Sektioun 16): déi dräi Forme vu Referenzen, Stufe mat geuerdente Kandidaten, de Fallback, d'Enn vun engem Wee, an d'Opzeechnungen `model_selection` a `model_route`. Hir Testfäll sinn Ausféierungstestfäll (Annex A), där hire gescripte `model` méi Provider an d'Zouuerdnung vun de Stufe beschreift. D'Routing vun den Opriff vun engem KI-Agent an engem Riichter (12.3), d'Iwwersprange vun engem Provider, dee keng Tools opruffe kann, an d'Adaptere vun 12.4 an 12.6 gi vun `sdk/typescript/tests/router_tools_decisions.test.ts` an `contract_models.test.ts` festgeluecht.

## 13. Flosssteierung

### 13.1 Parallel Verzweigung

Wann d'Routing (5.4) méi Kanten ouni Konditioun auswielt, verzweigt sech den Token. Den Token follegt der éischter ausgewielter Kant an der Reiefolleg vum Dokument. Fir all weider Kant erstellt de Motor en neien Token, deem säin `parent_token_id` den urspréngleche Token ass an deem seng Daten eng Kopie vun deene vum urspréngleche sinn. Vun do un huet all Token seng eegen Daten.

Tokens op parallele Zweige kommen zur selwechter Zäit weider. D'Reiefolleg, an där Aktivitéiten op verschiddene Zweigen ausgefouert ginn, ass net spezifizéiert.

**Grenz.** E Motor begrenzt d'Tokens vun engem Duerchlaf, déi nach amgaang sinn (`active`, `waiting` oder `joining`): 1000, ausser den Deployment setzt eng aner Grenz (`limits.tokens`). Eng Verzweigung, déi den Duerchlaf iwwer dës Grenz géif bréngen, erstellt keen Token: Den Token, dee sech géif verzweigen, schléit mat `TOKEN_LIMIT_EXCEEDED` feel. Ouni dës Grenz verduebelt eng Schleif, déi sech parallel verzweigt, hir Tokens bei all Duerchgang, bis den Host keen Erënnerungsspäicher méi huet.

### 13.2 Zesummeféierung

Eng Aktivitéit oder en Evenement huet e Modus `join`, dee seet, wat geschitt, wa se méi wéi eng erakommend Kant huet:

| `join` | Verhalen |
|---|---|
| `any` (Standard) | All Token, deen ukënnt, féiert de Knuet aus. E Knuet, deen zwee Tokens erreechen, gëtt zweemol ausgefouert. |
| `all` | De Motor waart, bis iwwer **all** erakommend Kant en Token ukomm ass, féiert dës Tokens zu engem eenzegen zesummen a féiert de Knuet eemol aus. |

Mat `all` ass en Token, deen ukënnt, `joining`. Wann all erakommend Kant en Token geliwwert huet:

- D'Date vun den Tokens ginn Eegenschaft fir Eegenschaft zesummegefouert, an der Reiefolleg vun den erakommende Kanten am Dokument. Bei engem Konflikt gëllt de Wäert vun der spéiderer Kant. D'Opzeechnung pro Aktivitéit ënner `activities` (5.2) gëtt och zesummegefouert, sou datt d'Resultat vu kengem Zweig verluer geet.
- Een Token geet mat den zesummegefouerten Date weider. Déi aner ginn `joined`.

Wa keen Token `active` oder `waiting` ass, während verschiddener `joining` sinn, kann d'Zesummeféierung ni ofgeschloss ginn. De Motor MUSS dës Tokens mam Feelercode `JOIN_DEADLOCK` feelschloe loossen; en DÄERF NET onbegrenzt waarden. Eng Zesummeféierung `all` no enger exklusiver Wiel ass e Modelléierungsfeeler, deen dës Reegel zu engem siichtbare Feeler mécht.

### 13.3 Feeler mat parallele Zweigen

Wann en Token feelschléit, MUSS de Motor all Token annuléieren, deen `active`, `waiting` oder `joining` ass, an `token.cancelled` opzeechnen. Aarbecht, déi um Moment vum Feeler op anere Zweigen amgaang ass, dierf hir aktuell Aktivitéit fäerdeg maachen; hir Tokens ginn duerno annuléiert a ginn net weider.

### 13.4 Evenementer

En Token un engem Evenementsknuet gëtt no dem `event_type` vum Evenement behandelt:

| `event_type` | Verhalen |
|---|---|
| `start`, `intermediate` | Den Token gëtt weidergeroutt (5.4) |
| `end` | Den Token ass `completed` |
| `timer` | Den Token gëtt fir eng Dauer zréckgehalen, da weidergeroutt (13.5) |
| `message`, `signal` | E Geschäftsevenement gëtt publizéiert, oder den Token gëtt zréckgehalen, bis eent ukënnt (Sektioun 18) |
| all aneren | Den Token ass `failed` mam Feelercode `UNSUPPORTED_EVENT` |

E Motor DÄERF NET en Token duerch en Evenement loossen, dat en net implementéiert. D'Evenementer `conditional` an `error` si fir eng zukünfteg Versioun reservéiert.

### 13.5 Timer

En Timer-Evenement huet eng `event_definition.duration`, eng Dauer no ISO 8601 a Wochen, Deeg, Stonnen, Minutten a Sekonnen. Joren a Méint sinn net erlaabt, well se keng fix Längt hunn. Eng ongülteg Dauer gëtt bei der Validatioun mam Feelercode `invalid_timer` refuséiert.

Wann en Token en Timer erreecht, zeechent de Motor d'Frist op (`timer.started`, mat `due_at`) a späichert se persistent, ier e waart. Wann d'Frist ofgelaf ass, zeechent en `timer.fired` op a routt den Token. En Duerchlaf, deen erëmhiergestallt gëtt (10.3), während en Timer leeft, waart nëmmen nach déi verbleiwend Zäit; den Timer fänkt net nei un.

### 13.6 Kompensatioun

Eng Aktivitéit KANN e **Kompensatiounshandler** nennen: eng aner Aktivitéit, an `compensation.activity_id`, déi hir Wierkung réckgängeg mécht. En Handler steet ausserhalb vum normale Flux: en DÄERF NET d'Zil vun iergendenger Kant sinn (Feelercode `invalid_compensation`), an en Duerchlaf fänkt ni bei engem un.

Wann en Duerchlaf feelschléit, MUSS de Motor, ier en `run.failed` opzeechent, all Aktivitéit kompenséieren, déi am Duerchlaf ofgeschloss gouf an en Handler nennt:

- D'Handler ginn een nom aneren ausgefouert, an ëmgedréinter Reiefolleg vum Ofschloss vun den Aktivitéiten, déi se réckgängeg maachen.
- En Handler kritt den Output vun der Aktivitéit, déi e réckgängeg mécht, an eng Beschreiwung vum Feeler. E kritt en Idempotenzschlëssel (10.4), fir datt e sécher widderholl ka ginn.
- En Handler, deen e Feeler ausléist, gëtt als `activity.compensation_failed` opgezeechent; déi aner Handler ginn trotzdeem ausgefouert.
- En Handler rifft d'Tools op, déi en deklaréiert, sou wéi e Versuch vun enger Aktivitéit et mécht (17.3), als Versuch 1. Iwwer seng Opriff gëtt net ënnert enger Autorisatiounsrichtlinn entscheet (30.4), mä d'Leitplanke vun de Kontrollpunkten `tool_call` an `tool_result` (31.3) gëlle fir si wéi fir d'Opriff vun all Aktivitéit, vum Deployment, vum Workflow, vun der Roll vum Handler, vum Handler a vum Tool, an all eenzel, déi agräift, gëtt als `guardrail.triggered` opgezeechent. D'Kontrollpunkten `input` an `output` gëlle fir en Handler net.
- D'Verbindungen, déi seng Opriff opmaachen (17.7, 17.8), ginn zougemaach, wann d'Kompensatioun eriwwer ass, egal ob d'Handler Erfolleg haten oder net.

`run.failed` dréit `compensation.attempted` a `compensation.succeeded`. En Duerchlaf, bei deem dës sech ënnerscheeden, brauch d'Opmierksamkeet vun enger Persoun: verschidde Wierkunge goufen net réckgängeg gemaach.

D'Kompensatioun ännert de Status vum Duerchlaf net. E kompenséierten Duerchlaf ass ëmmer nach `failed`.

## 14. En Duerchlaf erklären

Zwee Artefakte ginn aus enger Workflow-Definitioun an dem Journal vun engem Duerchlaf ofgeleet. Béid si reng Funktioune vun dësen zwee Inputen: eng Implementatioun DÄERF NET iergendeppes anescht konsultéieren, an déi selwecht Inputen MUSSEN dat selwecht Resultat ginn.

### 14.1 Rezept

E **Rezept** ass en Dokument, dat erkläert, wéi een de Workflow vun Null op baut a wat een Duerchlaf dovu gemaach huet. Et ass d'Runbook vum Duerchlaf, zesummegefaasst. E Rezept MUSS, an dëser Reiefolleg, enthalen:

| Sektioun | Inhalt |
|---|---|
| 1. Wat dëse Workflow erreecht | Den Zweck vum Workflow, a fir den Duerchlaf säi Resultat, seng Dauer, seng Versich, Tokens a Käschten |
| 2. Wat Dir braucht, ier Dir ufänkt | Rollen an Akteurstypen; all Modellreferenz a wat doraus opgeléist gouf; Tools, Programmer a Skills; gedeelt Kontexter; Zougrëffsrechter; d'Konformitéitsstufen, déi de Motor muss reklaméieren |
| 3. Baut en, Schrëtt fir Schrëtt | All Knuet. D'Kniet, déi den Duerchlaf erreecht huet, kommen als éischt, an der Reiefolleg, an där se erreecht goufen; déi aner kommen duerno, als net erreecht markéiert. Fir all Aktivitéit: hiren Zweck an hir Prozedur, hire Resultatskontrakt, d'Akzeptanzkritären, d'Neiversuchsrichtlinn, d'Kompensatioun an déi erausgoend Weeër. Dann, wat den Duerchlaf do gemaach huet: all Versuch mat sengem Resultat, de gemellte Plang vum Akteur, seng Begrënnung an déi verworfen Alternativen, d'Resultater vum Kontrakt a vun der Verifikatioun, an all Decisioun vum Motor mat hirer Begrënnung |
| 4. De Flux verkabelen | All Kant mat der Konditioun, ënnert där se geholl gëtt, an ob den Duerchlaf se geholl huet |
| 5. Wat dësen Duerchlaf geléiert huet | All refuséierten oder feelgeschloene Versuch a wéi e geléist gouf; Kompensatiounen; Annulatiounen; d'Ursaach vum Feeler, wann den Duerchlaf feelgeschloen ass |
| 6. Kontrolléiert Äre Bau | Wéi een en Nobau validéiert, lafe léisst a mat dësem Duerchlaf vergläicht |
| Anhang | Déi komplett Workflow-Definitioun |

Mam Anhang geet e Rezept eleng duer, fir de Workflow ze rekonstruéieren. Eng Implementatioun KANN erlaben, datt den Anhang an d'Beispiller vu Payloads ewechgelooss ginn, fir Rezepter, déi keng Daten droen dierfen.

D'Rezept seet, wat den Akteur als säi Rasonnement **gemellt** huet (9.2). Et DÄERF dëse Bericht NET als verifizéiert Darstellung dovu presentéieren, wéi e Modell seng Äntwert berechent huet.

D'Referenzimplementatioun schreift Rezepter a Markdown: `awa recipe <workflow> <journal>`.

### 14.2 Nospillen

E **Replay** weist en Duerchlaf visuell a léisst eng Persoun sech duerch e beweegen. Eng Implementatioun vum Replay MUSS:

- dat, wat se op der Positioun *p* weist, eleng aus den Evenementer 1 bis *p* vum Journal ofleeden, sou datt Réckwärts-, Virwärtsgoen oder direkt Sprangen op eng Positioun fir déi selwecht Positioun dat selwecht Bild weist;
- fir all Knuet weisen, ob en net erreecht gouf, leeft, waart oder nach eng Kéier probéiert gëtt, fäerdeg ass, feelgeschloen ass oder kompenséiert gouf;
- weisen, wéi eng Kanten d'Tokens geholl hunn, a wou all lafenden Token ass;
- der Persoun erlaben, Evenement fir Evenement an déi zwou Richtungen ze goen, direkt op all Evenement ze sprangen an den Duerchlaf duerchgoend ofzespillen;
- der Persoun erlaben, all Knuet ze inspizéieren: seng Definitioun, an all Versuch, deen do gemaach gouf, mat sengem Rasonnement, senge Préiwungen an den Decisioune vum Motor bis zur aktueller Positioun;
- déi dräi Trace-Niveauen (9.2) ënnerscheeden.

E Replay, deen en Duerchlaf verfollegt, deen nach amgaang ass, SOLL de Journal als Server-Sent Events liesen (9.5).

D'Referenzimplementatioun ass `tools/visualization/replay.html`.

## 15. Wëssen

All Duerchlaf léiert eppes: eng Approche, déi akzeptéiert gouf, e Feeler a wat e korrigéiert huet, e Wee, deen eng Decisioun geholl huet, eng Ursaach vun engem Feeler. D'Wëssensschicht hält dat fest, sou datt den honnertsten Duerchlaf besser informéiert ass wéi den éischten. Hiren Design baut op véier Reegelen: Wësse gëtt **aus dem Journal destilléiert**, et **häuft sech op**, et ass **op seng Beleeër zréckzeféieren**, an et erreecht Akteuren eréischt, **nodeems eng Persoun et nogekuckt huet**.

### 15.1 Entréeën

Eng Wëssensentrée huet:

| Feld | Bedeitung |
|---|---|
| `id` | Hire Pfad an engem Bundle, ouni `.md`, zum Beispill `strategies/claims-assess-damage` |
| `type` | `strategy`, `failure_pattern`, `decision_precedent` oder `lesson` |
| `title`, `description`, `tags` | Fir Mënschen a fir d'Sich |
| `scope` | De Workflow, an de Knuet, ëm deen et an der Entrée geet |
| `status` | `draft`, `reviewed` oder `deprecated` |
| `observations` | D'Zuel vun den Duerchleef, déi Beleeër bäigedroen hunn |
| `counts` | Zieler, déi sech iwwer d'Duerchleef ewech addéieren |
| `latest` | Fakten aus dem leschten Duerchlaf, dee bäigedroen huet |
| `sources` | Fir all Duerchlaf, dee bäigedroen huet: seng `run_id` an d'`seq` vun all benotzt Evenement vum Journal |
| `reviewed_by`, `reviewed_at`, `superseded_by` | Iwwerpréiwung an Ersatz |

| Typ | Destilléiert aus | Seet engem Akteur oder engem Designer |
|---|---|---|
| `strategy` | Dem Rasonnement, dat mat engem **akzeptéierte** Resultat gemellt gouf | Eng Approche, déi fir dës Aktivitéit funktionéiert huet, a wéi dacks se op Anhieb akzeptéiert gëtt |
| `failure_pattern` | Engem refuséierten oder feelerhafte Versuch, mat de Bedéngungen oder Kritären, déi en net erfëllt huet | Wat hei schif geet, wéi dacks, a wat et geléist huet |
| `decision_precedent` | Enger Evaluatioun vun enger Decisioun | Wéi eng Inputen op wéi eng Reegel gepasst hunn a wouhinner se geroutt goufen |
| `lesson` | Engem feelgeschloenen Duerchlaf | Wou a firwat Duerchleef vun dësem Workflow feelschloen, an ob hir Wierkunge réckgängeg gemaach goufen |

### 15.2 Destillatioun

D'Destillatioun leet Kandidatentréeën aus dem Journal vun engem Duerchlaf of. Si MUSS deterministesch sinn an DÄERF NET e Modell opruffen: dee selwechte Journal gëtt ëmmer déi selwecht Kandidaten. All Kandidat MUSS d'Evenementer vum Journal zitéieren, aus deenen en ofgeleet gouf.

D'`id` vun engem Kandidat gëtt aus deem ofgeleet, ëm wat et geet (de Workflow, de Knuet, a bei engem Feeler d'Bedéngungen oder de Feeler, déi e charakteriséieren), net aus dem Duerchlaf. Zwee Duerchleef, déi dat selwecht Muster weisen, produzéieren dofir déi selwecht `id`.

### 15.3 Ophäufen

En Duerchlaf an eng Wëssensbasis opzehuelen MUSS:

- all Kandidat, deem seng `id` nei ass, als `draft` erstellen;
- fir all Kandidat, deem seng `id` existéiert: seng `counts` zu deene vun der Entrée addéieren, `latest` ersetzen, den Duerchlaf bei `sources` bäifügen an `observations` ëm een eropsetzen;
- de `status` vun der Entrée onverännert loossen, sou datt nogekuckt Wëssen nogekuckt bleift, wärend Beleeër dobäikommen;
- idempotent sinn: en Duerchlaf opzehuelen, dee schonn opgeholl gouf, ännert näischt.

### 15.4 Iwwerpréiwung a Benotzung

Nëmmen eng Persoun mécht eng Entrée `reviewed`. Eng Implementatioun MUSS opzeechnen, wien a wéini.

Eng Aktivitéit freet mat enger Bindung `knowledge` no Wëssen:

| Feld | Standard | Bedeitung |
|---|---|---|
| `types` | `strategy`, `failure_pattern` | Gewënschten Entréetypen |
| `tags` | all | Nëmmen Entréeë mat mindestens engem vun dësen Tags |
| `max_entries` | 5 | Maximal Zuel vun Entréeën, déi ginn |
| `min_status` | `reviewed` | `draft` léisst och net nogekuckt Entréeën zou |

Wann esou eng Aktivitéit ausgefouert gëtt, gëtt de Motor dem Akteur déi passend Entréeën iwwer dës Aktivitéit, déi nogekuckt Entréeën als éischt an dann no `observations`, an zeechent `knowledge.retrieved` op, mat der Lëscht vun hinnen. E Motor DÄERF NET engem Akteur eng Entrée `deprecated` ginn, an DÄERF NET eng Entrée `draft` ginn, ausser d'Bindung setzt `min_status: draft`. Aktivitéiten ouni Bindung kréie kee Wëssen.

D'Wëssen informéiert d'Strategie vum Akteur. Et mécht de Resultatskontrakt ni méi lass (Sektioun 11): e Resultat, dat mat Wësse produzéiert gouf, gëtt genee esou gepréift wéi all anert.

### 15.5 Portabilitéit: Open Knowledge Format

Wësse gëtt als Bundle am Open Knowledge Format (OKF), Versioun 0.3, ausgetosch: e Verzeechnes vu Markdown-Fichiere mat YAML-Frontmatter, ee Konzept pro Fichier, dat all OKF-Konsument ouni AWA-Software liese kann. Eng Implementatioun MUSS eng Wëssensbasis als konforme Bundle exportéieren an esou ee importéiere kënnen.

| AWA | OKF |
|---|---|
| `id` vun der Entrée | De Pfad vum Konzept |
| `type` | `type`: `Strategy`, `Failure Pattern`, `Decision Precedent`, `Lesson` |
| `title`, `description`, `tags` | `title`, `description`, `tags` |
| `scope` | `resource`: `urn:awa:workflow:<workflow id>:node:<node id>` |
| `status` `draft` / `reviewed` / `deprecated` | `status` `draft` / `stable` / `deprecated` |
| `reviewed_by`, `reviewed_at` | `verified`: een Evenement mat `by: human:<reviewer>` an `at` |
| `updated_at` | `generated.at`, mat `generated.by: agent:awa-distiller` |
| `sources` | `sources`: eent pro Duerchlaf, `resource: urn:awa:run:<run id>` |
| `superseded_by` | `superseded_by`: de Pfad am Bundle vum Ersatz |
| Alles anescht | Erweiderungsschlësselen, déi `x-awa-<name>` heeschen |

De Bundle huet en `index.md` am Root, deem säi Frontmatter `okf_version: "0.3"` deklaréiert, en `index.md` pro Typverzeechnes, an e `log.md`, deen Erstellungen, Aktualiséierungen, Iwwerpréiwungen an Ofkënnegunge mam Datum opzeechent. De Markdown-Kierper vun all Konzept gëtt aus den Date vun der Entrée generéiert, sou datt e Lieser keng vun den Erweiderungsschlëssele brauch, fir en ze verstoen.

En Import MUSS Konzepter, déi vun AWA geschriwwe goufen, exakt erëmhierstellen, och wéi eng Duerchleef schonn opgeholl goufen. Konzepter, déi vun anere Produzente geschriwwe goufen, ginn als Entréeën importéiert, mat hirem Text erhalen; e friemt Konzept, deem säin OKF-Status feelt oder `stable` ass, gëtt als `reviewed` behandelt.

### 15.6 Konformitéit

D'Stuf `knowledge` deckt 15.1 bis 15.4 of. Si huet hir eegen Testfäll, a `spec/conformance/knowledge/` (Annex A): gescripte Duerchleef, d'Ophuele vun hire Journaler, Iwwerpréiwungen, a wat d'Wëssensbasis duerno enthält a wat d'Akteure kréien. Den Inhalt vu `counts` a `latest`, d'`tags` an `max_entries` vun enger Bindung an den Austausch am Open Knowledge Format (15.5) gi vun `sdk/typescript/tests/knowledge.test.ts` festgeluecht.

## 16. Decisioune vun engem Modell

Eng Decisiounstabell brauch all Fall am Viraus als Reegel. Verschiddent Routing hänkt vun engem Uerteel of, dat sech esou net schreiwe léisst. En Decisiounsknuet KANN dofir en `decision_model` droen, deen e Sproochmodell entscheede léisst. Fir datt d'Resultat virausseebar bleift, ass d'Fräiheet vum Modell op all Säit begrenzt: e wielt aus Optiounen, déi de Workflow opzielt, seng Äntwert gëtt validéiert, an alles anescht ass keng Decisioun.

### 16.1 Definitioun

| Feld | Standard | Bedeitung |
|---|---|---|
| `model` | Standard vum Motor | Modellreferenz (12.1). Decisioune sinn en natierlechen Asaz fir `tier:fast` a fir agebett Modeller |
| `instructions` | obligatoresch | Wéi entscheet gëtt, an natierlecher Sprooch |
| `options` | obligatoresch, mindestens 2 | Déi eenzeg méiglech Decisiounen. All eenzel huet eng `id`, eng `description`, wéini se zoutrëfft, an d'`output_edge_id`, déi se hëlt |
| `inputs` | all Token-Daten | D'Eegenschafte vun den Token-Daten, déi de Modell gewise kritt |
| `strategy` | `table_first`, wann de Knuet eng Tabell oder en externe Motor huet, soss `model` | Kuckt 16.2 |
| `output` | keen | Numm vun enger Eegenschaft vun den Token-Daten, déi d'ID vun der gewielter Optioun kritt, sou datt spéider Kniet se benotze kënnen |
| `min_confidence` | 0 | Eng Decisioun mat méi niddreger oder net uginner Sécherheet ass keng Decisioun |
| `votes` | 1 | Zuel vun onofhängege Stéchprouwen (16.3) |
| `temperature` | 0 bei enger Stëmm, 0,7 bei méi | Sampling-Temperatur |

En Decisiounsknuet huet eng `decision_table`, en `decision_model` oder béid. D'Kant vun all Optioun MUSS aus dem Knuet erausgoen, an d'IDe vun den Optiounen MUSSEN eendeiteg sinn (4.3).

### 16.2 Strategie

| Strategie | Verhalen |
|---|---|
| `table_first` | D'Tabell oder den externe Motor gëtt als éischt konsultéiert (5.5). Wa se entscheet, gëtt **kee Modell opgeruff**. Soss entscheet de Modell. |
| `model` | De Modell entscheet. Eng Tabell um Knuet gëtt ignoréiert. |

`table_first` hält all virausgesinne Fall deterministesch a gratis, a gëtt e Modellopruff nëmme fir de Rescht aus.

### 16.3 Entscheeden

De Motor freet de Modell, mat engem JSON-Objet ze äntweren, deen `option`, `confidence` (0 bis 1) an `rationale` enthält. De Modell gesäit den Numm an d'Beschreiwung vum Knuet, d'Instruktiounen, d'Optioune mat hire Beschreiwungen an déi ausgewielt Inputen. Soss näischt.

Eng Äntwert ass eng **gülteg Stëmm**, wa se genee eng ID vun enger Optioun nennt. Eng Äntwert, déi kee gültegen JSON ass, zielt trotzdeem, wa genee eng ID vun enger Optioun dran ze fannen ass, wat dacks esou ass, wéi kleng Modeller äntweren; esou eng Stëmm huet keng Sécherheet. Eng Äntwert, déi eng ID nennt, déi net ugebuede gouf, méi wéi eng ID oder keng, ass eng ongülteg Stëmm. E Modell, deen net erreecht ka ginn, gëtt eng ongülteg Stëmm of.

Mat `votes` iwwer 1 hëlt de Motor sou vill onofhängeg Stéchprouwen. D'Decisioun ass d'Optioun mat enger **strikter Majoritéit vun allen ofginne Stëmmen**, gülteg oder net. Hir Sécherheet ass de Moyen vun de Sécherheeten, déi hir Stëmmen uginn hunn.

Et gëtt **keng Decisioun**, wa keng Optioun eng strikt Majoritéit huet, oder wa `min_confidence` iwwer 0 läit an d'Sécherheet méi niddreg ass oder net ugi gouf.

### 16.4 Resultat an Opzeechnung

Bei enger Decisioun geet den Token laanscht d'Kant vun der Optioun. Bei kenger Decisioun geet e laanscht `default_output_edge_id`; wann de Knuet där keng huet, schléit den Token mat `NO_ROUTE` feel. E Motor DÄERF NET eng Optioun wielen, déi de Modell net op eng gülteg Aart gewielt huet.

`decision.evaluated` zeechent `method` op: `table`, `model`, `default` oder `none`. Fir e Knuet mat engem Modell zeechent en ausserdeem ënner `model` déi gewielt `option` op, d'`confidence`, `min_confidence`, all Stëmm (hir Optioun, Sécherheet, oder firwat se ongülteg war), de Verbrauch vun Tokens, an `no_decision_reason`, wann et keng Decisioun gouf. D'Begrënnung vum Modell gëtt als Evenement `reasoning.recorded` am Journal festgehalen, an de Modell, dee gedéngt huet, als Evenement `meta.recorded` mam Sujet `model_selection`.

## 17. Tools

En Tool ass eng Funktioun, déi en Akteur opruffe kann, während en eng Aktivitéit ausféiert: eppes nokucken, eppes berechnen, eppes ausléisen. AWA zeechent all Opruff op: wéi een Tool, wéini, mat wéi engen Argumenter, wat zréckkomm ass, an e Link op d'API, de Befeel oder d'Remote Procedure, déi wierklech gelaf ass.

### 17.1 Definitioun

Eng Aktivitéit lëscht hir Tools an `tools` op. D'Nimm vun den Tools MUSSE bannent der Aktivitéit eendeiteg sinn.

| Feld | Bedeitung |
|---|---|
| `name` | Den Numm, deen den Akteur opruff |
| `description` | Wat en Tool mécht a wéini en ze benotzen ass. Gëtt dem Modell matginn |
| `parameters` | JSON Schema vum Objet mat den Argumenter |
| `binding` | Wat leeft (17.2) |
| `documentation` | Wou d'Interface dohannert dokumentéiert ass, zum Beispill an engem OpenAPI-Dokument |
| `timeout` | Längst Dauer, déi en Opruff dauere kann (Standard `PT30S`) |
| `guardrails` | Leitplanken op all Opruff vum Tool, un de Kontrollpunkten `tool_call` an `tool_result` (Sektioun 31) |

### 17.2 Bindungen

| `kind` | Felder | Féiert aus | Link am Journal |
|---|---|---|---|
| `http` | `method`, `url`, `headers` | Eng HTTP-Ufro | Déi opgeléist URL, ouni hire Query-String |
| `command` | `command`, `args` | E Programm um Host vum Motor | `command:<program>` |
| `jsonrpc` | `endpoint`, `method` | En JSON-RPC-2.0-Opruff iwwer HTTP | `<endpoint>#<method>` |
| `grpc` | `endpoint`, `service`, `method` | E gRPC-Opruff | `grpc://<endpoint>/<service>/<method>` |
| `mcp` | `server`, `tool` | En Tool op engem Model-Context-Protocol-Server | `mcp://<server>/<tool>` |
| `function` | `name` | En Handler, dee beim Motor registréiert ass | `function:<name>` |

An der `url` an an all Element vun `args` gëtt `{name}` duerch d'Argument mat deem Numm ersat. Bei `http` ginn Argumenter, déi net an der URL benotzt ginn, bei `GET`, `DELETE` an `HEAD` als Query-Parameter geschéckt, a soss als JSON-Kierper. Bei `command` gëtt all Element vun `args` als genee een Argument weiderginn, an et ass keng Shell am Spill, sou datt den Inhalt vun engem Argument keng Befeeler bäifüge kann; wa keen Element en Argument benotzt, ginn d'Argumenter als JSON um Standard-Input matginn.

An den `headers` gëtt `{{secret:NAME}}` duerch e Geheimnis ersat, dat den Deployment liwwert. Headeren a Geheimnisser DÄERFEN NET am Journal festgehale ginn.

E Motor MUSS `http`, `jsonrpc`, `command` a `function` implementéieren. En SOLL `mcp` a `grpc` implementéieren, a wou en dat mécht, MUSS e sech verhalen, wéi 17.7 an 17.8 et soen. En Deployment KANN fir all Aart säin eegenen Executeur registréieren, deen dann dee vum Motor ersetzt. En Opruff vun enger Aart ouni Executeur schléit mat `VALIDATION_ERROR` feel.

### 17.3 Opruffen

Fir all Opruff MUSS de Motor, an dëser Reiefolleg:

1. En onbekannten Tool refuséieren (`UNKNOWN_TOOL`) an en Opruff iwwer `budgets.max_tool_calls` eraus (`TOOL_BUDGET_EXCEEDED`). All Opruff zielt fir de Budget, déi refuséiert abegraff.
2. D'Argumenter géint `parameters` validéieren an ongülteg refuséieren (`VALIDATION_ERROR`). Näischt leeft.
3. D'Berechtegunge vum Deployment applizéieren (17.4) an dat refuséieren, wat se verbidden (`PERMISSION_DENIED`). Ënnert enger Autorisatiounsrichtlinn duerno en Opruff refuséieren, deen de Principal, deen d'Aktivitéit ausféiert, net maache dierf (`FORBIDDEN`, 30.4).
4. `tool.invoked` opzeechnen.
5. D'Bindung lafe loossen, begrenzt duerch `timeout`.
6. `tool.completed` mam Resultat oder `tool.failed` mam Feeler opzeechnen.

Leitplanken (Sektioun 31) um Kontrollpunkt `tool_call` lafen tëscht de Schrëtt 1 an 2, an um Kontrollpunkt `tool_result` tëscht de Schrëtt 5 an 6.

En Opruff, dee feelschléit oder refuséiert gëtt, léisst d'Aktivitéit net eleng doduerch feelschloen. De Feeler gëtt dem Akteur als Resultat vum Opruff zréckginn, sou datt en Agent e liese kann an drop reagéiere kann. E gëtt esou oder esou am Journal festgehalen: `tool.failed` mat `invoked: false` fir en Opruff, dee refuséiert gouf, ier e gelaf ass.

Wann den Akteur e KI-Agent ass, gëtt de Motor dem Modell d'Nimm, d'Beschreiwungen an d'Parameter vun den Tools; léisst all Opruff, deen de Modell ufrot, duerch déi Schrëtt hei uewe lafen; gëtt dem Modell d'Resultater zréck; a widderhëlt dat, bis de Modell seng Äntwert gëtt. Aner Akteure ruffen d'Tools iwwer dee selwechte Runner op, sou datt hir Opriff op déi selwecht Aart opgezeechent ginn.

### 17.4 Berechtegungen

E Workflow-Dokument kann all URL an all Programm nennen. Wat wierklech lafe dierf, entscheet den Deployment:

- Bindungen `command` DÄERFEN NET lafen, ausser den Deployment erlaabt Befeeler, entweder all oder eng benannt Lëscht. Standard ass, keng z'erlaben.
- En Deployment KANN Bindungen `http` an `jsonrpc` op eng Lëscht vun Hosten aschränken.
- Bindungen `http` an `jsonrpc` erreechen nëmmen Adressen `http` an `https`. All anert Schema (e Fichier, eng Data-URL) gëtt mat `VALIDATION_ERROR` refuséiert, ier iwwerhaapt eppes opgeruff gëtt.
- Eng Weiderleedung ass en Opruff vun enger anerer Adress: all Etapp gëtt un d'Lëscht vun den Hoste gemooss, an eng Etapp op en Host, deen net drop steet, gëtt mat `PERMISSION_DENIED` refuséiert. Headeren, déi d'Bindung setzt an déi Geheimnisser droe kënnen, DÄERFEN NET un eng aner Origin weidergeschéckt ginn.
- E Motor MUSS begrenzen, wat en Opruff zréckginn dierf, an en Opruff feelschloe loossen, deem seng Äntwert méi grouss ass. D'Referenzgrenz ass 4 MiB, vum Deployment konfiguréierbar.
- Eng Bindung `mcp`, déi vum eegenen Executeur vum Motor ausgefouert gëtt, erreecht nëmmen e Server, deen den Deployment deklaréiert (17.7), iwwer säin Numm. Eng Bindung, déi en anere Server nennt, gëtt mat `PERMISSION_DENIED` refuséiert. E Server, deen de Motor als Programm start, ass un d'Reegel fir Bindungen `command` gebonnen, iwwer säi Programm: e start net, ausser den Deployment erlaabt Befeeler, all oder dee bestëmmten. E Server, deen iwwer HTTP erreecht gëtt, ass un d'Lëscht vun den Hoste gebonnen, Weiderleedungen abegraff, sou wéi Bindungen `http`.
- Den Endpoint vun enger Bindung `grpc` ass un d'Lëscht vun den Hoste gebonnen. Den Opruff gëtt iwwer TLS gemaach, ausser den Deployment erlaabt Kloertext fir deen Host (17.8).

### 17.5 Opzeechnung

| Evenement | `data` |
|---|---|
| `tool.invoked` | `call_id`, `tool`, `link`, `binding` (Aart a wat lafe wäert: Method an URL, oder Befeelslinn, oder Endpoint a Method), `arguments`, `documentation`, `simulated` |
| `tool.completed` | `call_id`, `tool`, `link`, `status` (HTTP-Status, Exit-Code), `duration_ms`, `result` |
| `tool.failed` | `call_id`, `tool`, `link`, `invoked`, `error.message`, `error.code`, `status`, `duration_ms` |

All Evenement dréit d'`time`, wou et opgezeechent gouf, d'`node_id` vun der Aktivitéit an den `attempt`, zu deem et gehéiert, sou datt all Opruff genee am Duerchlaf placéiert ka ginn. `call_id` verbënnt d'Evenementer vun engem Opruff mateneen. Tool-Evenementer falen tëscht den `activity.started` vun hirem Versuch an d'Evenement, dat en ofschléisst.

Argumenter a Resultater follegen dem Payload-Modus (9.4). De `link` gëtt ni gehasht oder ewechgelooss: wéi en Interface opgeruff gouf, ass ëmmer opgezeechent, och wann dat, wat geschéckt gouf, et net ass. Ausser de Modus ass `full`, ginn de Link an d'Bindung esou opgezeechent, wéi se deklaréiert sinn, mat hire Plazhalter, an net esou, wéi se ausgefëllt goufen: en Argument, dat Deel vun enger Adress oder vun enger Befeelslinn gouf, bleift en Argument.

An enger Simulatioun DÄERF e Motor Bindungen NET lafe loossen. En zeechent den Opruff mat `simulated: true` op a gëtt e Resultat zréck, deen den Deployment geschript huet.

E Rezept (14.1) lëscht all Tool mat senger Bindung ënnert de Viraussetzungen op, an ënner all Versuch d'Opriff, déi e gemaach huet, mat hirer Zäit, hirem Link an hirem Resultat. E Replay (14.2) weist all Opruff als Schrëtt, mat sengem Link.

### 17.6 Konformitéit

D'Stuf `tools` deckt 17.3 bis 17.5 of, an d'Stuf `model_decision` deckt d'Sektioun 16 of. Hir Testfäll sinn Ausféierungstestfäll (Annex A) mat engem gescripten `tools` oder `model`. Aner Bindunge wéi `function`, an Agenten, déi hir Tool-Opriff selwer wielen, gi vun `sdk/typescript/tests/router_tools_decisions.test.ts` festgeluecht.

D'Executeure vun 17.7 an 17.8 gehéieren net zur Stuf `tools`: eng Implementatioun kann `tools` ouni si reklaméieren, a keen Testfall erreecht se, well jidderee e lafende Server brauch. Si gi vun `sdk/typescript/tests/protocols_mcp.test.ts` an `sdk/typescript/tests/protocols_grpc.test.ts` an hire Python-Pendante festgeluecht, géint Serveren, déi d'Tester starten.

### 17.7 Model-Context-Protocol-Serveren

En Deployment deklaréiert d'Model-Context-Protocol-Serveren (MCP), déi seng Tools benotze kënnen, mam Numm, an `mcp_servers`. Eng Bindung vun der Aart `mcp` nennt ee vun hinnen an `server` an den Tool vum Server an `tool`.

| Deklaratioun | Felder | De Motor erreecht de Server |
|---|---|---|
| E Programm | `command`, `args`, `env`, `cwd` | Andeems en de Programm start an iwwer säi Standard-Input an -Output mat him schwätzt. `args` ginn een Element pro Argument weiderginn, ouni Shell; `env` gëtt der Ëmgéigend vum Programm bäigefüügt |
| Eng Adress | `url`, `headers` | Iwwer Streamable HTTP op där `url`. An den `headers` gëtt `{{secret:NAME}}` ersat wéi an 17.2; Headere ginn ni am Journal festgehalen |

De Motor schwätzt MCP esou, wéi d'Revisioun 2025-11-25 et definéiert, a mécht all Verbindung mam Handshake `initialize` op; en akzeptéiert e Server, dee mat der Revisioun 2024-11-05 oder enger spéiderer äntwert, déi e kennt, a léisst den Opruff soss mat `TOOL_ERROR` feelschloen. Revisiounen ouni den Handshake ginn net benotzt.

Eng Verbindung gëtt beim éischten Opruff vun engem Duerchlaf un dëse Server opgemaach, a vun all spéideren Opruff vum Duerchlaf un hien nees benotzt, egal wéi eng Aktivitéit oder wéi e Versuch e mécht. De Motor mécht all Verbindung vun engem Duerchlaf zou, wann den Duerchlaf ophält a wann e stoe bleift fir ze waarden (5.6); e spéideren Opruff mécht eng nei op. Zoumaache stoppt e Server, deen de Motor gestart huet. An enger Simulatioun gëtt keng Verbindung opgemaach (17.5).

En Opruff ass eng Ufro `tools/call` mat `name` op den `tool` vun der Bindung gesat an `arguments` op d'Argumenter vum Opruff. Säi Resultat:

| De Server äntwert | De Motor zeechent op |
|---|---|
| E Resultat ouni `isError` | `tool.completed`. D'`result` ass de `structuredContent` vum Resultat, wann et een huet. Soss, wa säin `content` een eenzegen Textblock ass, den Text, als JSON geparst, wann et JSON ass. Soss d'Lëscht `content`, sou wéi se ukomm ass |
| E Resultat mat `isError: true` | `tool.failed` mat `TOOL_ERROR` an dem Text vu sengem Inhalt als Meldung |
| E JSON-RPC-Feeler | `tool.failed` mat `TOOL_ERROR`, der Meldung vum Feeler a sengem Code als `status` |
| Näischt bannent dem `timeout` vum Tool | `tool.failed` mat `TIMEOUT`. De Motor schéckt `notifications/cancelled` fir d'Ufro |
| E Programm, deen net start oder sech beent, eng Verbindung, déi refuséiert oder zougemaach gëtt, eng Äntwert, déi keen MCP ass | `tool.failed` mat `TOOL_ERROR` |

D'Grenz fir dat, wat en Opruff zréckginn dierf (17.4), gëllt fir all Message, deen de Server schéckt.

### 17.8 gRPC

Eng Bindung vun der Aart `grpc` mécht een eenzegen unären Opruff: `method` vu `service` (säi vollen Numm, mam Package) op `endpoint` (`host:port`; e Präfix `grpc://` oder `grpcs://` gëtt ignoréiert). Streaming-Methode gi mat `VALIDATION_ERROR` refuséiert.

De Motor léiert d'Request- an d'Response-Messagen aus de `.proto`-Fichieren, déi den Deployment liwwert (`grpc.protos`, mat `grpc.include_dirs` fir hir Importer). Wa kee vun hinnen de Service definéiert, freet en de Server, iwwer gRPC Server Reflection (Versioun `v1` oder `v1alpha`), ausser den Deployment schalt d'Reflection aus (`grpc.reflection: false`). E Service, deen et weder déi eng nach déi aner beschreift, léisst den Opruff mat `VALIDATION_ERROR` feelschloen.

D'Argumenter sinn de Request-Message am JSON, mat de Feldnimm, wéi se am `.proto`-Fichier geschriwwe sinn. D'Resultat ass de Response-Message an der selwechter Form: skalar, Enumeratiouns- a widderhuelte Felder mat hire Standardwäerter do, wa se net gesat sinn, e Message-Feld, dat net gesat ass, feelt, Enumeratioune mam Numm, 64-Bit-Ganzzuelen als Strings, Bytes a Base64.

Den Opruff gëtt iwwer TLS gemaach, mat de vertrauenswierdege Root-Zertifikater vum Host oder mat de `grpc.root_certificates` vum Deployment. E gëtt nëmmen am Kloertext un en Host gemaach, deen den Deployment an `grpc.plaintext_hosts` opzielt. Seng Frist ass den `timeout` vum Tool.

| Den Opruff hält op mat | De Motor zeechent op |
|---|---|
| `OK` | `tool.completed`, mam `status` `OK` |
| `DEADLINE_EXCEEDED` | `tool.failed` mat `TIMEOUT` an dem `status` `DEADLINE_EXCEEDED` |
| All anere Status | `tool.failed` mat `TOOL_ERROR`, den Detailer vum Status als Meldung an dem Numm vum Statuscode, zum Beispill `NOT_FOUND`, als `status`. E `PERMISSION_DENIED` vum Server selwer ass esou e Status, net de Refus vum Deployment aus 17.4 |

Kanäl gi bannent engem Duerchlaf nees benotzt an zougemaach, wann en ophält, sou wéi MCP-Verbindungen (17.7). Metadate vum Opruff, Client-Zertifikater a Streaming-Opriff leien ausserhalb vum Ëmfang; en Deployment, dee se brauch, registréiert säin eegenen Executeur (17.2).
## 18. Geschäftsevenementer

E Workflow lieft net eleng. E gëtt vun eppes gestart, dat am Geschäft geschitt ass, e waart drop, datt Saache geschéien, an dat, wat e mécht, interesséiert aner Systemer. Dësen Abschnitt mécht dës dräi Bezéiungen explizit a gëtt hinnen eng eenzeg Form.

### 18.1 D'Geschäftsevenement

E **Geschäftsevenement** ass eng Aussoe, datt eppes geschitt ass. Et huet d'Attributer vu [CloudEvents 1.0](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md):

| Attribut | Obligatoresch | Bedeitung |
|---|---|---|
| `specversion` | jo | `"1.0"` |
| `id` | jo | Eendeiteg bannent `source`. Zwee Evenementer mat derselwechter `source` an derselwechter `id` sinn datselwecht Evenement |
| `source` | jo | Wou et geschitt ass, als URI-Referenz |
| `type` | jo | Wat geschitt ass, zum Beispill `documents.uploaded`. Dat ass den Numm, op dee sech Workflows a Parcoure bezéien |
| `time` | neen | Wéini et geschitt ass |
| `subject` | neen | Wien oder wat et betrëfft |
| `data` | neen | En Objet mat den Detailer |

Evenementer reese tëscht engem Motor an der Baussewelt iwwer en **Host**: de Programm, an deem d'Motore lafen. E Motor mécht ni eng Verbindung zu engem Broker op. En Host, deen Evenementer vu Kafka, engem Webhook oder enger Queue kritt, iwwersetzt se an dës Form a liwwert se; en Host, deem e publizéiert Evenement iwwerginn gëtt, schéckt et dohin, wou den Deployment et hu wëll.

### 18.2 Publizéieren

E Message- oder Signal-Evenementknuet mat `event_definition.mode` `"publish"` publizéiert e Geschäftsevenement, wann en Token en erreecht. Den Token gëtt net zréckgehalen.

- `type` ass `event_definition.name`.
- `data` enthält d'Wäerter vun de Päd, déi an `event_definition.data` opgezielt sinn, aus den Date vum Token gelies. Soss gëtt näischt publizéiert: Wat den Duerchlaf verléisst, gëtt ausgewielt, ni ass et de ganzen Token.
- `id` ass `<run_id>:<node_id>:<visit>`, sou datt e recuperéierten Duerchlaf, deen nach eng Kéier laanscht de Knuet kënnt, datselwecht Evenement publizéiert, an e Konsument den Duplikat verwerfe kann.
- `source` ass `urn:awa:run:<run_id>`.

De Motor zeechent `event.published` op, ier en d'Evenement dem Host iwwergëtt: De Journal ass d'Outbox. Wann den Host mellt, datt en d'Evenement net schécke konnt, ass den Token `failed` mam Feelercode `EVENT_PUBLISH_FAILED`; e recuperéierten Duerchlaf (10.3) publizéiert et nach eng Kéier ënner derselwechter `id`.

### 18.3 Waarden

E Message- oder Signal-Evenementknuet mat `event_definition.mode` `"wait"`, oder ouni `mode`, hält den Token zréck, bis e passend Geschäftsevenement geliwwert gëtt.

| `event_definition` | Bedeitung |
|---|---|
| `name` | Den `type`, op dee gewaart gëtt. Obligatoresch |
| `correlation_key` | Fir e `message`: e Pad, deen esouwuel an den Date vum Token gelies gëtt, wann d'Waarden ufänkt, wéi och an der `data` vum Evenement. D'Evenement passt nëmmen, wann déi zwee Wäerter als Zeechekette gläich sinn. Ouni e passt all Evenement vun dësem Typ. E `signal` ignoréiert en |
| `timeout` | Eng Dauer (13.5). Wa se ouni Treffer ofleeft, leeft d'Waarden an en Timeout |
| `timeout_edge_id` | D'Kant, déi en Token hëlt, wann d'Waarden an en Timeout leeft. Soss gëtt se ni geholl |

Wann en Token de Knuet erreecht, zeechent de Motor `event.waiting` mat der Frist op, setzt den Token op `waiting` a späichert den Duerchlaf dauerhaft. Den Duerchlaf ass `waiting_event` (5.7).

**Liwwerung.** Wann den Host en Evenement liwwert, sicht de Motor déi zréckgehalen Tokens, op déi et passt. E `message` gëtt deen éischte vun hinne fräi, an der Reiefolleg vun den Tokens; e `signal` gëtt se all fräi. Fir jidderee vun hinnen zeechent de Motor `event.received` op, féiert d'`data` vum Evenement an d'Date vum Token zesummen (ausser Eegenschaften, deenen hiren Numm mat `_` ufänkt), a leet den Token iwwer d'Kanten, déi vum Knuet ausginn, ausser der `timeout_edge_id`.

D'Liwwerung ass **idempotent**: E Motor MUSS en Evenement ignoréieren, deem seng `id` e fir den Duerchlaf schonn ugeholl huet. Wéi eng Evenementer ugeholl goufen, ass Deel vun engem Checkpoint (10.3).

En Evenement, op dat keen zréckgehalenen Token passt, gëtt vum Motor net behalen. En Host KANN et behalen an et spéider liwweren; de Referenzhost mécht dat net, dofir soll e Workflow ufänken ze waarden, ier d'Evenement optriede kann.

**Timeout.** Wann d'Frist ofgelaf ass, zeechent de Motor `event.timed_out` op. Mat enger `timeout_edge_id` hëlt den Token dës Kant. Ouni eng ass den Token `failed` mam Feelercode `EVENT_TIMEOUT`: E Waarden, fir dat keen eng Äntwert geplangt huet, DÄERF NET hänke bleiwen, an DÄERF NET weidergoen, wéi wann d'Evenement ukomm wier.

E Motor iwwerwaacht d'Auer fir zréckgehalen Tokens net. Den Host freet no der nächster Frist a seet dem Motor, wa se ofgelaf ass; esou kascht en Duerchlaf, deen zwou Woche waart, näischt, soulaang e waart.

### 18.4 Starten

E `start`-Evenement KANN `event_definition.name` droen. Et deklaréiert, wéi e Geschäftsevenement de Workflow start. E Motor mécht näischt domat; en Host benotzt et, oder en Ausléiser vun engem Parcours (19.3), fir en Duerchlaf mat der `data` vum Evenement als Input ze starten.

### 18.5 Konformitéit

D'Stuf `events` deckt 18.2 an 18.3 of. Hir Testfäll benotzen eng `deliver`-Lëscht: Nodeems den Duerchlaf zur Rou komm ass, liwwert de Runner all Evenement een nom aneren, oder léisst déi ausstoend Friste mat `{"expire": true}` oflafen, a vergläicht duerno.

## 19. Parcoure

E Workflow beschreift, wéi eng Aarbecht gemaach gëtt. E Client, e Fournisseur oder eng Bestellung lieft der e puer duerch, iwwer Deeg oder Méint, mat Waarden dertëscht. E **Parcours** ass d'Schicht, déi dëst Liewe beschreift: d'Etappen, duerch déi e Sujet geet, wéi eng Workflows all Etapp déngen, a wat als Erfolleg gëllt.

E Parcours ersetzt keng Workflows an huet keng Tokens. E ass eng kleng Zoustandsmaschinn iwwer Geschäftsevenementer. Alles, wat e weess, huet en aus engem Evenement oder vum Enn vun engem Duerchlaf geléiert.

### 19.1 Definitioun

Eng Parcoursdefinitioun entsprécht `spec/json-schema/journey.schema.json`:

| Eegenschaft | Bedeitung |
|---|---|
| `id`, `name`, `version` | Identitéit |
| `subject.name` | Wat duerch de Parcours geet: „Client“, „Bestellung“ |
| `subject.key` | De Pad an der `data` vum Evenement, deen ee Sujet identifizéiert. Evenementer mam selwechte Wäert gehéieren zu derselwechter Parcoursinstanz |
| `stages` | Geuerdent Lëscht vun Etappen (19.2) |
| `triggers` | Wat Geschäftsevenementer mam Parcours maachen (19.3) |
| `goals` | Jiddereent huet eng `id`, en `name` an eng `expression` (Abschnitt 6) iwwer d'Date vum Parcours. Datt eent erreecht gëtt, gëtt eemol opgezeechent |
| `exits` | Geschäftsevenementer, déi de Parcours beenden, jiddereent mam `outcome` (`completed` oder `abandoned`) an engem `reason` |
| `collect` | Päd vun Evenement- an Duerchlafdaten, déi als Date vum Parcours behale ginn. Wann et feelt, gëtt alles behalen |
| `artefacts` | D'Aarte vu Saachen, déi iwwerginn ginn (19.8) |
| `touchpoints` | D'Kontaktmomenter, mat Kanal, Technologie a wat ausgetosch gëtt (19.8) |
| `sentiment` | Wéi d'Stëmmung vum Sujet geschat gëtt (19.9) |

### 19.2 Etappen

| Eegenschaft | Bedeitung |
|---|---|
| `id`, `name`, `description` | Identitéit |
| `workflows` | IDe vun de Workflows, déi d'Aarbecht vun dëser Etapp maachen. Informativ: Dat ass, wat e Lieser an eng Visualiséierung benotzen, fir déi zwou Schichten ze verbannen |
| `on_enter.start_workflow` | E Workflow, deen den Host start, wann d'Etapp ugefaange gëtt, mat den Date vum Parcours als Input |
| `complete_when` | Eng Konditioun (Abschnitt 6) iwwer d'Date vum Parcours. D'Etapp ass ofgeschloss, wa se wouer gëtt |
| `max_duration` | Eng Dauer (13.5). Eng Etapp, déi méi laang dauert, ass **blockéiert** |
| `owner` | Wien handele muss, wann de Parcours an dëser Etapp blockéiert: eng Equipe, eng Roll oder eng Persoun, sou wéi d'Organisatioun se nennt. `journey.stalled` dréit dës Angab |
| `scene` | Wat eng Persoun an dëser Etapp gesi géif, mat de Wierder vun der Organisatioun: d’Plaz, d’Leit an dat, wat se maachen. Informativ (19.8) |
| `transitions` | Eng Lëscht vu `{to, condition, is_default}`. Wann d'Etapp ofgeschloss ass, nennt déi éischt, där hir `condition` wouer ass, déi nächst Etapp; soss déi, déi als `is_default` markéiert ass, oder eng ouni Konditioun |

Wann eng Etapp ofgeschloss ass an et keng Eegenschaft `transitions` huet, geet de Parcours op déi nächst Etapp an der Lëscht. Wann `transitions` do an eidel ass, oder wann d'Etapp déi lescht ass, ass de Parcours `completed`. Wann et Iwwergäng gëtt an der keen zoutrëfft, bleift de Parcours an der Etapp; do gëtt net geroden.

### 19.3 Ausléiser

| Eegenschaft | Bedeitung |
|---|---|
| `event` | Den `type` vum Geschäftsevenement |
| `starts_journey` | Wann et wouer ass an de Sujet keng aktiv Instanz huet, gëtt eng an der éischter Etapp erstallt |
| `enter_stage` | D'Instanz an dës Etapp réckelen |
| `start_workflow` | Dëse Workflow mat der `data` vum Evenement als Input starten |

### 19.4 Instanz an Opzeechnung

Eng Parcoursinstanz huet eng `id`, de Wäert vum `subject_key`, en `status` (`active`, `completed`, `abandoned`), déi aktuell `stage_id`, hir `data`, d'`runs`, déi an hirem Numm gestart goufen (jidderee mat `run_id`, `workflow_id`, `stage_id` a Status), an eng Lëscht vu **Parcoursevenementer**, un déi nëmmen ugehaange gëtt an déi `spec/json-schema/journey-event.schema.json` entspriechen:

| Typ | Wéini |
|---|---|
| `journey.started` | D'Instanz gëtt erstallt |
| `journey.event_received` | E Geschäftsevenement, dat de Sujet betrëfft, ass ukomm. Dréit d'Evenement |
| `journey.stage_entered`, `journey.stage_completed` | Eng Etapp fänkt un oder hält op. Den Ofschloss dréit déi verbrauchten Zäit |
| `journey.run_started`, `journey.run_ended` | En Duerchlaf vun engem Workflow fänkt un oder kënnt zur Rou. Allebéid droen `run_id`, de Link vun dëser Opzeechnung an de Journal vum Duerchlaf (Abschnitt 9) |
| `journey.goal_reached` | D'Konditioun vun engem Zil gouf wouer |
| `journey.touchpoint` | E Kontaktpunkt huet stattfonnt (19.8) |
| `journey.sentiment_changed` | D'Schätzung vun der Stëmmung vum Sujet huet geännert (19.9) |
| `journey.stalled` | Eng Etapp huet hir `max_duration` iwwerschratt, en Duerchlaf vun der Etapp ass net gelongen, oder den Host huet Aarbecht ugehalen, déi net op en Enn géif kommen (19.11) |
| `journey.completed`, `journey.abandoned` | De Parcours ass eriwwer |

`run_id` ass déi eenzeg Verbindung tëscht deenen zwou Schichten, an et geet duer: Vun engem Parcoursevenement aus erreecht e Lieser all Schrëtt, all Versuch, all Begrënnungsentrée an all Tool-Opruff vum Duerchlaf; vum Journal vun engem Duerchlaf aus erreecht e Lieser de Parcours iwwer déi selwecht ID.

### 19.5 D'Flichte vum Host

En Evenement **betrëfft** e Parcours, wann de Parcours säin Typ an engem Ausléiser, engem Ausgang, engem Kontaktpunkt oder enger Stëmmungsreegel nennt, oder wann e Workflow vum Parcours en Evenementknuet mat deem Numm huet. En Evenement, dat e Parcours net betrëfft, léisst keng Spuer op him.

Fir all Geschäftsevenement, dat en unhëlt, MUSS en Host, op deem Parcoure lafen, an dëser Reiefolleg:

1. Fir e Sujet, dee schonn op engem Parcours ass, deen d'Evenement betrëfft: d'`data` vum Evenement an d'Date vun der Instanz zesummeféieren an `journey.event_received` opzeechnen, duerno all erakommende Kontaktpunkt, deen d'Evenement realiséiert (19.8), an all Ännerung vun der Stëmmung (19.9).
2. D'Evenement un d'Duerchleef liwweren, déi drop waarden (18.3).
3. Eng Instanz erstellen, wann en Ausléiser et seet, an d'Evenement drop opzeechnen wéi am Schrëtt 1.
4. Ausgäng uwenden, duerno Ausléiser.
5. Ziler an de `complete_when` vun der aktueller Etapp auswäerten.

D'Evenement gëtt opgezeechent, ier iergendeppes drop reagéiert, sou datt sech d'Opzeechnung vun engem Parcours a kausaler Reiefolleg liest. En Host MUSS eng Evenement-`id` ignoréieren, déi e schonn ugeholl huet.

Wann en Duerchlaf, dee fir eng Instanz gestart gouf, zur Rou kënnt, MUSS den Host, an dëser Reiefolleg: `journey.run_ended` opzeechnen; d'Evenementer unhuelen, déi den Duerchlaf publizéiert huet (18.2), genee sou wéi en all anert unhëlt; d'Geschäftsdate vum Duerchlaf an d'Date vun der Instanz zesummeféieren; nach eng Kéier auswäerten. Wat en Duerchlaf ukënnegt, steet also an der Opzeechnung nom Duerchlaf, deen et ukënnegt huet, a virun allem, wat doraus follegt. Esou bréngt ee Workflow e Parcours weider, weckt en anere Workflow oder fänkt en anere Parcours un.

Wann e Parcours iwwer en Ausgang op en Enn kënnt, MUSS den Host d'Duerchleef annuléieren (5.8), déi fir hien nach amgaang sinn: E Client, dee fortgaangen ass, kritt keng Erënnerung méi geschéckt. En Duerchlaf, deen net geléngt, markéiert seng Etapp direkt als blockéiert (`journey.stalled`, mat der `run_id` vum Duerchlaf). E Parcours schléit ni feel: En net gelongenen Duerchlaf ass e Grond fir eng Persoun nozekucken, net d'Enn vun der Geschicht vum Client.

### 19.6 Analysen

Aus den Instanzen eleng kann en Host pro Etapp beriichten: wéi vill eragaange sinn, ofgeschloss hunn, elo do sinn, blockéiert sinn an do ausgestige sinn; déi median verbrauchten Zäit; a pro Zil, wéi vill et erreecht hunn. De Referenzhost stellt dat als `journey_analytics` zur Verfügung.

### 19.7 Méi Parcoure

E Sujet lieft normalerweis méi wéi ee Parcours duerch: E Client keeft, mellt e Schued, verlängert säi Kontrakt. Parcoure sinn net inenee verschachtelt a ruffe sech net géigesäiteg op. Si sinn nëmmen duerch zwou Saache verbonnen: de **Sujetsschlëssel**, deen an all deem selwechte Wäert huet, an d'**Geschäftsevenementer**, well d'Evenement, dat eng Geschicht ofschléisst, dacks d'Evenement ass, dat déi nächst ufänkt.

E Sujet KANN zur selwechter Zäit op e puer Parcoure sinn. En Evenement gëtt op jidderengem vun deenen opgezeechent, déi et betrëfft (19.5).

Aus den Instanzen eleng kann en Host beriichten, wéi Sujeten tëscht Parcoure wiesselen: fir all geuerdent Pair vu Parcoure, wéi vill Sujete vun enger Instanz vum éischten op eng Instanz vum zweete gaange sinn, wann een d'Instanze vun all Sujet an der Reiefolleg vun hirem Start hëlt. De Referenzhost stellt dat als `journey_transitions` zur Verfügung.

### 19.8 Kontaktpunkten a wat iwwerginn gëtt

Eng Parcourskaart weist, wou de Sujet an d'Organisatioun sech begéinen. An AWA ginn dës Begéinungen deklaréiert an duerno opgezeechent, wa se geschéien.

En **Artefakt** ass eng Aart vu Saach, déi iwwerginn gëtt, genannt esou, wéi d'Geschäft se nennt:

| Eegenschaft | Bedeitung |
|---|---|
| `id`, `name`, `description` | Identitéit |
| `kind` | Wat fir eng Saach et ass. En oppent Vokabulaire. Recommandéiert Wäerter: `contract`, `attestation`, `invoice`, `receipt`, `certificate`, `quote`, `form`, `evidence`, `notice`, `order`, `report`, `survey` |

De `kind` ass e Geschäftsbegrëff, keen Dateiformat. En Assurancëkontrakt ass e `contract`, egal ob en als PDF oder als JSON reest; e Policeprotokoll ass eng `attestation`: d'Feststellung vun engem Fakt duerch eng Drëttpartei.

E **Kontaktpunkt** ass e Kontaktmoment:

| Eegenschaft | Bedeitung |
|---|---|
| `id`, `name` | Identitéit. Den Numm seet, wat d'Partei mécht oder kritt: „Ënnerschreift de Kontrakt“ |
| `party` | Wien op der anerer Säit ass: `subject` (de Standard) oder den Numm vun enger Drëttpartei, wéi `bank` |
| `direction` | `inbound`: D'Partei handelt géintiwwer der Organisatioun. `outbound`: D'Organisatioun handelt géintiwwer der Partei |
| `channel` | Wéi de Kontakt zustane kënnt: `web`, `email`, `phone`, `sms`, `app`, `post`, `api`, `in_person`, oder en anert Wuert, dat den Deployment benotzt |
| `technology` | De System, deen en dréit: „Clientsportal“, „Bezuelungen (JSON-RPC)“ |
| `on` | Wat en ausléist. Genee eent vun: `event` (en Typ vu Geschäftsevenement), `activity` (den Numm vun enger Aktivitéit, déi an engem Duerchlaf vum Parcours ofgeschloss gëtt), `tool` (den Numm vun engem Tool, dat en Duerchlaf vum Parcours opréift, Abschnitt 17) |
| `exchanges` | Wat iwwerginn gëtt: eng Lëscht vu `{artefact, reference}`. `reference` ass e Pad an den Date vum Uloss (d'`data` vum Evenement, den Output vun der Aktivitéit, d'Resultat vum Tool), deen dat bestëmmt Dokument identifizéiert |
| `moment_of_truth` | `true`, wann dëse Kontakt entscheet, wéi d’Partei d’Organisatioun beurteelt, zum Beispill wann se eng Offer oder e Refus kritt. Standard `false`. Informativ |
| `scene` | Wat eng Persoun bei dësem Kontakt gesi géif, mat de Wierder vun der Organisatioun. Informativ |

Wann den Uloss geschitt, zeechent den Host `journey.touchpoint` op, mat `touchpoint_id`, `name`, `party`, `direction`, `channel`, `technology` an `artefacts`: fir all Austausch d'`id`, den `name` an de `kind` vum Artefakt, an de Wäert vun der `reference`, wou ee fonnt gouf. E Kontaktpunkt, deen duerch en Duerchlaf realiséiert gëtt, dréit d'`run_id` vun deem Duerchlaf, an een, deen duerch en Tool-Opruff realiséiert gëtt, dréit de `link` vum Opruff (17.5): Vun engem Punkt um Parcours vum Client aus erreecht e Lieser d'Technologie, déi en zerwéiert huet.

E Kontaktpunkt vum Typ `event` mat der Richtung `inbound` gëtt duerch en Evenement vu bausse realiséiert; mat der Richtung `outbound` duerch en Evenement, dat en Duerchlaf publizéiert.

D’`scene` vun enger Etapp oder engem Kontaktpunkt an de `moment_of_truth` vun engem Kontaktpunkt sinn informativ: en Host liest se net, a si änneren näischt un deem, wat en mécht oder ophëlt. Si sinn do fir d’Leit a fir d’Tools, déi e Parcours presentéieren. Eng Visualiséierung SOLL engem Moment vun der Wourecht méi Plaz ginn wéi deenen anere Kontakter. En Tool KANN aus der `scene` e Bild vun enger Etapp oder engem Kontakt zeechnen; e Bild, dat e Modell generéiert, ass eng Illustratioun, keng Opzeechnung: iwwerall, wou et gewise gëtt, MUSS et als vun enger KI generéiert markéiert sinn, et DÄERF NET en echte Client duerstellen, an en Nowäisbericht (Sektioun 32) DÄERF et NET enthalen.

### 19.9 Stëmmung

E Parcours KANN schätzen, wéi säi Sujet sech fillt. D'Schätzung ass eng Zuel op enger Skala, déi de Parcours wielt (`min`, `max`, `initial`; standardméisseg vun −2 bis 2, mat 0 als Ufank).

**Eng Schätzung gëtt ni als Fakt presentéiert.** Si ännert sech nëmmen duerch eng Reegel, déi de Parcours deklaréiert, an all Ännerung zeechent hir `basis` op:

| Basis | Bedeitung |
|---|---|
| `measured` | De Sujet huet et gesot. D'Reegel liest e Wäert aus engem Evenement (`measure.path`), deen op der Skala `measure.from` uginn ass, a bildt en op d'Skala vum Parcours of. D'Schätzung gëtt op dee Wäert gesat. E Wäert, dee keng Zuel ass, oder en Text, deen eng ass, ass keng Miessung: D'Reegel ännert näischt |
| `inferred` | D'Auteure vum Parcours hunn et ugeholl. D'Reegel verréckelt d'Schätzung ëm `change` |

Eng Reegel gëllt fir eng Aart vun Uloss (`on`), optional ageschränkt:

| `on` | Den Uloss | Ageschränkt duerch |
|---|---|---|
| `event` | E Geschäftsevenement vu baussen ass ukomm | `event` |
| `touchpoint` | E Kontaktpunkt gëtt opgezeechent | `touchpoint` |
| `goal_reached`, `stage_completed` | Wéi genannt | `goal`, `stage` |
| `stalled`, `run_failed` | Wéi genannt | `stage` |
| `waited` | En erausgoende Kontaktpunkt erreecht de Sujet méi wéi `longer_than`, nodeems de Sujet fir d'lescht gehandelt huet, ouni datt en zënterhier eppes héieren huet | |

All Reegel, déi passt, gëllt, an der Reiefolleg, an där se geschriwwe sinn. D'Resultat gëtt bannent der Skala gehalen. All Ännerung gëtt als `journey.sentiment_changed` opgezeechent, mat `value`, `previous`, `basis`, `reason` an `on`.

Mat `carry_over` (de Standard) fänkt eng Instanz mat der Schätzung un, op där de leschte Parcours vum Sujet steet, an `journey.started` zeechent se als `sentiment` mat `sentiment_carried_from` op: E Client vergësst e schlechte Schuedefall net, wann d'Verlängerung kënnt.

Eng Usiicht vun engem Parcours MUSS et engem Lieser erlaben, e gemoossene Wäert vun engem ofgeleete Wäert z'ënnerscheeden.

### 19.10 En Host, deen nei start

E Parcours dauert méi laang wéi e Prozess. En Host op der Stuf `journeys` MUSS ophale kënnen an an engem anere Prozess nei gestart kënne ginn, ouni eppes ze verléieren oder ze widderhuelen. Dofir hält en, dauerhaft:

- all Parcoursinstanz mat hirer Opzeechnung;
- fir all Duerchlaf den Zoustand, vun deem aus den Duerchlaf weidergefouert ka ginn (10.3), a wéi enger Instanz en zougehéiert;
- d'`id` vun all Geschäftsevenement, dat en ugeholl huet;
- d'Evenementer, déi Duerchleef publizéiert hunn an déi en nach net ugeholl huet.

E MUSS dat no all Operatioun späicheren, déi e fir d'Baussewelt mécht (en Evenement unhuelen, Zäit vergoe loossen, eng mënschlech Aufgab ofschléissen), a MUSS virdrun d'Journaler vun de betraffenen Duerchleef geschriwwen hunn: De gespäicherten Zoustand verweist ni op eng Journalpositioun, déi net opgezeechent ass.

Beim Neistart, soubal d'Workflows an d'Parcoure registréiert sinn, recuperéiert den Host: D'Instanze sinn, wéi se waren; all Duerchlaf gëtt ënner senger `run_id` vu sengem gespäicherten Zoustand aus weidergefouert, a säi Journal geet bei der nächster `seq` mat `run.resumed` weider; en Duerchlaf, deen an der Mëtt vun enger Aktivitéit war, féiert se nach eng Kéier aus (Aktivitéite ginn op d'mannst eemol ausgefouert, 10.3); e recuperéierten Duerchlaf mellt sech bei sengem Parcours wéi virdrun. En Evenement, dat virum Neistart ugeholl gouf, gëtt net nach eng Kéier ugeholl. Eng Frist, déi virum Neistart festgeluecht gouf, leeft zu där Zäit of, fir déi se festgeluecht gouf.

En Host, deen en Duerchlaf net recuperéiere kann, well säi Workflow, oder d'Versioun dovun, op där den Duerchlaf leeft (25.1), net méi registréiert ass, MUSS refuséieren ze starten, amplaz den Duerchlaf falen ze loossen.

En Host DÄERF NET zur selwechter Zäit wéi en anere vum selwechte gespäicherten Zoustand aus schaffen: Jidderee géif e lueden, a jidderee géif iwwer d'Aarbecht vum aneren eriwwerspäicheren. En Host, dee säin Zoustand do hält, wou en anere Prozess en opmaache kéint, MUSS en exklusiv halen a refuséieren ze starten, soulaang en aneren en hält. E KANN vun engem Halter iwwerhuelen, deen net méi existéiert. De Referenzhost hält an sengem Verzeechnes e Fichier `runtime.lock`, deen de Prozess nennt. En Host KANN mat aneren Hosten e Späicher deelen, deen dem Kontrakt vum Abschnitt 29 entsprécht, deen all Deel vum Zoustand nëmme fir d'Operatioun hält, déi drun schafft; e Runtime-Verzeechnes mécht dat net a gehéiert zu all Moment engem eenzegen Host.

De Referenzhost hält dat an engem **Runtime-Verzeechnes**: `definitions/` mat de Workflows an de Parcoure, `runtime.json` mam Zoustand uewendriwwer, `journals/` mat engem Journal pro Duerchlaf. `awa journey` an d'HTTP-Interface ënner `/journeys` schaffen allebéid op esou engem Verzeechnes, sou datt e Kommando, e Server an eng geplangten Aufgab et all eenzel kënnen opmaachen, eng Saach maachen an et dem Nächste loossen.

### 19.11 Aarbecht, déi net op en Enn kënnt

Eng Operatioun vun engem Host (en Evenement unhuelen, Zäit vergoe loossen, eng Aufgab ofschléissen, en Duerchlaf starten) kann méi Aarbecht ausléisen, wéi se nennt. En Duerchlaf, deen op en Enn kënnt, beweegt säi Parcours, de Parcours start en aneren Duerchlaf, an d'Enn vun deem beweegt de Parcours erëm (19.5). Wann d'Etappe vun engem Parcours eng Schleif bilden an hir Konditioune wouer bleiwen, géif dat ouni Enn weidergoen, an den Host géif ni méi eppes vu baussen unhuelen. En Host, deen Parcoursen ausféiert, MUSS begrenzen, wat eng Operatioun mécht, a MUSS et um Parcours vermierken, wann en een uhält.

**Eng Schleif, an där sech näischt geännert huet.** Den Host evaluéiert e Parcours no engem Evenement (19.5, Schrëtt 5) an nodeems en Duerchlaf ofgeschloss ass. Wärend enger Evaluatioun änneren d'Date vum Parcours sech net. Wann also eng ofgeschloss Etapp, direkt oder iwwer Etappen, déi ofgeschloss sinn, soubal een an se erageet, zréck op eng Etapp féiert, an där de Parcours wärend dëser Evaluatioun scho war, géif de Parcours fir ëmmer deeselwechte Wee goen. Den Host DARF dës Etapp NET nach eng Kéier betrieden. E léisst de Parcours an der Etapp blockéieren, an där en ass, a start keen vun de Workflowe vun den Etappen, déi wärend dëser Evaluatioun betruede goufen. E Parcours, deen extra eng Schleif mécht, verléisst se iwwer e Workflow, deen d'Fakten ännert, déi en zréckbréngen: Well d'Date vun engem Duerchlaf an déi vum Parcours iwwerholl ginn (19.5), muss de Workflow, deen d'Aarbecht nach eng Kéier mécht, se och zrécksetzen.

**Duerchleef pro Operatioun.** Eng Operatioun start héchstens 100 Duerchleef, ausser den Deployment setzt eng aner Grenz (`limits.runs_per_operation`). Dat fänkt Schleifen of, an deenen all Ronn d'Daten tatsächlech ännert, an Evenementer, déi Duerchleef sech ouni Enn géigesäiteg publizéieren. En Duerchlaf, deen e Parcours iwwer d'Grenz eraus géif starten, gëtt net gestart, an de Parcours ass blockéiert; den Host blockéiert e Parcours wéinst dëser Grenz eemol pro Operatioun. En Duerchlaf ausserhalb vun all Parcours, deen iwwer d'Grenz eraus géif starten, gëtt och net gestart, an den Host mellt en am Resultat vun der Operatioun. D'Grenz zielt d'Duerchleef, déi den Host start, net d'Kand-Duerchleef, déi d'Déiftegrenz begrenzt (24.1).

**Schrëtt pro Duerchlaf.** An enger Operatioun léisst den Host en Duerchlaf héchstens 1000 Schrëtt maachen, ausser den Deployment setzt eng aner Grenz (`limits.steps_per_run`). E Schrëtt beweegt all aktiven Token vum Duerchlaf eemol. En Duerchlaf, deen no dëse Schrëtt nach leeft, bleift, wéi en ass: Den Host fiert domat weider, wann en déi nächst Kéier Zäit vergoe léisst (10.3). Wann den Duerchlaf zu engem Parcours gehéiert, ass de Parcours blockéiert.

**D'Blockéieren.** An all Fall zeechent den Host `journey.stalled` op, mat:

| Eegenschaft | Bedeitung |
|---|---|
| `reason_code` | `loop`, `runs_per_operation` oder `steps_per_run` |
| `reason` | Wat geschitt ass, a Wierder, no deenen eng Persoun handele kann |
| `stages` | D'IDe vun den Etappen, déi de Parcours an der Ronn duerchlaf huet, an der Reiefolleg: vun der éischter Etapp un, op déi en zréckkoum, ouni déi, déi en um Wee eran nëmmen eemol duerchlaf huet. Bei `runs_per_operation`, wann keng Etapp erëmkoum, all Etapp, déi erreecht gouf, an `reason` seet et. Bei `steps_per_run` d'Etapp vum Duerchlaf |
| `limit` | D'Grenz, déi erreecht gouf, bei `runs_per_operation` a `steps_per_run` |
| `owner` | De Verantwortleche vun der Etapp, wann se een huet |

E Blockéiere wéinst `steps_per_run` dréit och d'`run_id` vum Duerchlaf. E Parcours, dee wéinst `loop` oder `runs_per_operation` blockéiert ass, gëtt wärend der Operatioun, déi e blockéiert huet, net nach eng Kéier evaluéiert. Wéi bei all Blockéiere schléit de Parcours net feel a behält seng Daten. Déi nächst Operatioun, déi hie betrëfft, evaluéiert e wéi gewinnt, a mécht d'Ronn nëmme sou wäit nach eng Kéier, wéi dës Grenzen et erlaben.

### 19.12 Konformitéit

D'Stuf `journeys` huet hir eegen Testfäll, an `spec/conformance/journeys/` (Annex A).

## 20. Kontrafaktescht Nospillen

E Journal zeechent op, wat en Duerchlaf gemaach huet. **Kontrafaktescht Nospillen** freet, wat e gemaach hätt, wann eppes anescht gewiescht wier: en anere Modell, en anere Prompt, e méi strenge Kontrakt, eng geännert Reegel. Et leeft de Workflow nach eng Kéier, mat der Welt esou festgehalen, wéi se opgezeechent gouf, a vergläicht.

### 20.1 Wat festgehale gëtt a wat nach eng Kéier leeft

| Aus dem Baseline-Journal geholl | Leeft nach eng Kéier |
|---|---|
| Den Input vum Duerchlaf | KI-Agenten, mat der Konfiguratioun vum Kandidat |
| Resultater vun Aktivitéiten, déi vun Applikatiounen, Roboteren a Persoune gemaach goufen, mat deem, wat se a Kontexter geschriwwen hunn (22.3) | Decisioune vun engem Modell (Abschnitt 16) |
| Resultater vun Tool-Opriff, no Tool an Argumenter zougeuerdent | Verifikatioun a Riichter (Abschnitt 7) |
| Empfaange Geschäftsevenementer an Timeouten, an der Reiefolleg, an där se d'Waarde vum opgezeechente Duerchlaf beendet hunn | Kontrakter, Leitplanken (31.9), Decisiounstabellen a Routing |
| De Lauf vun der Zäit: Timer a Backoff waarden net | |
| Eng Annulatioun (5.8): En Duerchlaf, deen annuléiert gouf, während e gewaart huet, gëtt annuléiert, mat deemselwechte Grond, soubal d'Opzeechnung näischt méi huet, fir säi Waarden ze beenden | |

Mat `ai: "recorded"` ginn och déi opgezeechent Outpute vun de KI-Agenten, mat deem, wat se a Kontexter geschriwwen hunn, an d'Decisioune vun engem Modell nogespillt. Näischt rifft e Modell op, an de Verglach isoléiert d'Wierkung vun engem geännerte Kontrakt, Krittär, enger geännerter Tabell oder Kant.

De Kandidat KANN en anert Workflow-Dokument sinn. Knéi ginn iwwer hir `id` zougeuerdent.

### 20.2 Net opgezeechent Situatiounen

De Kandidat kann eppes maachen, wat d'Baseline ni gemaach huet: en Tool mat aneren Argumenter opruffen, oder eng Aktivitéit erreechen, déi d'Baseline net erreecht huet. Da gëtt et keng Opzeechnung, déi een nospille kann. D'Nospille MUSS dee Schrëtt mam Feelercode `REPLAY_UNRECORDED` feele loossen an en am Bericht opzielen. Et DÄERF NET e Resultat erfannen, an et DÄERF NET de richtegen Opruff maachen: E Nospillen huet keng Nebenwierkungen.

Eng Baseline, déi mam Payload-Modus `hash` oder `none` (9.4) opgezeechent gouf, enthält keng Outputen a kann nëmme bis zu hirer éischter Aktivitéit nogespillt ginn.

### 20.3 De Bericht

De Bericht vergläicht d'Duerchleef als Ganzt (Status, Wee, Versich, Tokens, Käschten, Dauer) a Knuet fir Knuet. All Knuet kritt en Uerteel:

| Uerteel | Bedeitung |
|---|---|
| `same` | Selwecht Akzeptanz a selwecht Resultat |
| `changed` | A béide Fäll ugeholl, mat engem anere Resultat. Ob dat besser ass, muss eng Persoun beurteelen |
| `improved` | Ugeholl, wou d'Baseline et net war, oder a manner Versich ugeholl |
| `regressed` | Net ugeholl, wou d'Baseline et war, oder a méi Versich ugeholl |
| `only_baseline`, `only_candidate` | Nëmme vun engem Duerchlaf erreecht: D'Weeër sinn auserneegaangen |

E nennt den éischte Punkt, wou d'Weeër auserneeginn. En Duerchlaf, deen `completed` war an et net méi ass, ass eng Regressioun; dat selwecht gëllt fir all `regressed`-Knuet. De Referenzkommando `awa replay` gëtt mam Status 2 zou, wann et eng gëtt, sou datt eng Rei opgezeechent Journaler als Regressiounssuite fir e Modellwiessel dénge kann.

### 20.4 Konformitéit

D'Stuf `replay` huet hir eegen Testfäll, an `spec/conformance/replay/` (Annex A). D'Nospille vun Tool-Resultater, vu Geschäftsevenementer an Timeouten, a vun enger Annulatioun ass duerch `sdk/typescript/tests/counterfactual.test.ts` festgeluecht.

## 21. Kennzuelen

Eng Organisatioun stellt jidderengem Parcours a jidderengem Workflow déi selwecht Froen: wéi vill ofgeschloss ginn, wou se ophalen, wéi laang se daueren, wéi dacks d'Aarbecht op Anhieb richteg ass, wat se kascht, wéi de Client sech gefillt huet. Dësen Abschnitt leet d'Äntwerte fest, sou datt zwou Implementatiounen, déi déi selwecht Opzeechnung kréien, déi selwecht Zuele beriichten, an en Dashboard, deen op där enger opgebaut ass, op där anerer gelies ka ginn.

Kennzuele gi berechent, ni geschat. Hir eenzeg Quell ass dat, wat opgezeechent gouf: Parcoursinstanze mat hiren Opzeechnungen (19.6) an d'Journaler vun den Duerchleef (Abschnitt 9).

### 21.1 De Bericht

Eng **Kennzuel** ass e `value` an `n`, d'Zuel vun de Saachen, iwwer déi de Wäert berechent gouf. Wann et näischt gëtt, aus deem se berechent ka ginn, ass `value` `null` an DÄERF NET als null beriicht ginn: Eng eidel Woch huet keng Ofschlossquote. E Lieser weist `n` iwwerall do, wou eng Quote iwwer wéineg Fäll täusche kéint.

D'Form vum Bericht ass duerch `spec/json-schema/measure-report.schema.json` festgeluecht. E Bericht deckt eng **Period** of: Mat `from` an `to` behält en d'Parcoursinstanzen an d'Duerchleef, déi um oder no `from` a virun `to` gestart goufen, a kann op ee Parcours oder ee Workflow ageschränkt ginn. E enthält:

| Deel | Inhalt |
|---|---|
| `journeys` | Fir all Parcours: seng Kennzuelen (21.2), seng Ziler mat der Zuel, déi all eenzelt erreecht huet, seng Etappe mat hire Kennzuelen (21.3) an hirem `owner`, d'Kontaktpunkten no Kanal an no Technologie, d'Artefakten no Aart, d'Verdeelung vun der Stëmmung vun ofgeschlossenen Instanze mat der Zuel vu gemoossenen a vun ofgeleeten Ännerungen, an d'Parcoure, op déi seng Sujeten duerno gewiesselt hunn (19.7) |
| `workflows` | Fir all Workflow: seng Kennzuelen (21.4), seng Aktivitéite mat hire Kennzuelen (21.5), seng Decisiounskniet mat der Zuel vun Auswäertungen no Method, seng Tools mat Opriff a Feeler, a seng Aktivitéitsfeeler no Feelercode |
| `totals` | D'Kennzuele vun de Parcoure iwwer all behale Parcoure, an d'Kennzuele vun de Workflows iwwer all behalen Duerchleef |
| `attention` | Lafend Instanzen, déi blockéiert sinn, déi eelst als éischt, jidderee mat senger Etapp, dem `owner` vun der Etapp, zënter wéini, an dem Grond, deen `journey.stalled` uginn huet |
| `series` | Ugefaange, ofgeschlossen an ofgebrach Parcoure, beendegt an net gelonge Duerchleef, Käschten, an duerchschnëttlech Stëmmung vun ofgeschlossene Parcoure, pro Dag, Woch oder Mount an UTC, mat Wochen, déi e Méindeg ufänken |
| `currency` | D'Währung vun de Käschten, wéi opgezeechent |

E Median ass dat 50. Perzentil no der Method vum nächste Rang: Vun *n* Wäerter an opsteigender Reiefolleg de Wäert op der Positioun ⌈*p*·*n*⌉. Dauere sinn a Millisekonnen, Quoten tëscht 0 an 1.

### 21.2 Kennzuele vu Parcoure

„Ugefaangen“ ass d'Zuel vun de behalenen Instanzen. „Beendegt“ Instanze sinn déi, déi `completed` oder `abandoned` sinn.

| ID | Reegel |
|---|---|
| `journey.started`, `journey.active` | Behalen Instanzen; Instanzen, déi weder ofgeschloss nach ofgebrach sinn |
| `journey.completion_rate`, `journey.abandonment_rate` | Ofgeschlosse respektiv ofgebrach duerch ugefaangen |
| `journey.stall_rate`, `journey.stalled_now` | Instanze mat mindestens engem `journey.stalled` duerch ugefaangen; lafend Instanzen, déi blockéiert sinn |
| `journey.goal_attainment` | Instanzen, déi all Zil vun hirem Parcours erreecht hunn, duerch ugefaangen. Kee Wäert fir e Parcours ouni Ziler |
| `journey.duration_median_ms`, `journey.duration_p90_ms` | Vu `started_at` bis `ended_at` vun ofgeschlossenen Instanzen |
| `journey.mood_end`, `journey.mood_change` | Duerchschnëttlech lescht Stëmmung vun de beendegten Instanzen; Duerchschnëtt vun der leschter Stëmmung minus déi éischt Stëmmung (19.9) |
| `journey.mood_measured_share` | `journey.sentiment_changed` mat der Basis `measured` duerch all dës Ännerungen. Wat net gemooss ass, gouf duerch eng Reegel ofgeleet, an e Lieser MUSS dat erkenne kënnen |
| `journey.touchpoints_per_journey`, `journey.runs_per_journey` | Entréeë vum Typ `journey.touchpoint` respektiv Duerchleef duerch ugefaangen |
| `journey.cost_per_journey` | Käschte vun de beendegten Duerchleef vum Parcours duerch ugefaangen |

### 21.3 Kennzuele vun Etappen

| ID | Reegel |
|---|---|
| `stage.entered` | Instanzen, déi an d'Etapp erakomm sinn |
| `stage.conversion` | Instanzen, déi d'Etapp ofgeschloss hunn, duerch déi, déi erakomm sinn. Eng Etapp, déi verlooss gouf, well de Parcours an hir ofgebrach gouf, ass net ofgeschloss |
| `stage.duration_median_ms` | Vum Erakomme bis zum Ofschloss |
| `stage.breach_rate` | Instanze mat engem `journey.stalled` an der Etapp duerch déi, déi erakomm sinn |
| `stage.active`, `stage.stalled_now`, `stage.abandoned` | Instanzen, deenen hir aktuell Etapp dës ass: amgaang, amgaang a blockéiert, ofgebrach |

### 21.4 Kennzuele vu Workflows

„Beendegt“ Duerchleef hunn e `run.completed`, `run.failed` oder `run.cancelled`. D'Duerchlafzäit geet vu `run.started` bis zu deem Evenement. D'Aarbechtszäit ass d'Summ vun der `duration_ms` vun den `activity.completed` an `activity.failed` vum Duerchlaf.

| ID | Reegel |
|---|---|
| `workflow.runs`, `workflow.in_progress` | Behalen Duerchleef; net beendegt Duerchleef |
| `workflow.success_rate`, `workflow.failure_rate`, `workflow.cancel_rate` | Ofgeschlossen, net gelongen, annuléiert duerch beendegt |
| `workflow.first_pass_yield` | Ofgeschlossen Duerchleef ouni `activity.failed`, `activity.retry_scheduled`, `activity.dead_lettered` oder `activity.compensated`, duerch beendegt |
| `workflow.lead_time_median_ms`, `workflow.lead_time_p90_ms`, `workflow.process_time_median_ms` | Iwwer beendegt Duerchleef |
| `workflow.flow_efficiency` | Summéiert Aarbechtszäit duerch summéiert Duerchlafzäit vun de beendegten Duerchleef, héchstens 1 |
| `workflow.event_wait_median_ms`, `workflow.event_timeout_rate` | Zäit vun `event.waiting` bis zum `event.received` um selwechte Knuet; `event.timed_out` duerch d'Waardeperioden, déi op déi eng oder aner Manéier op en Enn komm sinn |
| `workflow.human_wait_median_ms` | `waited_ms` vun `token.resumed` |
| `workflow.automation_rate` | `activity.completed`, deem säin Akteur net `human` ass, duerch all `activity.completed` |
| `workflow.retries`, `workflow.dead_letters`, `workflow.compensations`, `workflow.tool_calls`, `workflow.decisions` | Unzuel vun `activity.retry_scheduled`, `activity.dead_lettered`, `activity.compensated`, `tool.invoked`, `decision.evaluated` |
| `workflow.sla_warnings`, `workflow.sla_breaches` | Unzuel vun `sla.warning` an `sla.breached` (Abschnitt 23) |
| `workflow.tool_failure_rate` | `tool.failed` duerch `tool.completed` plus `tool.failed` |
| `workflow.contract_pass_rate`, `workflow.verification_pass_rate` | `contract.checked`, déi bestane sinn; `verification.completed` mam Uerteel `pass`; jeeweils duerch all vun hirer Aart |
| `workflow.decision_default_rate`, `workflow.model_decision_share` | Decisiounen, déi d'Standardkant geholl hunn; Decisiounen, deenen hir Method `model` ass; duerch all Decisiounen |
| `workflow.input_tokens`, `workflow.output_tokens`, `workflow.cost`, `workflow.cost_per_run` | Wéi vun de beendegten Duerchleef opgezeechent |

Entréeë vu Leitplanken (`guardrail.triggered`, Abschnitt 31) gi vu keng Kennzuel vun dëser Versioun gezielt; e Lieser zielt se am Journal.

### 21.5 Kennzuele vun Aktivitéiten

| ID | Reegel |
|---|---|
| `activity.attempts` | `activity.started` |
| `activity.failure_rate` | `activity.failed` duerch Versich, déi op en Enn komm sinn |
| `activity.duration_median_ms`, `activity.tokens` | `duration_ms`, an Input- plus Output-Tokens, vun ofgeschlossene Versich |

### 21.6 Bereetstellung

Eng Implementatioun op dëser Stuf bitt de Bericht als Daten un. Si SOLL en och am Textformat OpenMetrics ubidden, fir datt e Metrik-System en ofruffe kann: All Kennzuel mat engem Wäert gëtt e Gauge mam Numm `awa_`, gefollegt vun hirer ID, an där d'Punkten duerch Ënnerstrécher ersat sinn, mam Label `journey`, `stage`, `workflow` oder `activity` mam Numm. D'Referenzimplementatioun liwwert de Bericht mat `compute_measures`, `awa measures` an `GET /api/v1/measures`, an OpenMetrics mat `GET /api/v1/measures?format=openmetrics`.

Kennzuele soen, wat geschitt ass. Si soen net firwat, an eng Quote iwwer eng Handvoll Parcoure ass eng Anekdot: E Lieser vun engem Bericht SOLL vun all Zuel aus bei d'Parcoure an d'Journalentréeë gefouert ginn, déi dohannert stinn.

### 21.7 Konformitéit

D'Stuf `measures` huet hir eegen Testfäll, an `spec/conformance/measures/` (Annex A): eng Opzeechnung, d'Optioune vun engem Bericht an d'Wäerter, déi doraus erfollegen.

## 22. Kontexter

E **Kontext** ass eppes, wat d'Aktivitéite vun engem Duerchlaf nieft den Daten deelen, déi laanscht d'Kante fléissen: eng Bestellung, eng Tafel mat Erkenntnisser, e Log. E Workflow deklaréiert seng Kontexter; eng Aktivitéit kënnt nëmmen iwwer eng **Bindung** un e Kontext. Dësen Abschnitt leet fest, wat eng Bindung enger Aktivitéit erlaabt ze gesinn an ze maachen, sou datt „dësen Agent kann d'Bedruchssignaler net liesen“ eng Eegenschaft vum Dokument ass, op déi e Motor oppasst, a keng Konventioun.

### 22.1 Deklaratioun

E Kontext huet eng `id`, en `name`, deen am Workflow eendeiteg ass, e `sync_pattern`, an optional e `schema` (e JSON Schema), en `initial_value` an e `lifecycle` mat enger `ttl`. E Kontext ouni `initial_value` huet kee Wäert, bis eppes an e geschriwwe gëtt. E Kontext, deem säi `lifecycle` `transient` ass an deen eng `ttl` huet, huet kee Wäert méi, soubal esou vill Zäit vergaang ass, zënter e fir d'lescht geschriwwe gouf.

All `context_id` vun enger Bindung MUSS e Kontext nennen, deen de Workflow deklaréiert; en Dokument, wou dat net de Fall ass, ass ongëlteg.

### 22.2 Liesen

D'`context_bindings` vun enger Aktivitéit nennen all e Kontext an en `access_mode`. D'Modi `read`, `read_write` an `subscribe` erlaben der Aktivitéit ze liesen.

Ier en Akteur opgeruff gëtt, MUSS de Motor him de Wäert vun all Kontext ginn, un deen en zum Liese gebonnen ass, nom Numm vum Kontext, getrennt vun den Date vum Duerchlaf, an DÄERF NET him iergendeen anere Kontext ginn. Eng Aktivitéit ouni Bindung kritt kee Kontext. E Kontext ass keen Deel vun den Date vum Duerchlaf: Konditiounen (Abschnitt 6) gesinn en net, an e reest net laanscht d'Kanten.

Eng Bindung ass obligatoresch, ausser se seet `required: false`. Wann e Kontext, deen d'Aktivitéit obligatoresch liese muss, kee Wäert huet, schléit d'Aktivitéit mat `CONTEXT_MISSING` feel, ier hiren Akteur opgeruff gëtt; dëse Feeler gëtt net nach eng Kéier probéiert. E Kontext, deen net obligatoresch ass a kee Wäert huet, gëtt ewechgelooss.

D'`transforms.on_read` vun enger Bindung, e Pad (6.2), wielt deen Deel vum Wäert aus, deen d'Aktivitéit kritt.

All Kéier, wann eng Aktivitéit Kontexter kritt, schreift de Motor `context.read` an de Journal, mat, fir all Kontext, deen zum Liese gebonnen ass, senger `context_id`, sengem `context_name`, dem `access_mode`, ob en `present` war, an engem Hash vum Wäert, deen iwwerginn gouf.

### 22.3 Schreiwen

D'Modi `write`, `read_write` an `publish` erlaben der Aktivitéit ze schreiwen. En Akteur gëtt dat, wat e schreift, mat sengem Resultat zréck, nom Numm vum Kontext. De Motor wennt et un, soubal d'Resultat vun der Aktivitéit ugeholl ass (Abschnitt 11), no dem `sync_pattern` vum Kontext:

| `sync_pattern` | E Schreifvirgang |
|---|---|
| `shared_state` | Ersetzt de Wäert |
| `blackboard` | Muss en Objet sinn; seng Eegenschafte ginn dem Wäert bäigefüügt an ersetzen déi mam selwechten Numm. E spéidere Schreiwer läscht e fréiere net |
| `message_passing`, `event_sourcing` | Gëtt ugehaangen: De Wäert vum Kontext ass d'Lëscht vun deem, wat geschriwwe gouf, an der Reiefolleg |

D'`transforms.on_write` vun enger Bindung, e Pad, setzt dat, wat geschriwwe gëtt, amplaz dovun op dee Pad bannent dem Wäert.

E Schreifvirgang gëtt refuséiert, an d'Aktivitéit schléit feel, ouni datt se nach eng Kéier probéiert gëtt, wann:

- de Workflow kee Kontext mat deem Numm deklaréiert, oder d'Aktivitéit keng Bindung un en huet, déi d'Schreiwen erlaabt: `CONTEXT_ACCESS_DENIED`;
- de Kontext e `schema` huet an d'Resultat him net entsprécht: `CONTEXT_INVALID`. Bei de Mustere mat Uhänke beschreift d'Schema eng Entrée; bei deenen aneren de Wäert nom Schreiwen.

D'Schreifvirgäng vun enger Aktivitéit ginn zesummen ugewannt oder guer net. De Motor schreift fir all ugewannte Schreifvirgang `context.written` an de Journal, mam Kontext, sengem `sync_pattern`, dem `access_mode`, engem Hash vum Wäert duerno an, als Payload (9.4), deem, wat d'Aktivitéit geschriwwen huet (`written`), a fir all refuséierte Schreifvirgang `context.denied`, mam Grond.

D'Wäerter vun de Kontexter sinn Deel vum Zoustand, aus deem en Duerchlaf recuperéiert gëtt (10.3).

### 22.4 Konformitéit

D'Stuf `contexts` huet Ausféierungstestfäll (Annex A), an deenen Akteure gescript sinn, fir Kontexter ze schreiwen, an déi soen, wat all Akteur kritt muss hunn a wat all Kontext um Enn enthält. D'Liewensdauer vun engem transiente Kontext, `transforms` a Schreifvirgäng vun enger Persoun, déi eng Aufgab ofschléisst, sinn duerch `sdk/typescript/tests/contexts_service_levels.test.ts` festgeluecht.

Wat dës Stuf net mécht: `visibility` iwwer de Workflow eraus an `access_rights` op extern Ressourcë bleiwen deskriptiv. E Motor op dëser Stuf kontrolléiert, wat en engem Akteur iwwerreecht; e kann net kontrolléieren, wat en Akteur mat anere Mëttelen erreecht.

## 23. Service-Levelen

Eng Aktivitéit oder e Workflow kann e **Service-Level** (`sla`) droen: wéi laang d'Aarbecht dauere soll a wéi laang se héchstens daueren dierf. D'`max_duration` vun engem Resultatskontrakt (11.4) begrenzt ee Versuch a bitt en of. E Service-Level geet ëm dat Verspriechen, dat deem gemaach gouf, dee waart: E zielt alles, Waarden an Neiversich abegraff, an e beobacht meeschtens nëmmen.

### 23.1 Bedéngungen

| Eegenschaft | Bedeitung |
|---|---|
| `target_time` | Eng Dauer (13.5). Doriwwer eraus ass d'Aarbecht par rapport zu hirer Zilzäit spéit |
| `max_time` | Eng Dauer. Doriwwer eraus ass de Service-Level verletzt |
| `escalation_policy.warning_threshold` | Eng Dauer, déi d'Plaz vun `target_time` als Warnpunkt anhëlt |
| `escalation_policy.warning_action` | Gëtt vun der Warnung matgedroen. Wat se bedeit, entscheet den Host |
| `escalation_policy.breach_action` | `record`, de Standard, oder `fail` (23.3). All anere Wäert gëtt vun der Entrée matgedroen a wéi `record` behandelt |
| `escalation_policy.notify_roles` | Rollen, déi informéiert solle ginn, vun den Entréeë matgedroen. Se ze informéieren ass d'Aarbecht vum Host |
| `name` | Gëtt vun den Entréeë matgedroen |

### 23.2 Wat gemooss gëtt, a wéini

Fir eng Aktivitéit gëtt d'Zäit gezielt vum Moment un, wou en Token se erreecht, bis hiert Resultat ugeholl ass: all Versuch, d'Verzögerungen tëscht de Versich an all Waarden op eng Persoun. Fir e Workflow gëtt d'Zäit vu `run.started` u gezielt.

De Motor vergläicht déi gebrauchten Zäit mam Service-Level:

- wann d'Resultat vun enger Aktivitéit ugeholl gëtt, ier en anere Versuch geplangt gëtt, an nach eng Kéier, soubal d'Verzögerung virun deem Versuch ofgelaf ass;
- wann den Duerchlaf op en Enn kënnt, ier `run.completed` oder `run.failed` opgezeechent gëtt;
- wann den Host e freet, d'Aarbecht ze kontrolléieren, déi waart. En Host vun Duerchleef, déi waarden, MUSS no engem Zäitplang froen, sou wéi en d'Waarde vun Evenementer oflafe léisst (18.3).

Wann de Warnpunkt iwwerschratt ass, `max_time` awer nach net, schreift de Motor eemol `sla.warning` an de Journal, mat `scope` (`activity` oder `workflow`), `elapsed_ms`, dem `threshold` an, wou uginn, dem `name`, der Warn-`action` an `notify_roles`. Wann `max_time` iwwerschratt ass, schreift en eemol `sla.breached` an de Journal, mat `scope`, `elapsed_ms`, `max_time`, der `action` an, wou uginn, `name` an `notify_roles`. All Entrée gëtt eemol fir e Besuch vun engem Token bei enger Aktivitéit opgezeechent, an eemol fir en Duerchlaf.

### 23.3 Verletzung

Aarbecht, déi ze spéit fäerdeg gouf, bleift gëlteg. De Motor DÄERF NET en ugeholl Resultat réckgängeg maachen oder refuséieren, well et no `max_time` koum, egal wéi d'Aktioun bei Verletzung ass: D'Verletzung gëtt opgezeechent an den Duerchlaf geet weider.

Mat `breach_action: fail` gëtt op Aarbecht, déi *net* fäerdeg ass, net méi gewaart:

- eng Aktivitéit, déi hir `max_time` iwwerschratt huet, gëtt net nach eng Kéier probéiert: Si schléit mat `SLA_BREACH` feel;
- en Token, deen un enger Aktivitéit waart, déi hir `max_time` iwwerschratt huet, schléit mat `SLA_BREACH` feel, wann den Host kontrolléiert;
- en Duerchlaf, deen d'`max_time` vu sengem Workflow iwwerschratt huet an nach leeft oder waart, schléit feel, wann den Host kontrolléiert: Ee vu sengen net fäerdegen Tokens schléit mat `SLA_BREACH` feel, an den Duerchlaf geet op en Enn wéi all Duerchlaf mat engem net gelongenen Token (5.7).

`SLA_BREACH` gëtt ni nach eng Kéier probéiert.

### 23.4 Wat e Service-Level net ass

D'`metrics` vun engem Service-Level nennen Zilwäerter fir Kennzuelen (Abschnitt 21). Si sinn hei informativ: E Motor wäert se net aus. Warnungen a Verletzunge ginn duerch d'Kennzuelen `workflow.sla_warnings` an `workflow.sla_breaches` gezielt.

### 23.5 Konformitéit

D'Stuf `service_levels` huet Ausféierungstestfäll (Annex A), déi op enger Auer lafen: Akteure brauche gescripte Zäit, an den Testfall stellt d'Auer weider a freet de Motor, ze kontrolléieren, wat waart. D'Aufgab vun enger Persoun, déi méi laang dauert wéi hire Service-Level, ass duerch `sdk/typescript/tests/contexts_service_levels.test.ts` festgeluecht.

## 24. Ënnerworkflows

E Workflow kann ee vu senge Schrëtt maachen, andeems en en anere Workflow leeft. De Schrëtt ass eng Aktivitéit wéi all aner: Si kritt Daten, si gëtt e Resultat zréck, d'Resultat gëtt un de Kontrakt an d'Verifikatioun vun der Aktivitéit gemooss, a si kann feelschloen, nach eng Kéier probéiert ginn, waarden an annuléiert ginn. Wat se ausféiert, ass en **Ënnerduerchlaf** vum opgeruffene Workflow, mat senger eegener Duerchlaf-ID a sengem eegene Journal, an deen an deenen zwee Journaler mam **Elterenduerchlaf** verlinkt ass.

### 24.1 E Workflow opruffen

Eng Aktivitéit mat `is_expandable: true` an enger `expansion_workflow_id` ass eng **Opruff-Aktivitéit**. Si gëtt vun engem Ënnerduerchlaf vum Workflow ausgefouert, deen `expansion_workflow_id` nennt, egal wéi hiren `actor_type` ass: En Akteur, deen den Deployment fir en Akteurstyp registréiert, ersetzt en net, an hir `a2a`, `tools` a `programs` ginn net benotzt. Eng Aktivitéit mat `is_expandable: true` an ouni `expansion_workflow_id` nennt kee Workflow; si gëtt wéi virdrun vun hirem Akteur ausgefouert.

Eng Aktivitéit KANN `subworkflow` droen:

| Feld | Bedeitung |
|---|---|
| `input` | En Objet. All Eegenschaft ass eng Eegenschaft vum Input vum Ënnerduerchlaf, an hire Wäert e Pad (6.1) an den Date vum Token vum Elterenduerchlaf. E Pad, deen op näischt féiert, gëtt keng Eegenschaft. Wann et feelt: kuckt 24.2 |
| `output` | En Objet. All Eegenschaft ass eng Eegenschaft vum Resultat vun der Aktivitéit, an hire Wäert e Pad am Output vum Ënnerduerchlaf (24.3). E Pad, deen op näischt féiert, gëtt keng Eegenschaft. Wann et feelt, ass d'Resultat den Output vum Ënnerduerchlaf |

**Wou den opgeruffene Workflow hierkënnt.** E Motor kritt d'Workflows, déi en opruffen dierf: D'Referenzmotore kréie se an der Optioun `subworkflows.workflows`, an en Host (Abschnitt 19) gëtt all Duerchlaf d'Workflows, déi bei him registréiert sinn. En Ënnerduerchlaf gëtt nëmmen aus engem Workflow gestart, deen esou iwwerginn gouf; e Motor DÄERF NET ee vun anzwousch anescht hierhuelen. Wann de genannte Workflow net dorënner ass, schléit de Versuch mam Feelercode `SUBWORKFLOW_NOT_FOUND` feel, a keen Ënnerduerchlaf gëtt gestart.

**Déift.** En Duerchlaf, deen en Host oder en Opruffer start, huet d'Déift 0; en Ënnerduerchlaf huet d'Déift vu sengem Elterenduerchlaf plus eent. E Motor huet eng **Déiftegrenz**, 8, ausser den Deployment setzt eng aner (`subworkflows.max_depth`). E Versuch, deen en Ënnerduerchlaf méi déif wéi d'Grenz starte géif, schléit mat `SUBWORKFLOW_DEPTH_EXCEEDED` feel, a keen Ënnerduerchlaf gëtt gestart. E Workflow KANN sech selwer opruffen; d'Grenz begrenzt, wéi déif en dobäi geet.

`SUBWORKFLOW_NOT_FOUND` an `SUBWORKFLOW_DEPTH_EXCEEDED` ginn ni nach eng Kéier probéiert.

### 24.2 Den Ënnerduerchlaf starten

All Versuch vun enger Opruff-Aktivitéit (11.3) start en neien Ënnerduerchlaf, ausser e Versuch, deen d'Resultat vun engem Ënnerduerchlaf iwwerhëlt, dee gewaart huet (24.4).

- **Input.** Mat `subworkflow.input` ass den Input vum Ënnerduerchlaf dat Objet, dat et zouuerdent. Ouni et kritt den Ënnerduerchlaf d'Daten, déi d'Aktivitéit kréie géif: d'Date vum Token vum Elterenduerchlaf ouni d'Eegenschaften, deenen hiren Numm mat `_` ufänkt, an ouni d'Opzeechnunge vum Motor `activities` an `decisions` (5.2, 5.5.3).
- **Versioun.** Den Ënnerduerchlaf start op där Versioun vum opgeruffene Workflow, op där en neien Duerchlaf vun deem Workflow op deem Host starte géif (25.1: déi neist registréiert, oder déi, op déi den Host fixéiert), an ass un se gebonnen wéi all Duerchlaf: E gëtt op där Versioun restauréiert, recuperéiert a weidergefouert, egal wéi eng Versioun nom Start registréiert gëtt.
- **Identitéit.** Den Ënnerduerchlaf huet eng nei Duerchlaf-ID. Säi `run.started` dréit, nieft deem, wat 9.3 opzielt, `depth` an `parent`: d'`run_id` an d'`workflow_id` vum Elterenduerchlaf, d'`node_id` vun der Opruff-Aktivitéit, d'`token_id`, den `attempt`, d'`seq` vum `activity.started` vum Versuch am Journal vum Elterenduerchlaf, an d'`root_run_id`, den Duerchlaf mat der Déift 0 iwwer him.
- **Opzeechnung am Elterenduerchlaf.** Tëscht dem `activity.started` vum Versuch an dem Evenement, dat en ofschléisst, zeechent den Elterenduerchlaf `subworkflow.started` op (24.7).
- **Kontexter.** D'Kontexter vum Elterenduerchlaf (Abschnitt 22) ginn net mam Ënnerduerchlaf gedeelt, an d'Kontexter, déi d'Opruff-Aktivitéit kritt, ginn net weiderginn: Den Ënnerduerchlaf huet d'Kontexter, déi säin eegene Workflow deklaréiert.
- **Deployment.** Den Ënnerduerchlaf leeft ënner dem Deployment vum Elterenduerchlaf: déi selwecht Akteuren, Modellprovider, Tools an hir Rechter, de Payload-Modus (9.4), de Journalspäicher, de Récepteur fir Geschäftsevenementer, d'Wëssensbasis, d'Auer an d'Simulatiounsastellung, an déi selwecht Workflows zum Opruffen. All Duerchlaf hält säin eegene Journal, vun 1 un nummeréiert.
- **Autorisatioun.** Ënner enger Richtlinn (Abschnitt 30) ass de Start vun engem Ënnerduerchlaf Deel vun der Ausféierung vun der Opruff-Aktivitéit: Iwwer d'Opruff-Aktivitéit gëtt als `perform_activity` decidéiert, an iwwer den Ënnerduerchlaf gëtt net als `start_run` decidéiert. Iwwer all Aktivitéit vum Ënnerduerchlaf gëtt duerno decidéiert wéi an all Duerchlaf, an de `run.started` vum Ënnerduerchlaf nennt de Principal, deen den Duerchlaf mat der Déift 0 gestart huet (30.4). AEP 0003 hält dës Decisioun fest.

*Figur 24-1 (informativ). Wat d'Richtlinn decidéiert, wann en Duerchlaf e Workflow opréift.*

```mermaid
sequenceDiagram
    autonumber
    actor Ana as Ana (starts the claim)
    participant P as Parent run "Claim"
    participant Pol as Policy (30)
    participant C as Child run "Approval"
    Ana->>P: start the run
    P->>Pol: start_run, principal ana
    Pol-->>P: allow
    P->>Pol: perform_activity "Approve" (the call activity)
    Pol-->>P: allow
    P->>C: start the child run (no start_run decision)
    Note over C: run.started names principal ana, the starter of the root
    C->>Pol: perform_activity, complete_task, approve for each of its activities
    Pol-->>C: allow or deny, with separation of duties over parent and child
    C-->>P: the child's outcome
```

### 24.3 Ofschloss a Feeler

En Ënnerduerchlaf leeft, bis en e Resultat erreecht (5.7) oder waart (24.4).

**Output.** Den Output vun engem Ënnerduerchlaf, deen ofgeschloss ass, sinn d'Date vu senge `completed`-Tokens, zesummegefouert an der Reiefolleg, an där d'Tokens erstallt goufen, ouni d'Eegenschaften, deenen hiren Numm mat `_` ufänkt, an ouni `activities` an `decisions`: den Output, deen 28.8 definéiert. Mat `subworkflow.output` gëtt en esou zougeuerdent, wéi 24.1 et seet.

**Ofgeschloss.** Den Elterenduerchlaf zeechent `subworkflow.completed` op. D'Resultat vum Versuch ass `{"output": <the outcome>}`, an duerno ass et d'Resultat vun engem Akteur wéi all anert: De Resultatskontrakt gëtt gepréift, duerno d'Verifikatioun (11.3); en ugeholl Resultat gëtt an d'Date vum Token zesummegefouert (5.2) an ënner `activities.<id>.output` opgezeechent. Eng Opruff-Aktivitéit gëtt no engem refuséierte Resultat ni mat Feedback nei ausgefouert (7.4, 11.3), egal wéi hiren `actor_type` ass: E Workflow hëlt kee Feedback un. Mat `on_violation: "escalate_human"` gëtt e refuséiert Resultat enger Persoun iwwerginn, wéi 11.5 et seet.

**Net gelongen.** Wann den Ënnerduerchlaf feelschléit, zeechent den Elterenduerchlaf `subworkflow.failed` op, an de Versuch schléit mam Feelercode `SUBWORKFLOW_FAILED` feel, deem seng Noriicht den opgeruffene Workflow nennt an d'Noriicht vum éischte Feeler vum Ënnerduerchlaf erëmgëtt.

D'**Ursaach** vum Feeler ass de Code vum éischte Feeler vum Ënnerduerchlaf. Wann dee Feeler selwer e `SUBWORKFLOW_FAILED` ass, ass d'Ursaach déi Ursaach, déi en dréit, sou datt d'Ursaach ëmmer de Code vum éischte Feeler um déifsten Niveau ass. De Motor zeechent d'Ursaach als `error.cause` an `subworkflow.failed` op (wa se sech vun `error.code` ënnerscheet), am `activity.failed` vun der Opruff-Aktivitéit, an an `token.failed`, wann den Token feelschléit.

- Wann d'Ursaach e permanente Code ass (10.1), oder e Code, deen d'`non_retryable_errors` vun der Opruff-Aktivitéit opzielen, géif bei all Versuch dee selwechte Feeler kommen: De Versuch kann net widderholl ginn (`retryable: false`), d'Aktivitéit schléit direkt feel, a keen aneren Ënnerduerchlaf gëtt gestart.
- Soss gëtt `SUBWORKFLOW_FAILED` ënner der Neiversuchsrichtlinn vun der Aktivitéit (10.1) nach eng Kéier probéiert, wéi all Feeler, deen net ausgeschloss ass. All Neiversuch ass en neie Versuch, deen en **neien Ënnerduerchlaf** mat enger neier Duerchlaf-ID start.

Den net gelongenen Ënnerduerchlaf bleift opgezeechent. D'Kompensatioun vun engem Ënnerduerchlaf (13.6) ass seng eegen: E kompenséiert dat, wat en ofgeschloss huet, ier en `run.failed` opzeechent, an den Elterenduerchlaf kompenséiert d'Opruff-Aktivitéit, wann d'Aktivitéit en Handler nennt, wéi all aner. AEP 0004 hält dës Reegel an d'Strategie fir hir Weiderentwécklung fest.

*Figur 24-2 (informativ). Ob en net gelongenen Ënnerduerchlaf nei gestart gëtt.*

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>activity.retry_scheduled<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

D'Totaler vun engem Elterenduerchlaf (`run.completed`, `run.failed`: Tokens, Käschten, Schrëtt) zielen nëmme seng eege Aarbecht. Déi vun engem Ënnerduerchlaf stinn a sengem eegene Journal.

### 24.4 Waarden

En Ënnerduerchlaf, dee waart (5.6, 18.3, 28.6), léisst den Token vum Elterenduerchlaf waarden.

- De Versuch hält ouni Resultat op, mat `token.waiting` amplaz vun `activity.completed` oder `activity.failed`, wéi 28.6 et seet, mat `reason: "subworkflow"`, der `run_id` an der `workflow_id` vum Ënnerduerchlaf, an `waiting_for`: `human`, wann den Ënnerduerchlaf op eng Persoun waart, soss `event`.
- De Status vum Elterenduerchlaf follegt 5.7, wou en Token, deen op en Ënnerduerchlaf waart, esou gezielt gëtt, wéi wann en op dat waarde géif, op wat den Ënnerduerchlaf waart: Den Elterenduerchlaf ass `waiting_human`, wann iergendeen Ënnerduerchlaf, op deen e waart, op eng Persoun waart.
- Den Elterenduerchlaf ass deen Duerchlaf, deen en Host kennt. All Operatioun, déi en Host um Elterenduerchlaf mécht, erreecht d'Ënnerduerchleef, op déi e waart: E Geschäftsevenement, dat dem Elterenduerchlaf geliwwert gëtt, gëtt hinne geliwwert (18.3), wou all Duerchlaf eng Evenement-ID ignoréiert, déi e schonn ugeholl huet; d'Aufgab vun enger Persoun an engem Ënnerduerchlaf gëtt iwwer den Elterenduerchlaf ofgeschloss, genannt duerch d'Duerchlaf-ID vum Ënnerduerchlaf an d'ID vum Token, an engem Agent vun engem Ënnerduerchlaf, deen no Input freet (28.6), gëtt iwwer den Elterenduerchlaf geäntwert; déi nächst Frist vum Elterenduerchlaf ass déi fréist vu senger eegener an hiren; Zäit vergoe loossen an d'Kontroll vu Service-Levelen (23.2) wierken och op si. Eng Liwwerung gëtt d'Zuel vun den Tokens zréck, déi se am Elterenduerchlaf an a sengen Ënnerduerchleef fräigelooss huet.
- Wann en Ënnerduerchlaf, deen erëm opgeholl gouf, e Resultat erreecht, zeechent den Elterenduerchlaf `token.resumed` op, mat `reason: "subworkflow"`, der `run_id` vum Ënnerduerchlaf a sengem `status`, a féiert d'Aktivitéit vun engem neien `activity.started` aus nach eng Kéier aus. Dëse Versuch start keen Ënnerduerchlaf: E iwwerhëlt d'Resultat vum Ënnerduerchlaf, dee gewaart huet, wéi 24.3 et seet. Wann den Ënnerduerchlaf erëm waart, waart den Token vum Elterenduerchlaf weider.

### 24.5 Annulatioun

D'Annuléiere vun engem Elterenduerchlaf (5.8) annuléiert als éischt all Ënnerduerchlaf, op deen e waart; deen zeechent `run.cancelled` mam Grond `parent_cancelled` op a kompenséiert, wéi 5.8 et seet; den Elterenduerchlaf zeechent `subworkflow.cancelled` op. Wann en Token, deen op en Ënnerduerchlaf waart, aus engem anere Grond zréckgezu gëtt oder feelschléit (13.3, 23.3), gëtt den Ënnerduerchlaf op déi selwecht Aart annuléiert, mam Grond `parent_failed`. En Ënnerduerchlaf gëtt net eleng fir sech annuléiert: En Host annuléiert den Duerchlaf mat der Déift 0, an e Parcours, deen op en Enn kënnt, annuléiert seng Duerchleef (19.5) an domat hir Ënnerduerchleef.

### 24.6 Simulatioun

Wann en Duerchlaf simuléiert gëtt (d'Referenzoptioun `simulate`), ginn och seng Ënnerduerchleef simuléiert: En Ënnerduerchlaf leeft an der Simulatioun, säi `run.started` seet dat, an déi gescripte Resultater, déi en Deployment fir Aktivitéiten no Numm gëtt (`simulated_outputs`), gëllen och fir d'Aktivitéite vun den Ënnerduerchleef. E Skript, dee fir den eegenen Numm vun der Opruff-Aktivitéit uginn ass, gëtt net benotzt: D'Aktivitéit gëtt vun hirem Ënnerduerchlaf ausgefouert.

### 24.7 Opzeechnung

| Evenement, am Journal vum Elterenduerchlaf | `data` |
|---|---|
| `subworkflow.started` | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `depth` vum Ënnerduerchlaf, an `input` ënner dem Payload-Modus |
| `subworkflow.completed` | `run_id`, `workflow_id`, `duration_ms` vum Ënnerduerchlaf, an `output`, d'Resultat no der Zouuerdnung, ënner dem Payload-Modus |
| `subworkflow.failed` | `run_id`, `workflow_id`, an `error`: de `message` an de `code` vum éischten net gelongenen Token vum Ënnerduerchlaf |
| `subworkflow.cancelled` | `run_id`, `workflow_id`, `reason` |

All Evenement dréit d'`token_id`, d'`node_id` an den `attempt` vun der Opruff-Aktivitéit. Den eegene Journal vun engem Ënnerduerchlaf ass e Journal wéi all aneren (Abschnitt 9); säi `run.started` dréit `parent` an `depth` (24.2).

D'**Resultat vun engem Duerchlaf** zielt seng Ënnerduerchleef an hir Ënnerduerchleef op, an der Reiefolleg, an där se gestart goufen, jidderee mat `run_id`, `parent_run_id`, `workflow_id`, `workflow_name`, `node_id`, `token_id`, `attempt`, `depth`, `status`, `started_at` an, soubal en e Resultat huet, `ended_at`. D'Referenzmotore liwweren et als `getSubworkflowRuns()` an `subworkflow_runs()`, an am Python-`result()` als `subworkflow_runs`.

Wat d'Opzeechnung liest, gesäit dat hei:

| Lieser | Wat e gesäit |
|---|---|
| D'Erklärung vun engem Duerchlaf (14) | D'Rezept vum Elterenduerchlaf weist all Versuch vun enger Opruff-Aktivitéit mam Ënnerduerchlaf, deen e gestart huet, no Duerchlaf-ID, a wéi en ausgaangen ass. En Ënnerduerchlaf gëtt duerch säin eegent Rezept erkläert, aus sengem eegene Journal an dem Workflow, deen e gelaf ass |
| Kontrafaktescht Nospillen (20) | D'Resultat vun enger Opruff-Aktivitéit gëtt aus dem Baseline-Journal geholl, wéi dat vun enger Applikatioun (20.1). Keen Ënnerduerchlaf gëtt gestart: E Nospillen huet keng Nebenwierkungen |
| Kennzuelen (21) | En Ënnerduerchlaf ass en Duerchlaf vum opgeruffene Workflow a gëtt an de Kennzuele vun deem Workflow gezielt; d'Opruff-Aktivitéit gëtt an deene vum Elterenduerchlaf gezielt, wéi all Aktivitéit. D'Waarde vum Elterenduerchlaf op en Ënnerduerchlaf ass keent Waarden op eng Persoun: `token.resumed` mam Grond `subworkflow` dréit keng `waited_ms` |
| Parcoure (19) | En Ënnerduerchlaf vun engem Duerchlaf, dee fir eng Parcoursinstanz gestart gouf, gehéiert zu där Instanz: D'`runs` vun der Instanz ziele se mat `parent_run_id` op, an den Host zeechent fir en `journey.run_started` an `journey.run_ended` op, mat `parent_run_id`, esou wéi e se fir den Elterenduerchlaf opzeechent, virum eegene `journey.run_ended` vum Elterenduerchlaf. Seng Aktivitéiten an Tool-Opriff realiséiere Kontaktpunkten (19.8); d'Geschäftsevenementer, déi e publizéiert, ginn ugeholl, wann den Elterenduerchlaf zur Rou kënnt (19.5); e Workflow, deen d'Workflows vum Parcours opruffen, ass ee vun de Workflows vum Parcours, wann et drëms geet ze entscheeden, wéi eng Evenementer de Parcours betreffen. De Feeler vun engem Ënnerduerchlaf blockéiert de Parcours net; dee vum Elterenduerchlaf scho |
| Telemetrie (26) | En Ënnerduerchlaf ass eng eegen Trace, där hire Run-Span op de Versuchs-Span vum Elterenduerchlaf verlinkt (26.2) |
| Nowäiser (32) | En Ënnerduerchlaf ass en Duerchlaf, zitéiert mat senger eegener Duerchlaf-ID; e Bericht, deen den opgeruffene Workflow ofdeckt, deckt och seng Ënnerduerchleef of |

### 24.8 Dauerhaftegkeet

Den Zoustand vun engem Elterenduerchlaf (10.3) enthält den Zoustand vun all Ënnerduerchlaf, op deen e waart, sou datt den Elterenduerchlaf a seng Ënnerduerchleef zesumme gespäichert, restauréiert a weidergefouert ginn. En Ënnerduerchlaf gëtt ni eleng fir sech restauréiert, gespäichert oder weidergefouert.

D'`metadata.subworkflows` vum Checkpoint enthält, wou den Duerchlaf där huet: `depth`; `parent`, wéi an 24.2, fir en Ënnerduerchlaf; `runs`, d'Lëscht vun 24.7 fir déi eege Ënnerduerchleef vum Duerchlaf an hir Nokommen; `live`, fir all Ënnerduerchlaf, op deen den Duerchlaf waart oder deem säi Resultat en nach net iwwerholl huet, `{run_id, workflow_id, state}` mam eegenen Zoustand vun deem Ënnerduerchlaf; an `performed`, fir all Aktivitéit, déi mat engem Principal (30.6) an engem Ënnerduerchlaf ofgeschloss gouf, deen op en Enn komm ass, op iergendenger Déift, `{run_id, activity_id, activity_name, principal_ids}`. Eng Implementatioun, déi e Späicher mat aneren deelt (29.5), MUSS dës Form schreiwen.

- **Runtime-Verzeechnes (19.10).** `runtime.json` enthält nëmmen Duerchleef mat der Déift 0, jidderee mat sengen Ënnerduerchleef dran. De Journal vun all Ënnerduerchlaf ass e Fichier an `journals/` ënner senger eegener Duerchlaf-ID. Bei der Erhuelung gëtt en Ënnerduerchlaf mat sengem Elterenduerchlaf weidergefouert, a säi Journal geet bei der nächster `seq` vu sengem eegene Journal mat `run.resumed` weider; d'Versioun vum Workflow, déi all Ënnerduerchlaf leeft (d'`workflow_version` vu sengem Zoustand), muss registréiert sinn, soss refuséiert den Host ze starten.
- **Gemeinsame Späicher (29).** En Ënnerduerchlaf gehéiert zu der Partitioun vu sengem Duerchlaf mat der Déift 0: En Ënnerduerchlaf vun engem Duerchlaf, dee fir eng Parcoursinstanz gestart gouf, ass an der Partitioun vum Sujet, en Ënnerduerchlaf vun engem Duerchlaf ausserhalb vun all Parcours an `run:<root run id>`. En Ënnerduerchlaf a säin Elterenduerchlaf sinn also ni a verschiddene Partitiounen, an ee Lock deckt allebéid of. De Späicher hält all Ënnerduerchlaf als eegenen Duerchlaf (am PostgreSQL-Späicher eng Zeil vu `runs` an där Partitioun), sou datt säi Journal zu engem Duerchlaf gehéiert an e Lieser e fënnt, mä en Host iwwerhëlt nëmmen Duerchleef mat der Déift 0, jidderee mat sengen Ënnerduerchleef; en adoptéiert ni en Ënnerduerchlaf eleng. D'Waardeperioden an d'Fristen, déi e Späicher fir en Duerchlaf fënnt (29.1, Punkt 4), schléissen déi vu sengen Ënnerduerchleef an. En Host, dee gefrot gëtt, eng Aufgab vun engem Ënnerduerchlaf ofzeschléissen, hält d'Partitioun, déi de Späicher fir dësen Duerchlaf uginn huet.

### 24.9 Ausserhalb vum Ëmfang

E Workflow op engem aneren Host oder iwwer A2A als Ënnerduerchlaf opruffen (en A2A-Agent, deen e Workflow ass, ass en Akteur, Abschnitt 28); engem Ënnerduerchlaf Daten iwwerginn, nodeems e gestart gouf, anescht wéi iwwer Geschäftsevenementer; en Ënnerduerchlaf, dee säin Elterenduerchlaf iwwerlieft; en Ënnerduerchlaf vun enger Workflow-Versioun géint en Elterenduerchlaf lafen, deen eng aner registréiert huet; d'Aktivitéite vun engem ofgeschlossenen Ënnerduerchlaf kompenséieren, wann den Elterenduerchlaf spéider feelschléit (den Elterenduerchlaf kompenséiert d'Opruff-Aktivitéit iwwer hiren Handler).

### 24.10 Konformitéit

D'Stuf `subworkflows` huet Ausféierungstestfäll (Annex A), deenen hire Workflow déi aner `workflows` vum Testfall opréift, mat gescripten Akteure fir d'Aktivitéite vun allen, an Erwaardungen un de Journal vum Elterenduerchlaf an un dee vun all Ënnerduerchlaf. En Duerchlaf, dee mat engem waarden Ënnerduerchlaf restauréiert gëtt, op engem Runtime-Verzeechnes an op engem PostgreSQL-Späicher, ass duerch `sdk/typescript/tests/subworkflow.test.ts` an `sdk/python/tests/test_subworkflow.py` festgeluecht.

## 25. E Workflow änneren, während Duerchleef lafen

En Duerchlaf, deen op eng Persoun, e Geschäftsevenement oder eng Frist waart, kann Woche daueren, an e Parcours (Abschnitt 19) Méint. Säi Workflow ännert sech an der Tëschenzäit: E Schrëtt kënnt dobäi, eng Iwwerpréiwung gëtt automatiséiert, e Waarde gëtt ersat. Dësen Abschnitt leet fest, wat mat den Duerchleef geschitt, déi amgaang sinn, wann eng nei Versioun vun hirem Workflow registréiert gëtt, wéi en Operateur en Duerchlaf vun enger Versioun op eng aner réckelt, a wéi zwou Versioune verglach ginn, fir ze wëssen, wéi eng Duerchleef geréckelt kënne ginn.

D'Reegel ass, datt **näischt sech vum selwe réckelt**. En Duerchlaf behält d'Versioun, op där e gestart ass, bis eng Migratioun, déi explizit ugefrot a komplett gepréift gouf, e réckelt.

### 25.1 Versiounen a Fixéierung

E Workflow gëtt duerch seng `id` identifizéiert; seng `version` (8.1) ass eng semantesch Versioun. Zwee Dokumenter mat derselwechter `id` an derselwechter `version` sinn dee selwechte Workflow: Eng Versioun, op där Duerchleef gestart sinn, SOLL NET geännert ginn, well hir Ännerung d'Duerchleef ännert, déi amgaang sinn.

En Duerchlaf ass un d'Versioun gebonnen, op där e gestart ass. `run.started` zeechent se als `workflow_version` op (9.3), an den Zoustand vum Duerchlaf (10.3) dréit se. E Motor MUSS all Schrëtt vun engem Duerchlaf géint d'Dokument vun där Versioun ausféieren, bis eng Migratioun (25.3) den Duerchlaf op eng aner réckelt.

En Host KANN e puer Versioune vun engem Workflow zur selwechter Zäit registréiert hunn. E MUSS:

- en neien Duerchlaf op der **neister** registréierter Versioun starten, no der Reiefolleg vun de semantesche Versiounen, ausser den Opruffer nennt eng Versioun, oder den Host ass esou konfiguréiert, datt en de Workflow op eng Versioun **fixéiert**, op där nei Duerchleef dann starten. Dat gëllt fir Duerchleef, déi en Opruffer start, Duerchleef, déi den Ausléiser oder d'Etapp vun engem Parcours start (19.2, 19.3), Duerchleef, déi e Geschäftsevenement start (18.4), an Ënnerduerchleef (24.2);
- all Duerchlaf, deen amgaang ass, op senger eegener Versioun halen, wann eng aner Versioun registréiert gëtt, an nodeems den Host nei gestart huet (19.10) oder en aneren Host den Duerchlaf iwwerholl huet (29.2);
- all Versioun halen, op där en Duerchlaf ass, deen nach net op en Enn komm ass. E Runtime-Verzeechnes (19.10) hält all Versioun vun engem Workflow an engem eegene Fichier, `definitions/workflow-<id>@<version>.json`; e gemeinsame Späicher hält all Versioun als eege Zeil vun `definitions` (29.4). Eng Versioun registréiere läscht keng aner. Eng Versioun, op där keen Duerchlaf ass, KANN ewechgeholl ginn.

En Host MUSS refuséieren, op engem gespäicherten Zoustand oder engem Späicher ze starten, deen en Duerchlaf, deen nach net op en Enn komm ass, op enger Versioun hält, déi en net registréiert huet, an dobäi den Duerchlaf, de Workflow an d'Versioun nennen an näischt änneren (19.10, 29.2). Op engem gemeinsame Späicher MUSS en eng Operatioun, déi esou en Duerchlaf luede géif, refuséieren, ouni eppes ze behalen.

E Parcours nennt Workflows no hirer `id` (19.1). Versiounen änneren dat net: D'Duerchleef vun engem Parcours kënnen op verschiddene Versioune vum selwechte Workflow sinn.

### 25.2 Duerchleef a Rou

En Token ass **a Rou**, wann en op eppes ausserhalb vum Motor waart:

| Den Token | waart op | `wait` |
|---|---|---|
| ass `waiting` op e Geschäftsevenement (18.3) | d'Evenement oder seng Frist | `event` |
| ass `waiting` op den Input vun engem Agent (28.6) | den Input | `agent` |
| ass soss `waiting`: d'Aufgab vun enger Persoun (5.6), oder e Resultat, dat un eng Persoun eskaléiert gouf (11.5) | eng Persoun | `human` |
| ass `active` un engem Timer-Evenement, deem seng Fällegkeetszäit festgeluecht ass (13.5) | d'Zäit | `timer` |
| ass `joining` (13.2) | déi aner Zweige vum Join | `join` |

All aneren `active` Token ass **an der Mëtt vun der Aarbecht**: eng Aktivitéit, déi amgaang ass, oder e Knuet, deen de Motor amgaang ass ze veraarbechten. En Token, deen `completed`, `joined`, `failed` oder `cancelled` ass, ass op en Enn komm. En Duerchlaf ass a Rou, wann en net op en Enn komm ass (5.7) an all seng Tokens a Rou oder op en Enn komm sinn. Nëmmen en Duerchlaf a Rou ka migréiert ginn: Aarbecht, déi amgaang ass, gëtt ni geréckelt.

### 25.3 Migratioun

Eng **Migratioun** réckelt een Duerchlaf a Rou vun der Versioun, op där en ass, op eng aner Versioun vum selwechte Workflow, sou wéi e **Plang** et seet:

| Feld | Bedeitung |
|---|---|
| `to_version` | D'Versioun, op déi geréckelt gëtt. Standard: déi neist registréiert |
| `from_version` | Optional. D'Versioun, op där den Duerchlaf muss sinn |
| `workflow_id` | Optional. De Workflow, vun deem den Duerchlaf en Duerchlaf muss sinn |
| `nodes` | Al Knuet-ID → nei Knuet-ID. E Knuet, deen de Plang net opzielt, behält seng ID: d'**Identitéitszouuerdnung** |
| `restart` | Al Knuet-IDen. En Token, deen un engem vun hinnen a Rou ass, gëtt dat op, op wat e waart, a fänkt um Knuet, deem en zougeuerdent ass, nei un |
| `data` | Ännerungen un den Date vun all Token, deen net op en Enn komm ass, an der Reiefolleg ugewannt |

Eng Ännerung un den Daten (eng **Zouweisung**) ass eng vun dësen:

| Form | Wierkung |
|---|---|
| `{"set": <path>, "value": <JSON>}` | Setzt d'Eegenschaft um Pad (6.1) op de Wäert |
| `{"set": <path>, "from": <path>}` | Kopéiert de Wäert um zweete Pad. Wann dee Pad feelt (6.2), ännert d'Zouweisung näischt |
| `{"set": <path>, "expression": <condition>}` | Setzt d'Eegenschaft op d'Resultat, `true` oder `false`, vum Konditiounsausdrock (Abschnitt 6) |
| `{"remove": <path>}` | Läscht d'Eegenschaft, wa se do ass |

All Zouweisung KANN `when` hunn, e Konditiounsausdrock: D'Zouweisung gëllt fir en Token nëmmen, wa seng Daten en erfëllen. All Zouweisung gesäit d'Daten esou, wéi déi Zouweisunge virun hir se hannerlooss hunn. E Pad setzen erstellt d'Objeten, duerch déi e geet.

**Kontrollen.** Ier sech iergendeppes ännert, MUSS e Motor de ganze Plang géint den Duerchlaf préiwen an e refuséieren, wann iergendeng Kontroll feelschléit, an dobäi all Grond nennen, jidderee mat engem Code, a mam Token a Knuet, wou e sech op ee bezitt:

| Code | Grond |
|---|---|
| `not_found` | Den Host huet keen esou en Duerchlaf |
| `unknown_version` | `to_version` nennt eng Versioun, déi den Host net registréiert huet |
| `different_workflow` | De Plang, oder d'Versioun, op déi geréckelt gëtt, gehéiert zu engem anere Workflow. Eng Migratioun ännert ni de Workflow vun engem Duerchlaf |
| `wrong_version` | Den Duerchlaf ass net op `from_version` |
| `same_version` | Den Duerchlaf ass schonn op `to_version` |
| `run_ended` | Den Duerchlaf ass op en Enn komm |
| `run_in_activity` | En Token ass an der Mëtt vun der Aarbecht (25.2) |
| `child_run_in_flight` | En Token waart op en Ënnerduerchlaf (24.4). Den Zoustand vum Ënnerduerchlaf nennt Kniet vun der Versioun vum Duerchlaf; den Duerchlaf ka geréckelt ginn, soubal seng Ënnerduerchleef op en Enn komm sinn |
| `unknown_source` | `nodes` oder `restart` nennt e Knuet, deen d'Versioun vum Duerchlaf net huet |
| `unknown_target` | `nodes` ordent e Knuet engem zou, deen déi nei Versioun net huet |
| `unmapped_token` | En Token a Rou ass un engem Knuet, deen déi nei Versioun net huet, an de Plang ordent en net zou |
| `wait_incompatible` | En Token, deem säi Waarde behale gëtt, géif un engem Knuet waarden, wou d'Waarden näischt bedeit (kuckt ënnen) |
| `invalid_assignment` | Eng Zouweisung huet keng vun de Forme vun uewen, setzt oder läscht eng Eegenschaft, déi dem Motor reservéiert ass (e Segment vun hirem Pad fänkt mat `_` un, 5.2), oder huet en Ausdrock oder e `when`, dee kee Konditiounsausdrock ass |

E Waarde gëtt um Knuet, deem en Token zougeuerdent gëtt, nëmmen do **behalen**, wou et seng Bedeitung behält:

| `wait` | Den neie Knuet muss dat hei sinn |
|---|---|
| `human` | Eng Aktivitéit, déi vum selwechten Akteurstyp ausgefouert gëtt wéi den ale Knuet |
| `agent` | Eng Aktivitéit, déi vum selwechten Akteurstyp ausgefouert gëtt, vun engem Agent iwwer A2A (28.1) |
| `event` | En Evenement vum selwechten Typ (`message` oder `signal`), dat waart, amplaz ze publizéieren, op en Evenement mam selwechten Numm, mam selwechte Korrelatiounsschlëssel |
| `timer` | En Timer-Evenement |
| `join` | E synchroniséierende Join (13.2) mat enger erakommender Kant, déi d'ID vun der Kant huet, iwwer déi den Token ukomm ass |

E Plang, deen e Waarden net behale kann, seet, wat et ersetzt, andeems en den ale Knuet an `restart` opzielt: D'Waarde gëtt zréckgezunn a keng Kontroll vun dëser Tabell gëllt.

**Uwenden.** Wann all Kontroll bestanen ass, mécht de Motor an enger eenzeger Ännerung vum Zoustand vum Duerchlaf dat hei:

1. E réckelt all Token a Rou op säin neie Knuet. En Token, deem säi Waarden **behale** gëtt, waart do weider op datselwecht: déi selwecht Aufgab vun enger Persoun, datselwecht Evenement mam Korrelatiounswäert an der Frist, déi festgeluecht gouf, wéi d'Waarden ugefaangen huet, déi selwecht Fällegkeetszäit. Wann eng Frist ofleeft, ass dat, wat duerno kënnt, dat vum neie Knuet (seng `timeout_edge_id`, 18.3). En Token, deen **nei gestart** gëtt, verléiert dat, op wat e gewaart huet, a gëtt `active` un sengem neie Knuet, deen en dann vun Ufank un ausféiert. Tokens, déi op en Enn komm sinn, bleiwen, wéi se sinn.
2. E wennt d'Zouweisungen op d'Date vun all Token un, deen net op en Enn komm ass.
3. E zeechent den Zoustand vum Duerchlaf op der neier Versioun op. Aarbecht, déi virun der Migratioun ofgeschloss gouf, gëtt, wann den Duerchlaf spéider feelschléit (13.6), vum Handler vum Knuet kompenséiert, deem de Plang se zouuerdent; Aarbecht un engem Knuet, deen déi nei Versioun net huet, gëtt net kompenséiert.
4. E zeechent `run.migrated` am Journal vum Duerchlaf op, dee bei der nächster `seq` weidergeet. Kee `run.resumed` gëtt opgezeechent: Den Duerchlaf gouf net ënnerbrach.
5. E féiert den Duerchlaf op der neier Versioun weider. En nei gestarten Token gëtt direkt veraarbecht, an der selwechter Operatioun; behale Waardeperioden enden esou, wéi se et gemaach hätten.

Op engem Späicher, deen Operatiounen hält (29.1), ass eng Migratioun eng Operatioun op der Partitioun vum Duerchlaf: Si gëtt ganz behalen oder guer net.

`run.migrated` betrëfft den Duerchlaf, net een eenzelen Token oder Knuet. Seng `data`:

| Eegenschaft | Inhalt |
|---|---|
| `from_version`, `to_version` | D'Versiounen |
| `nodes`, `restart` | Déi vum Plang, wéi uginn |
| `tokens` | Fir all Token a Rou: `token_id`, `status` virdrun, `from_node_id`, `from_node_name`, `to_node_id`, `to_node_name`, `wait`, an `outcome`, `kept` oder `restarted` |
| `data_changes` | Fir all Ännerung, déi gemaach gouf: `token_id`, `path`, `change` (`set` oder `removed`), an `value` an `previous`, wou et der gëtt. D'Wäerter si Payloads: De Payload-Modus vum Duerchlaf (9.4) gëllt fir si |
| `completed_work` | Wou de Plang de Knuet vun ofgeschlossener Aarbecht soss anzwousch zouuerdent: `from_node_id` an `to_node_id` |
| `principal` | Wou den Deployment eng Sektioun `authorization` huet: wien den Duerchlaf geréckelt huet (30.6), de Principal vum Host, wann et dem Host net gesot gouf |

**Probelaf.** E Motor MUSS e Probelaf ubidden: E mécht all Kontroll a bericht, wat d'Migratioun géif maachen (hir Refusen, oder d'Tokens, d'Ännerungen un den Daten an de Status vum Duerchlaf duerno), an ännert näischt a schreift näischt an de Journal.

**D'Resultat** vun enger Migratioun oder engem Probelaf gëtt `run_id`, `workflow_id`, `from_version`, `to_version`, `applied` (nëmme wouer, wann den Duerchlaf geréckelt gouf), `dry_run`, `refusals` (jidderee mat `code`, `message`, an `token_id`, `node_id`, `node_name`, wou se zoutreffen), `tokens` (wéi an `run.migrated`, an d'Tokens, déi op en Enn komm sinn, mat `outcome: unchanged`), `data_changes`, `completed_work` an `status`, de Status vum Duerchlaf duerno. Tokens, déi eng Migratioun léisst, wou se sinn, déi, déi op en Enn komm sinn, an, bei engem Refus, all Token hunn `outcome: unchanged`.

### 25.4 Kompatibilitéit

Ier en Duerchleef réckelt, wëll en Operateur wëssen, wéi eng geréckelt kënne ginn. De Verglach vun zwou Versioune gëtt fir all **Positioun** vun der aler Versioun, also e Knuet, un deem en Duerchlaf a Rou ka sinn, mat deem, op wat en do waart (25.2: eng Aktivitéit, déi vun enger Persoun oder mat `on_violation: escalate_human` ausgefouert gëtt, waart op eng Persoun, eng, déi iwwer A2A ausgefouert gëtt, op en Agent; e waardent Message- oder Signal-Evenement op en Evenement; en Timer-Evenement op d'Zäit; e Join op seng Zweigen), eng Klass:

| Klass | Bedeitung |
|---|---|
| `compatible` | En Duerchlaf, deen hei a Rou ass, gëtt esou geréckelt, wéi de Plang et seet (ouni Plang d'Identitéitszouuerdnung): Säi Waarde gëtt um Knuet behalen, deem de Plang oder d'Identitéit en zouuerdent, oder de Plang start en do nei. `to_node_id` an `outcome` soen, wou a wéi |
| `needs_mapping` | Esou wéi d'Saache stinn, kann en net geréckelt ginn, mä déi nei Versioun huet Kniet, wou d'Waarde seng Bedeitung behält: `candidates` nennt se. E Plang, deen en engem dovun zouuerdent, mécht e kompatibel |
| `impossible` | Kee Knuet vun der neier Versioun behält d'Waarden. En Duerchlaf hei gëtt nëmmen ënner engem Plang geréckelt, deen en nei start |

E Verglach gëtt och `reason` fir all Positioun, déi net kompatibel ass, `automatic` (all Positioun ass kompatibel), an d'Kniet, déi déi nei Versioun ewechgeholl (`removed`) an dobäigesat (`added`) huet. En Duerchlaf ass ënner engem Plang **migréierbar**, wann de Plang ouni Refus op en ugewannt géif ginn. Well en Duerchlaf nëmmen e puer Positiounen besetzt, kann en Duerchlaf duerch d'Identitéitszouuerdnung migréierbar sinn, während aner Positioune vu senger Versioun net kompatibel sinn: Eng Kontroll zielt fir all Duerchlaf, deen net op en Enn komm ass an op enger anerer Versioun ass wéi där, op déi geréckelt gëtt, op, ob e migréierbar ass an, wann net, d'Refusen.

### 25.5 Wat aner Deeler vun engem migréierten Duerchlaf gesinn

E migréierten Duerchlaf ass ëmmer nach een Duerchlaf: eng `run_id`, ee Journal, vun 1 un ouni Lück nummeréiert, eng `workflow_id`. Säi Journal liest sech an zwee Deeler, virun an no `run.migrated`; d'Evenementer duerno betreffe Kniet vun der neier Versioun.

| Deel | Wat e gesäit |
|---|---|
| Parcoure (19) | Den Duerchlaf bleift den Duerchlaf vum Parcours. Um Parcours gëtt näischt opgezeechent. Kontaktpunkten (19.8) no der Migratioun ginn duerch d'Aktivitéiten an d'Tools vun der neier Versioun realiséiert |
| Nospillen (20) | E migréierten Duerchlaf gëtt géint ee Kandidat nogespillt, normalerweis d'Versioun, op där en op en Enn komm ass. Seng opgezeechent Resultater gi pro Knuet esou zougeuerdent, wéi d'Migratiounen se zougeuerdent hunn: En Evenement, dat virun enger Migratioun un engem Knuet opgezeechent gouf, gëllt als opgezeechent um Knuet, deem d'`nodes` vun dëser Migratioun en zouuerdent, duerch all spéider Migratioun der Rei no. D'Migratioun selwer gëtt net nogespillt. Géint d'Versioun, op där en ugefaangen huet, gläicht en Nospillen nëmmen dat of, wat virun der Migratioun geschitt ass |
| Kennzuelen (21) | Den Duerchlaf zielt eemol, ënner senger `workflow_id`: Kennzuele ginn net no Versioun opgedeelt. Seng Duerchlafzäit geet vu `run.started` bis zu sengem Enn, iwwer d'Migratioun ewech. D'Kennzuele vun Aktivitéite bleiwe beim Knuet, un deem all Versuch opgezeechent gouf |
| Nowäiser (32) | D'`workflow_version` vun der Aussoe `run` ass d'Versioun, déi `run.started` opzeechent, déi, op där den Duerchlaf ugefaangen huet. Nieft den Aarte vun 32.3 huet den Deel `operation` eng Aussoe vun der Aart `migration` fir all behale `run.migrated`, mat de Fakten `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted` an `data_changes` (d'Zuel vun den Ännerungen), déi nëmmen dëst Evenement zitéiert. D'`summary` vum Deel zielt `migrations`, an d'Versioune vun all Workflow an `scope` schléissen déi an, op déi Duerchleef geréckelt goufen |
| Telemetrie (26) | `run.migrated` ass e Span-Evenement vum Run-Span (26.4), mat sengen Daten als Attributer `awa.data.*`. D'`awa.workflow.version` vum Run-Span bleift d'Versioun, op där den Duerchlaf ugefaangen huet. Fir all Token, deen nei gestart gëtt, endegt all nach oppene Span vun deem Token um Zäitpunkt vu `run.migrated`, de leschte geéffnete fir d'éischt, mam Status unset; e Waarde-Span dorënner dréit `awa.wait.outcome` = `withdrawn`. D'Spans vu behalene Waardeperiode bleiwen op an enden esou, wéi se et gemaach hätten |

### 25.6 Interfacë vun de Referenzimplementatiounen

Allebéid SDKe ginn engem Host (`AwaRuntime`) `register_workflow` fir all Versioun, `workflow_versions`, `get_workflow(id, version)`, `start(..., version)`, d'Optioun `pinned_versions` (Workflow-ID → Versioun), `migrate(run_id, plan, dry_run)` an `check_migration(workflow_id, from_version, to_version, plan)`; an, ouni Host, `plan_migration(old, new, state, plan)`, `compare_versions(old, new, plan)` an `as_migrated(journal)`.

De Kommando `awa migrate` schafft op engem Runtime-Verzeechnes (`--dir`, Standard `.awa`) oder engem gemeinsame Späicher (`--store <url>` oder `AWA_RUNTIME_STORE`), esou wéi `awa journey`. E Plang ass e JSON-Fichier, dee mat `--plan` uginn gëtt; `--to` nennt d'Versioun, op déi geréckelt gëtt.

| Kommando | Mécht |
|---|---|
| `awa migrate check <workflow_id> [--from <version>]` | Vergläicht all Versioun mat lafenden Duerchleef mat der Versioun, op déi geréckelt gëtt, Positioun fir Positioun, an zielt d'Duerchleef op, mat der Angab, ob jidderee geréckelt ka ginn |
| `awa migrate plan <run_id>` | E Probelaf. Gëtt mam Status 2 zou, wann d'Migratioun refuséiert géif ginn |
| `awa migrate apply <run_id...>` | Réckelt d'Duerchleef. Gëtt mam Status 2 zou, wann ee refuséiert gëtt |

`awa serve` bitt `GET /api/v1/journeys/workflows/{workflow_id}/versions`, `POST /api/v1/journeys/migrations/check` an `POST /api/v1/journeys/runs/{run_id}/migrate[?dry_run=true]` un, déi am Guide fir déi operationell API beschriwwe sinn.

### 25.7 Ausserhalb vum Ëmfang

- Aarbecht réckelen, déi amgaang ass: En Duerchlaf an der Mëtt vun enger Aktivitéit gëtt refuséiert, an den Operateur waart, bis e zur Rou kënnt.
- En Duerchlaf op en anere Workflow réckelen, oder en Duerchlaf, deen op en Enn komm ass.
- Migréiere beim Registréieren: En Host migréiert ni en Duerchlaf vu sech aus.
- Versioune vu Parcoure: Eng Parcoursinstanz follegt der registréierter Parcoursdefinitioun, wéi virdrun.
- Nei Wäerter berechnen: D'Ännerungen un den Date kopéieren, setzen an teste Wäerter; d'Ausdrockssprooch huet keng Arithmetik.
- D'Wäerter vu Kontexter (Abschnitt 22) bleiwen, wéi se sinn.
- D'Aufgab vun enger Persoun aus engem Aufgabesystem ausserhalb vum Host zréckzéien, wann hiren Token nei gestart gëtt: En Host, deen esou Aufgaben hält, SOLL se zréckzéien.

### 25.8 Konformitéit

D'Stuf `versioning` huet hir eegen Testfäll, an `spec/conformance/versioning/` (Annex A): Versiounen, déi bei engem Host registréiert sinn, Duerchleef, déi duerch gescripte Schrëtt zur Rou bruecht ginn, Pläng, déi mat hire Grënn refuséiert oder ugewannt ginn, verglache Versiounen, an Duerchleef, déi op der neier Versioun bis zu hirem Enn weidergefouert ginn. Duerchleef op engem gemeinsame Späicher, d'Fichiere vum Runtime-Verzeechnes, Nospillen, Kennzuelen, Nowäiser an Telemetrie vu migréierten Duerchleef, d'Kommandozeil an d'HTTP-Route sinn duerch `sdk/typescript/tests/migration.test.ts` an `sdk/python/tests/test_migration.py` festgeluecht.

## 26. Telemetrie

De Journal (Abschnitt 9) an d'Opzeechnung vum Parcours (19.4) sinn dat, wat AWA iwwer dat, wat geschitt ass, festhält. Betribsequippe kucken op OpenTelemetry. Dësen Abschnitt leet fest, wéi dat eent dat anert gëtt, sou datt en Duerchlaf an engem Tracing-System gläich ausgesäit, egal wéi eng Implementatioun e gelaf huet, an och gläich, egal ob seng Spans geschéckt goufen, während e gelaf ass, oder duerno aus sengem Journal exportéiert goufen.

Telemetrie ass eng **Projektioun vun der Opzeechnung**. Eng Implementatioun op der Stuf `telemetry` MUSS all Span, all Span-Evenement, all Attribut an all Link aus Journal-Evenementer a Parcoursevenementer ofleeden, a DÄERF NET eppes op e Span setzen, wat d'Opzeechnung net enthält. Wat de Journal wéinst sengem Payload-Modus (9.4) ewechléisst, léisst d'Telemetrie och ewech. Prompten a Modell-Message ginn net am Journal opgezeechent, dofir gi se ni exportéiert.

AWA follegt dem OpenTelemetry-Protokoll (OTLP), sou wéi et vun `opentelemetry-proto` 1.9.0 definéiert ass, an de semantesche Konventioune fir generativ KI, sou wéi se an der Versioun 1.45.0 vum Package `@opentelemetry/semantic-conventions` publizéiert sinn (säin Entrée-Punkt `incubating`). Dës Konventioune sinn nach an der Entwécklung, an dee Package weist elo drop hin, datt se an hirem eegene Repository weidergefouert ginn; AWA benotzt d'Nimm hei ënnen esou, wéi se an 1.45.0 sinn, a wäert se nëmme mat enger Revisioun vun dësem Abschnitt änneren. Wat keng Konventioun huet, ass am Nummraum `awa.`.

### 26.1 Identifikateuren

All Implementatioun produzéiert fir déi selwecht Opzeechnung déi selwecht Identifikateuren. Mat *H(s)* als SHA-256 vun der UTF-8-Zeechekette *s*, a klenge Buschtawen hexadezimal geschriwwen:

| Identifikateur | Wäert |
|---|---|
| Trace vun engem Duerchlaf | Déi éischt 16 Bytes vun *H*(`awa:run:<run_id>`) |
| Span an der Trace vun engem Duerchlaf | Déi éischt 8 Bytes vun *H*(`awa:run:<run_id>:<seq>`), wou `seq` déi vum **Schlësselevenement** vum Span ass (26.2) |
| Trace vun enger Parcoursinstanz | Déi éischt 16 Bytes vun *H*(`awa:journey:<journey_instance_id>`) |
| Span an der Trace vun engem Parcours | Déi éischt 8 Bytes vun *H*(`awa:journey:<journey_instance_id>:<seq>`), mat der `seq` vum Schlëssel-Parcoursevenement |

Wann all d'Bytes null sinn, gëtt dee leschte op 1 gesat. D'Schlësselevenement vum Run-Span ass `run.started`, deem seng `seq` 1 ass, sou datt jiddereen, deen eng Duerchlaf-ID kennt, seng Trace a säi Root-Span fanne kann. Well d'Identifikateuren aus der Opzeechnung kommen, huet e Span, deen nach eng Kéier geschéckt gëtt, déi selwecht Identifikateuren, an en Empfänger kann en erkennen.

### 26.2 Spans vun engem Duerchlaf

En Duerchlaf ass eng Trace. Seng Spans, mat dem Evenement, dat all eenzelen opmécht (säi Schlësselevenement, ausser d'Tabell seet eppes anescht), an dem Evenement, dat en ofschléisst:

| Span | Opgemaach vun | Ofgeschloss vun | Elteren-Span | Numm | Aart |
|---|---|---|---|---|---|
| Duerchlaf | `run.started` | `run.completed`, `run.failed` oder `run.cancelled` | keen | `invoke_workflow <workflow_name>` | intern |
| Versuch | `activity.started` | `activity.completed` oder `activity.failed` vum selwechten Token, Knuet a Versuch; en Evenement ouni `attempt` schléisst de leschten oppene Versuch vun deem Token an deem Knuet of | Duerchlaf | `invoke_agent <node_name>` fir en `ai_agent`, soss `activity <node_name>` | intern |
| Tool-Opruff | `tool.invoked` | `tool.completed` oder `tool.failed` mat der selwechter `call_id` | Deen oppene Versuch vum selwechten Token, Knuet a Versuch, soss den Duerchlaf | `execute_tool <tool>` | intern |
| Modell-Opruff | Fänkt un, wa säin Elteren-Span ufänkt; säi Schlësselevenement ass `meta.recorded` mam Sujet `model_selection` | Um Zäitpunkt vu sengem Schlësselevenement, geschéckt, wa säin Elteren-Span ophält | Deen oppene Versuch vum selwechten Token, Knuet a Versuch, oder déi oppen Decisioun vum selwechten Token a Knuet | `chat <model.id>` | Client |
| Decisioun | De leschte `token.created`, `token.moved` oder `token.joined` vum Token un engem Decisiounsknuet vum Workflow | `decision.evaluated` vum selwechten Token a Knuet | Duerchlaf | `decision <node_name>` | intern |
| Waarden | `token.waiting`, `event.waiting` oder `timer.started` | `token.resumed`; `event.received` oder `event.timed_out`; `timer.fired`: vum selwechten Token | Deen oppene Versuch vum selwechten Token a Knuet, soss den Duerchlaf | `wait <node_name>` | intern |

E Span fänkt um Zäitpunkt vum Evenement un, dat en opmécht, an hält um Zäitpunkt vum Evenement op, dat en ofschléisst. Zäite ginn an Nanosekonnen zënter der Unix-Epoch ëmgerechent; alles, wat méi fein ass wéi eng Millisekonn, gëtt verworf. Wou en Numm `node_name` brauch an d'Evenement keen huet, gëtt `node_id` benotzt. Fir ze entscheeden, wéi eng Kniet Decisiounskniet sinn, brauch een de Workflow, deen dofir engem Export matginn gëtt.

En `tool.failed` ouni `tool.invoked` dervir (en Opruff, dee refuséiert gouf, ier e gelaf ass, 17.3) ass en Tool-Opruff-Span ouni Dauer, deem säi Schlësselevenement den `tool.failed` ass. E `meta.recorded` mam Sujet `model_selection`, wann dofir kee Versuch a keng Decisioun op ass, an en ofschléissend Evenement ouni oppene Span, deen et ofschléisse kéint, sinn amplaz Span-Evenementer.

En Ënnerduerchlaf (Abschnitt 24) ass eng eegen Trace. Säi Run-Span dréit `awa.run.parent_run_id` an `awa.run.depth` aus sengem `run.started`, a verlinkt op de Span vum Versuch vum Elterenduerchlaf, deen e gestart huet: an der Trace vum Elterenduerchlaf de Span, deem säi Schlësselevenement d'`seq` huet, déi `parent.seq` ugëtt (24.2).

Wann `token.failed` oder `token.cancelled` opgezeechent gëtt, ass et als éischt e Span-Evenement (26.4); duerno endegt all Span vun deem Token, deen nach op ass, um Zäitpunkt dovun, de leschte geéffnete fir d'éischt: mam Status error an der `error.message` vum Evenement bei `token.failed`, mam Status unset bei `token.cancelled`. Wann den Duerchlaf op en Enn kënnt, endegt all Span, deen nach op ass, ausser dem Run-Span, zu deem Zäitpunkt, mam Status unset, ier de Run-Span endegt.

### 26.3 Attributer a Status

All Span vun engem Duerchlaf dréit `awa.run.id`. Spans, déi e Knuet betreffen, droen och `awa.node.id`, `awa.node.name` an `awa.token.id`, an `awa.attempt`, wou d'Schlësselevenement e Versuch huet. Déi aner sinn:

| Span | Attributer |
|---|---|
| Duerchlaf | `gen_ai.operation.name` = `invoke_workflow`, `gen_ai.workflow.name`, `awa.workflow.id`, `awa.workflow.version`, `awa.run.simulated` aus `simulate`; aus dem ofschléissenden Evenement `awa.run.status` (`completed`, `failed`, `cancelled`), `awa.run.steps`, `awa.run.input_tokens`, `awa.run.output_tokens`, `awa.run.cost`, `awa.run.currency`, `awa.run.cancel_reason` |
| Versuch | `awa.actor.type`, `awa.role.id`; fir en `ai_agent` och `gen_ai.operation.name` = `invoke_agent`, `gen_ai.agent.name` (den Numm vum Knuet) an `gen_ai.agent.id` (d'ID vum Knuet); bei engem Feeler `error.type` an `awa.error.retryable` |
| Tool-Opruff | `gen_ai.operation.name` = `execute_tool`, `gen_ai.tool.name`, `gen_ai.tool.call.id`, `awa.tool.link`, `awa.tool.binding` (de `kind` vun der Bindung), `awa.tool.invoked`; aus dem ofschléissenden Evenement `awa.tool.status`, an `error.type` bei engem Feeler |
| Modell-Opruff | `gen_ai.operation.name` = `chat`, `gen_ai.provider.name`, `gen_ai.request.model` an `gen_ai.response.model` (allebéid `model.id`: De Journal zeechent de Modell op, deen zerwéiert huet), `gen_ai.request.temperature`, `gen_ai.usage.input_tokens` an `gen_ai.usage.output_tokens` (26.5), `awa.model.provider`, `awa.model.requested`, `awa.model.tier`, `awa.model.source` |
| Decisioun | `awa.decision.method`, `awa.decision.strategy`, `awa.decision.hit_policy`, `awa.decision.edge_id`, `awa.decision.used_default`, `awa.decision.matched_rules` (d'Indexe vun de Reegelen, en Array vu ganzen Zuelen), `awa.decision.outputs`, a fir eng Decisioun vun engem Modell `awa.decision.option` an `awa.decision.confidence` |
| Waarden | `awa.wait.kind` (`human`, `event`, `timer`), `awa.wait.outcome` (`resumed`, `received`, `timed_out`, `fired`); fir eng Persoun `awa.wait.reason`, `awa.human_task.id`, `awa.wait.waited_ms`; fir e Geschäftsevenement `awa.business_event.name`, `awa.business_event.correlation_key`, `awa.business_event.due_at`, a beim Empfang `awa.business_event.id` an `awa.business_event.source`; fir en Timer `awa.timer.duration`, `awa.timer.due_at` |

En Attribut, deem säi Wäert d'Opzeechnung net enthält, feelt. `gen_ai.provider.name` ass d'Provider-ID vun 12.4, ausser datt `google` zu `gcp.gemini` gëtt, dem Wäert, deen d'Konventioune fir d'Gemini-API uginn. `error.type` ass de `code` vum Feeler, oder `_OTHER`, wann e keen huet. `awa.decision.outputs` enthält d'Outputen als kanonesche JSON (9.4), wat och fir all anere Wäert gëllt, dee weder eng Zeechekette, nach eng Zuel, nach e Boolean ass. Eng Zuel ouni Nokommastellen ass en Integer-Attribut; all aner Zuel ass en Double.

| Span | Status ok | Status error, mat dëser Beschreiwung | Soss |
|---|---|---|---|
| Duerchlaf | `run.completed` | `run.failed`: de `message` vu sengem éischte Feeler | unset |
| Versuch | `activity.completed` | `activity.failed`: `error.message` | unset |
| Tool-Opruff | `tool.completed` | `tool.failed`: `error.message` | unset |
| Modell-Opruff | ëmmer: De Modell huet zerwéiert | | |
| Decisioun | eng aner Method wéi `none` | Method `none`: `conflict`, oder `no decision` | |
| Waarden | `token.resumed`, `event.received`, `timer.fired` | | unset (`event.timed_out`) |

De Status ok bedeit, datt d'Opzeechnung seet, datt d'Aarbecht gelongen ass; et ass net just d'Feele vun engem Feeler.

### 26.4 Span-Evenementer

All Journal-Evenement, dat e Span weder opmécht nach ofschléisst, ass e Span-Evenement, dat no sengem `type` benannt ass, op sengem Zäitpunkt. Dat selwecht gëllt fir `token.created`, `token.moved` an `token.joined`, och wa se eng Decisioun opmaachen. Säi Span ass dee leschte geéffente Span, deen nach op ass, ausser engem Tool-Opruff, deem säin Token a Knuet déi vum Evenement sinn an deem säi Versuch, wou allebéid een hunn, dee vum Evenement ass; soss de Run-Span. Evenementer, déi opgezeechent ginn, wou kee Run-Span op ass, ginn net exportéiert.

E Span-Evenement dréit `awa.journal.seq`, `awa.journal.level`, an `awa.token.id`, `awa.node.id`, `awa.node.name` an `awa.attempt`, wou d'Evenement se huet. All Eegenschaft vun der `data` vum Evenement gëtt no de Reegele vun 26.3 zu `awa.data.<property>`, ausser engem Null-Wäert an, ausser den Deployment entscheet sech dofir, de Payload-Eegenschafte vun 26.6.

Eng Implementatioun DÄERF NET selwer Span-Evenementer fale loossen. En Empfänger kann d'Zuel vun Evenementer pro Span limitéieren; de Journal behält se all.

### 26.5 Modell-Opriff an Tokens

De Journal zeechent e Modell-Opruff op, wann den Opruff eriwwer ass: `meta.recorded` mam Sujet `model_selection` nennt de Modell, deen zerwéiert huet, an den Token-Verbrauch kënnt mam Resultat. E Modell-Opruff-Span fänkt dofir un, wa säi Versuch oder seng Decisioun ufänkt, an hält op, wann de Modell opgezeechent gëtt, a säi Verbrauch ass den `usage` vum `activity.completed`, deen de Versuch ofschléisst, oder de `model.usage` vum `decision.evaluated`, deen dem leschte Modell-Opruff vun deem Elteren-Span zougeuerdent gëtt. E Versuch, dee refuséiert gëtt, huet kee Verbrauch opgezeechent, a säi Modell-Opruff-Span huet och keen. D'Totaler vum Duerchlaf sinn `awa.run.input_tokens` an `awa.run.output_tokens`, net d'Verbrauchsattributer vun de Konventiounen, sou datt e System, deen de Verbrauch iwwer Spans summéiert, all Token eemol zielt.

### 26.6 Payloads

Inputen, Outputen, Decisiouns-Inputen, Tool-Argumenter a -Resultater, Date vu Geschäftsevenementer an de Sujet vun engem Parcours kënne sensibel sinn. Si kommen nëmmen op Spans, wann den Deployment sech dofir entscheet, an dann nëmmen esou, wéi de Journal se enthält: de Wäert, wann de Payload-Modus `full` ass, den Hash, wann en `hash` ass, näischt, wann en `none` ass (9.4). Eng Implementatioun DÄERF NET se exportéieren, ouni datt den Deployment sech dofir entscheet huet.

| Attribut | Quell |
|---|---|
| `awa.run.input` | `input` vu `run.started` |
| `awa.input`, `awa.output` | `input` vun `activity.started`; `output` vun `activity.completed` |
| `awa.decision.inputs` | `inputs` vun `decision.evaluated` |
| `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | `arguments` vun `tool.invoked`; `result` vun `tool.completed` |
| `awa.business_event.data`, `awa.business_event.correlation_value` | `data` vun `event.received`; `correlation_value` vun `event.waiting` |
| `awa.journey.subject_key` | `subject_key` vu `journey.started` |

Als Attributer vu Span-Evenementer sinn d'Payload-Eegenschaften `input`, `inputs`, `output`, `arguments`, `result`, `rejected_output`, `data`, `correlation_value` an `subject_key`. All Wäert ass kanonesche JSON.

### 26.7 Parcoure

Eng Parcoursinstanz ass eng Trace:

| Span | Opgemaach vun | Ofgeschloss vun | Elteren-Span | Numm |
|---|---|---|---|---|
| Parcours | `journey.started` | `journey.completed` oder `journey.abandoned` | keen | `journey <journey_name>` |
| Etapp | `journey.stage_entered` | `journey.stage_completed` vun där Etapp; oder dem nächste `journey.stage_entered`, oder dem Enn vum Parcours, unset | Parcours | `stage <stage_name>` |
| Duerchlaf | `journey.run_started` | `journey.run_ended` mat der selwechter `run_id` | Déi oppen Etapp mat der `stage_id` vum Evenement, soss de Parcours | `run <workflow_name>` |

All Run-Span **verlinkt** op déi eege Trace vum Duerchlaf: op d'Trace- a Span-Identifikateure vum Run-Span vun deem Duerchlaf (26.1). Esou kënnt en Tracing-System vum Parcours vun engem Client bei all Schrëtt vun all Duerchlaf, deen dofir gemaach gouf, sou wéi `run_id` et an der Opzeechnung mécht (19.4). All Span dréit `awa.journey.instance_id`. De Parcours-Span dréit `awa.journey.id`, `awa.journey.name`, `awa.journey.subject`, an u sengem Enn `awa.journey.status` an `awa.journey.reason`; hien ass ok, wann de Parcours ofgeschloss ass, an unset, wann en ofgebrach gouf. En Etappe-Span dréit `awa.journey.stage.id`, `awa.journey.stage.name` an `awa.journey.stage.outcome` (`completed` oder `left`), an ass ok, wann d'Etapp ofgeschloss ass. E Run-Span dréit `awa.run.id`, `awa.workflow.id`, `awa.workflow.name`, `awa.journey.stage.id`, `awa.business_event.id` fir d'Evenement, dat en ausgeléist huet, an `awa.run.status`; hien ass ok, wann den Duerchlaf ofgeschloss ass, en error, beschriwwen duerch den `error` vum Duerchlaf, wann en net gelongen ass, a soss unset. All Spans sinn intern.

Aner Parcoursevenementer si Span-Evenementer, mat `awa.journey.seq` amplaz vun `awa.journal.seq`, um oppene Run-Span vun hirer `run_id`, soss um oppenen Etappe-Span vun hirer `stage_id`, soss um Parcours-Span.

Wann Hosten e Späicher deelen (Abschnitt 29), schéckt deen Host, deem seng Operatioun behale gëtt, d'Spans vun de Parcoursevenementer, déi dës Operatioun dobäigesat huet, an nëmmen déi: D'Evenementer, déi en aneren Host virdru dobäigesat huet, muss deen Host schécken. Well d'Identifikateuren aus der Parcoursinstanz ofgeleet ginn, ass e Span dee selwechten, egal wéi en Host e schéckt.

### 26.8 Net ofgeschlossen Opzeechnungen

E Span, deen net op en Enn komm ass, gëtt net geschéckt, soulaang en Duerchlaf oder e Parcours weidergeet: Spans ginn eraus, wa se ophalen, an en Duerchlaf, deen Deeg laang waart, schéckt säi Run-Span, wann en op en Enn kënnt. En Export vun enger Opzeechnung, déi ophält, ier hir Spans ophalen (en Duerchlaf, deen nach waart, e Parcours, deen nach amgaang ass), schléisst all oppene Span um Zäitpunkt vum leschten Evenement vun der Opzeechnung of, mam Status unset an `awa.incomplete` = `true`, de leschte geéffnete fir d'éischt. E spéideren Export vun der kompletter Opzeechnung gëtt déi selwecht Identifikateuren.

### 26.9 Kodéierung an Export

Spans ginn als OTLP iwwer HTTP geschéckt: e `POST` vun engem `ExportTraceServiceRequest` un de `/v1/traces` vum Endpunkt, als Protobuf (`application/x-protobuf`, de Standard) oder JSON (`application/json`). En Endpunkt, deem säi Pad schonn op `/v1/traces` endegt, gëtt esou benotzt, wéi en uginn ass. Am JSON sinn d'Trace- a Span-Identifikateuren hexadezimal, Zäiten (an Nanosekonnen) an aner 64-Bit-Integeren Dezimal-Zeechekette, an d'Codë fir Aart a Status sinn Zuelen, wéi OTLP/JSON et verlaangt. D'Ressource dréit `service.name`, `awa`, ausser den Deployment nennt en aneren, a wat fir Attributer den Deployment och ëmmer dobäisetzt. Den Instrumentéierungs-Scope heescht `awa`, mat der Versioun vun der Spezifikatioun als senger Versioun.

En Host hänkt en Exporter un en Duerchlaf (oder un en Host vu Parcoure), an d'Spans ginn him iwwerginn, soubal d'Opzeechnung geschriwwe gëtt. En opgezeechenten Duerchlaf gëtt mat `awa telemetry export <workflow> <journal.jsonl>` exportéiert, un en `--endpoint` oder an e `--file` mat OTLP-JSON; seng Spans sinn déi, déi e Live-Exporter geschéckt hätt, plus déi, déi 26.8 ofschléisst.

### 26.10 Telemetrie léisst ni en Duerchlaf feelschloen

Eng Implementatioun DÄERF NET zouloossen, datt Telemetrie en Duerchlaf, e Parcours oder en Host verzögert, blockéiert oder feelschloe léisst. Besonnesch:

- D'Iwwerginn vu Spans un en Exporter DÄERF NET drop waarden, datt se geschéckt ginn. Spans ginn an eng Queue gesat an am Hannergrond a Batche geschéckt.
- Eng Ufro, déi mat engem Netzwierkfeeler oder mam HTTP-Status 429, 502, 503 oder 504 feelschléit, KANN mat ëmmer méi grousse Verzögerungen nach eng Kéier probéiert ginn, ënner Respekt vu `Retry-After`, net méi laang wéi den Export-Timeout. Aner Feeler ginn net nach eng Kéier probéiert.
- D'Queue ass begrenzt. Wa se voll ass, oder wann e Batch net geschéckt ka ginn, gi Spans verworf a gezielt; eng Implementatioun SOLL mellen, wéi vill, a SOLL warnen, ouni hire Log z'iwwerschwemmen.
- En Exporter, deen net agericht ka ginn (en net ënnerstëtzte Protokoll, en ongëltegen Endpunkt), gëtt gemellt, an den Duerchlaf geet ouni Telemetrie weider.

Näischt geet definitiv verluer: De Journal bleift d'Opzeechnung, an en Export aus der Opzeechnung schéckt dat, wat e Live-Exporter verworf huet, nach eng Kéier, mat de selwechten Identifikateuren.

### 26.11 Konfiguratioun

En Host, dee Workflows vun der Kommandozeil aus oder als Server leeft, SOLL d'Standard-Ëmfeldvariabele vun OpenTelemetry respektéieren:

| Variabel | Wierkung |
|---|---|
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, `OTEL_EXPORTER_OTLP_ENDPOINT` | Wou Spans higeschéckt ginn: déi éischt esou, wéi se uginn ass, déi zweet mat `/v1/traces` drugehaang. Ouni eng vun deenen zwou gëtt näischt geschéckt |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, `OTEL_EXPORTER_OTLP_HEADERS` | Request-Header, als mat Komma getrennte Pair `key=value` mat Prozent-kodéierte Wäerter |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL`, `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` (Standard) oder `http/json`. `grpc` gëtt net ënnerstëtzt: Den Host seet dat a schéckt näischt |
| `OTEL_EXPORTER_OTLP_TRACES_TIMEOUT`, `OTEL_EXPORTER_OTLP_TIMEOUT` | Export-Timeout a Millisekonnen, Standard 10000 |
| `OTEL_EXPORTER_OTLP_TRACES_COMPRESSION`, `OTEL_EXPORTER_OTLP_COMPRESSION` | `gzip` oder `none` |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` | Wou Kennzuele higeschéckt ginn (26.12), esou wéi uginn; soss `/v1/metrics` ënner dem Endpunkt |
| `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES` | D'Ressource |
| `OTEL_SDK_DISABLED` = `true`, `OTEL_TRACES_EXPORTER` = `none` | Keng Telemetrie |
| `OTEL_BSP_SCHEDULE_DELAY`, `OTEL_BSP_MAX_QUEUE_SIZE`, `OTEL_BSP_MAX_EXPORT_BATCH_SIZE` | Batching |
| `AWA_TELEMETRY_PAYLOADS` = `true` | Den Deployment entscheet sech fir Payloads (26.6) |

Anescht wéi en OpenTelemetry-SDK schéckt en Host näischt un e Standard-Endpunkt: D'Opzeechnung vun engem Duerchlaf verléisst den Host nëmmen, wann ee gesot huet, wou se hi soll.

### 26.12 Kennzuelen

Spans a Kennzuelen (Abschnitt 21) ginn aus der selwechter Opzeechnung berechent an äntweren op verschidde Froen: Eng Trace ass een Duerchlaf oder ee Parcours, Schrëtt fir Schrëtt; eng Kennzuel ass eng Zuel iwwer vill dovun an enger Period. Si stëmme vun hirer Konstruktioun hier iwwereneen: `workflow.tool_calls` iwwer eng Period ass zum Beispill d'Zuel vun den `execute_tool`-Spans an den Traces vun de behalenen Duerchleef.

E Kennzuelebericht KANN och als OpenTelemetry-Metrike geschéckt ginn, als `ExportMetricsServiceRequest` un de `/v1/metrics` vum Endpunkt. Dat ass kohärent, well e Bericht eng Momentopnam ass: All Kennzuel mat engem Wäert gëtt een Datepunkt vun engem **Gauge**, ni vun engem Zähler oder engem Histogramm, well Kennzuelen iwwer eng Period nei berechent an net akkumuléiert ginn. De Gauge heescht `awa.`, gefollegt vun der ID vun der Kennzuel (`awa.workflow.success_rate`); seng Datepunkte droen d'Attributer `journey`, `stage`, `workflow` an `activity`, mam Numm, genee wéi d'Labele vun der OpenMetrics-Bereetstellung (21.6), de Wäert als Double, d'Zäit `as_of` an, wann d'Period e `from` huet, dat als Startzäit. D'Eenheet ass `1` fir Verhältnisser, Scoren an Zuelen, `ms` fir Dauern, `{token}` fir Tokens, an d'Währung an geschweifte Klameren (`{EUR}`) fir Käschten. E Metrik-System, deen d'Punkten an engem Numm an Ënnerstrécher ëmwandelt, weist also d'Serie vun 21.6. `n` gëtt net geschéckt; e Lieser, deen et brauch, liest de Bericht.

### 26.13 Ausserhalb vum Ëmfang

Telemetrie ersetzt de Journal net: Näischt an dësem Abschnitt mécht aus enger Trace eng Opzeechnung, aus där en Duerchlaf recuperéiert, nogespillt oder erkläert ka ginn. Ausserhalb vum Ëmfang sinn OTLP iwwer gRPC, Logs, Sampling (eng Implementatioun schéckt all Span vun all Duerchlaf, dee se exportéiert; en Deployment, dee manner wëll, mécht d'Sampling a sengem Collector), d'Weiderginn vum Kontext an d'Opriff, déi Tools a Modellprovider maachen, a Metriken, déi live aus Spans berechent ginn.

### 26.14 Konformitéit

D'Stuf `telemetry` huet hir eegen Testfäll, an `spec/conformance/telemetry/` (Annex A): eng Opzeechnung an d'Trace, déi dovun ofgeleet muss ginn. Live-Export, Neiversich, Feeler, Erhuelung an d'Ëmfeld sinn duerch déi eege Tester vun all SDK festgeluecht, `sdk/typescript/tests/telemetry.test.ts` an `sdk/python/tests/test_telemetry.py`, déi och préiwen, datt allebéid d'Beispill vun der Schuedesreegelung (`examples/claims-settlement/telemetry/`) identesch exportéieren, a Protobuf mat de Proto-Definitioune vun OpenTelemetry dekodéieren.
## 27. Austausch

Organisatiounen hunn hir Prozesser schonn a BPMN 2.0, hir Reegelen an DMN an en Deel vun hirer Automatiséierung a CNCF Serverless Workflow. Dësen Abschnitt seet, wéi en AWA-Dokument aus dëse Formater gelies an an dës Formater geschriwwe gëtt, wat erhale bleift a wat refuséiert gëtt. `docs/interchange.md` vergläicht d'Formater an d'Agent-Frameworks informativ.

Zwou Reegele gëlle fir all Mapping:

- **Um Wee eraus geet näischt verluer.** Wann e valabelt AWA-Dokument op BPMN exportéiert gëtt (mat DMN dernieft) an d'Resultat erëm importéiert gëtt, MUSS dat en identescht Dokument erginn: dee selwechte JSON-Wäert, egal a wéi enger Reiefolleg d'Eegenschafte vun engem Objet stinn. Wat BPMN an DMN net ausdrécke kënnen, gëtt am Extensiounsnummraum `awa:` gehalen (27.7).
- **Um Wee eran ännert näischt seng Bedeitung.** En Importer MUSS eng Konstruktioun, där hir Bedeitung AWA net ausdrécke kann, refuséieren, amplaz eppes z'importéieren, dat sech anescht verhält. De Refus nennt d'Element no senger Aart a sengem Identifiant a seet firwat. Wat ewechgelooss gëtt, ouni d'Verhalen z'änneren (en Diagramm, eng Annotatioun), gëtt als Warnung gemellt.

En Exporter MUSS en Dokument refuséieren, dat net valabel ass (4.3). En Importer MUSS dat, wat en erstellt, esou kontrolléieren, wéi e Prozessor et mécht (4.3), an en MUSS refuséieren, en Dokument zréckzeginn, dat net valabel ass.

Net am Ëmfang: d'Kollaboratiounssemantik vu BPMN tëscht Pools (Message-Flëss gi gemellt an ewechgelooss, well d'Message-Evenementer hir Geschäftsevenementer schonn nennen), BPMN-Choreographien a -Konversatiounen, DMN-Graphe vun den Decisiounsufuerderungen (Decision Requirement Graphs), Business-Knowledge-Modeller an Decisioune mat literaleschen Ausdréck, FEEL iwwer dat eraus, wat 27.10 opzielt, an den Import vu Serverless Workflow.

### 27.1 Operatiounen

| Operatioun | Kommando | Resultat |
|---|---|---|
| BPMN importéieren | `awa import bpmn <file.bpmn> [--dmn <file.dmn>...]` | Een AWA-Workflow pro Prozess, duerno ee pro agebettenen Ënnerprozess. Ouni `--dmn` gëtt eng DMN-Datei mam selwechten Numm nieft der BPMN-Datei gelies |
| BPMN exportéieren | `awa export bpmn <file.awa.json>...` | Ee BPMN-2.0-Dokument mat engem Prozess pro Workflow an, wann e Workflow Decisiounstabellen huet, een DMN-1.3-Dokument dernieft |
| DMN importéieren | `awa import dmn <file.dmn>` | D'Decisiounstabellen, als Lëscht vun Decisiounskniet `{id, name, description?, decision_table}` |
| DMN exportéieren | `awa export dmn <file.awa.json>...` | D'Decisiounstabellen als DMN-1.3-Dokument |
| Serverless Workflow exportéieren | `awa export serverless-workflow <file.awa.json>` | E Serverless-Workflow-1.0-Dokument an d'Lëscht vun deem, wat sech net ofbilde léisst (27.11) |

En Importer liest BPMN 2.0 an DMN 1.1 bis 1.5. En Exporter schreift BPMN 2.0 an DMN 1.3, a seng Ausgab MUSS vun de Referenz-Lieser (`bpmn-moddle`, `dmn-moddle`) ouni Warnungen erëm gelies ginn. En Export op Serverless Workflow MUSS géint de Schema vu Serverless Workflow 1.0 validéieren.

### 27.2 Identifianten an Nimm

En Exporter schreift de BPMN- oder DMN-Identifiant vun engem AWA-Objet als `_`, gefollegt vu senger UUID, well en XML-Identifiant net mat enger Ziffer ufänke kann. Elementer, déi den Exporter derbäisetzt, kréien Identifianten aus engem Präfix an der UUID vum Knuet, deem se déngen (`Route_`, `Join_`, `Wait_`, `Timeout_`, `Compensation_`, `Association_`, `Definitions_`, `Collaboration_`, `Participant_`, `LaneSet_`, `IO_`, `DataInput_`, `DataOutput_`, `Message_`, `Signal_`, `Error_`, a fir DMN `DecisionTable_`, `Input_`, `Output_`, `Rule_`).

En Importer leet den AWA-Identifiant vun engem Element aus sengem Identifiant of:

- `_<uuid>` gëtt déi UUID.
- All aneren Identifiant `X` gëtt déi nummbaséiert UUID (RFC 4122, Versioun 5) am Nummraum `84c7aa15-559c-5fc6-abf7-39cad8e0d785` (selwer d'UUID vun der Versioun 5 vun `https://awa.io/schema/interchange/1.1` am URL-Nummraum) vum Text `<D>/<X><suffix>`, wou `<D>` den Identifiant vun de BPMN- oder DMN-`definitions` ass (`definitions`, wann se keen hunn) an `<suffix>` eidel ass, ausser dësen Abschnitt gëtt een un.

En Element ouni Numm kritt säin Identifiant als Numm. E Workflow, deen aus BPMN importéiert gouf, huet `version` `"1.0.0"` an `awa_version` `"1.1"`. En Importer schreift eng Eegenschaft nëmmen, wann d'Element hir e Wäert gëtt: En schreift keng eidel Lëschten ausser `activities` an `edges`, a keng Standardwäerter ausser deenen, déi dësen Abschnitt nennt.

### 27.3 Prozesser, Lanes an Aktivitéiten

| BPMN | AWA |
|---|---|
| `process` (an de `participant`, deen en nennt) | E Workflow. `id`, `name` (dee vum Prozess, soss dee vum Participant), `description` aus `documentation` |
| `lane` | Eng Roll: `id`, `name`, `description` aus `documentation`, `actor_type` aus `awa:actorType`, soss dee vun der éischter Aktivitéit, där hir bannenzegst Lane se ass, soss `human`. All Lane ass eng Roll, verschachtelt Lanes abegraff; d'Roll vun enger Aktivitéit ass hir bannenzegst Lane |
| Eng Aktivitéit a keenger Lane | Eng Roll pro Akteurstyp, identifizéiert mam Identifiant vum Prozess an dem Suffix `#role:<actor_type>`, mam Numm `Human`, `AI agent`, `Robot` oder `Application` |
| `userTask`, `manualTask`, `task` | Eng Aktivitéit, `actor_type` `human` |
| `serviceTask`, `scriptTask` | Eng Aktivitéit, `actor_type` `application`. E Skript, deem säi `scriptFormat` eng Sprooch vu `programs` nennt, gëtt ee Programm (`#script`); all anert Skript gëtt zur `procedure` |
| `callActivity` | Eng Aktivitéit mat `is_expandable: true` an, wann `calledElement` e Prozess vum Dokument nennt oder `_<uuid>` ass, `expansion_workflow_id`. `actor_type` `application` |
| `subProcess` (agebett) | Eng Aktivitéit wéi bei `callActivity`, där hir `expansion_workflow_id` e Workflow nennt, deen aus dem Inhalt vum Ënnerprozess gemaach gëtt (`#workflow`), mat `parent_workflow_id` an `expansion_activity_id` |
| `businessRuleTask` | En Decisiounsknuet (27.6) |
| `sendTask`, `receiveTask` | E Message-Evenement, dat publizéiert oder waart (27.5) |
| Inputen an Outpute vun `ioSpecification`; Referenzen op Dateobjeten an Datespäicher, déi iwwer Datenassociatiounen ugebonne sinn | Déi `inputs` an `outputs` vun der Aktivitéit, all mat `name` an `description` |
| `documentation` | `description` |

Den Attribut `awa:actorType` op enger Task oder Lane gëtt hiren Akteurstyp un (`human`, `ai_agent`, `robot` oder `application`) an huet Virrang. Domat gëtt d'Task vun engem KI-Agent markéiert. En Exporter schreift User Tasks fir `human`-Aktivitéiten a Service Tasks fir déi aner, mat `awa:actorType`, wann en sech vum eegenen Typ vun der Task ënnerscheet; eng Aktivitéit mat `is_expandable: true` gëtt eng `callActivity`.

### 27.4 Sequenzflëss a Gateways

E Sequenzfloss ass eng Kant: `id`, `source_id`, `target_id`, `label` aus `name`, `condition` aus `conditionExpression` (27.10), an `is_default: true`, wann seng Quell en als `default` nennt. D'Kanten halen d'Reiefolleg vun de Flëss am Dokument, an déi entscheet iwwer de Routing (5.4).

| BPMN | AWA |
|---|---|
| Exklusive Gateway mat engem erakommende Floss, no enger Task oder engem Evenement ouni Standard, deem säin eenzegen erausgoende Floss (ausser dem Timeout vun engem Waarden) hie kritt | An dee Knuet integréiert: Seng erausgoend Flëss verloossen de Knuet, säi Standard ass de Standard vum Knuet. Den AWA-Routing (5.4) ass exklusive Routing. No enger Business Rule Task, kuckt 27.6 |
| Zesummefouerende parallele Gateway, deem säin eenzegen erausgoende Floss op eng Task, en Evenement oder en exklusiven oder inklusive Gateway féiert, deen nëmme vun him aus erreecht gëtt | An dee Knuet integréiert als `join: "all"` (13.2) |
| All aneren exklusive, parallele oder inklusive Gateway | En `intermediate`-Evenement mat der Extensiounseegenschaft `bpmn:gateway` (`exclusive`, `parallel` oder `inclusive`) an de Flëss vum Gateway. E parallele Gateway mat e puer erakommende Flëss huet `join: "all"`. Konditiounen op de Flëss vun engem parallele Gateway gi mat enger Warnung ignoréiert, esou wéi BPMN se ignoréiert |
| Verzweigende inklusive Gateway | Kodéiert wéi ënne beschriwwen |
| Evenementbaséierte Gateway | An d'Waarden integréiert, dat en ofsécheret (27.5) |

**Inklusiv Gateways.** BPMN hëlt all erausgoende Floss vun engem inklusive Gateway, deem seng Konditioun erfëllt ass, an de passende Join waart op d'Zweige, déi geholl goufen. Den AWA-Routing hëlt eng konditionell Kant, dofir kodéiert en Importer de Gateway `G` esou:

- `G` gëtt en `intermediate`-Evenement, dat sech parallel opdeelt. All konditionelle Floss `f`, an och de Standardfloss, verléisst e **Guard**: en `intermediate`-Evenement (Suffix `#guard:<f>`, mam Numm `<G>: <f>`), dat vu `G` aus iwwer eng onkonditionell Kant (`#branch:<f>`) erreecht gëtt. Vum Guard aus behält `f` seng Konditioun; d'Konditioun vum Standardfloss ass d'Konjunktioun vun de Negatioune vun deenen aneren, `!(c1) && !(c2)`. D'Standardkant vum Guard (`#skip:<f>`) iwwersprénkt den Zweig.
- De passende Join `J` ass deen éischten zesummefouerende inklusive Gateway, deen all Zweig erreecht. All erakommende Floss vu `J` muss vu genee engem Zweig aus erreecht ginn. All Zweig trëfft dann `J` iwwer e **Merge**: en `intermediate`-Evenement (Suffix `#merge:<f>` op `J`, mam Numm `<J>: <f>`), dat d'Flëss vum Zweig an `J` an dem Zweig seng Iwwersprangkant kritt, mat enger Kant op `J` (`#merged:<f>` op `J`). `J` huet `join: "all"`, an all Zweig liwwert him genee een Token.
- Ouni passende Join endegt en iwwersprongenen Zweig bei engem eenzegen `end`-Evenement (`#skip-end`, mam Numm `<G>: no branch`).

Ënnert den Evenementer kommen déi, déi en Importer derbäisetzt, no dem Gateway, zu deem se gehéieren: d'Merges no dem Join an d'Guards no der Opdeelung, jeeweils an der Reiefolleg vun den erausgoende Flëss vun der Opdeelung, mat dem Skip-End no dem éischte Guard. D'Kanten, déi en derbäisetzt, kommen no deenen aneren: d'Kant vun all Merge op de Join, da fir all Guard seng Kant vun der Opdeelung aus a seng Iwwersprangkant.

E Floss ouni Konditioun gëtt ëmmer geholl; en inklusive Gateway mat esou engem Floss an engem Standardfloss gëtt refuséiert, well säi Standard ni geholl ka ginn. En zesummefouerende inklusive Gateway, deen net de Join vun esou enger Opdeelung ass, gëtt refuséiert, grad ewéi e Gateway, deen zesummeféiert an och verzweigt.

**Konditiounen, déi Tasks verloossen.** BPMN hëlt all konditionelle Floss, deen eng Task verléisst an deem seng Konditioun erfëllt ass. En Importer akzeptéiert héchstens ee konditionelle Floss, deen eng Task oder en Evenement verléisst, all anere Floss ass dann säi Standard, a méi refuséiert en. En Exporter schreift déi konditionell a Standardkante vun enger Task oder engem Evenement hannert engem exklusive Gateway (`Route_`), deen den Importer erëm zréck integréiert.

### 27.5 Evenementer

| BPMN | AWA `event_type` | `event_definition` |
|---|---|---|
| Startevenement, ouni Typ | `start` | |
| Startevenement, Message oder Signal | `start` | `name`: den Numm vun der Message oder vum Signal, soss hiren Identifiant |
| Startevenement, Timer oder konditionell | `start`, mat enger Warnung: Wéini en Duerchlaf ufänkt, entscheet den Host | |
| Endevenement, ouni Typ | `end` | |
| Endevenement oder ausléisend Zwëschenevenement, Message oder Signal | `message` oder `signal` | `name`, `mode: "publish"` |
| Endevenement, Feeler | `error` (reservéiert, 13.4: En Token, deen et erreecht, schléit feel) | `name`: de Code vum Feeler, soss säin Numm |
| Ausléisend Zwëschenevenement, ouni Typ | `intermediate` | |
| Ofaangend Zwëschenevenement, Timer mat `timeDuration` | `timer` | `duration` |
| Ofaangend Zwëschenevenement, Message oder Signal | `message` oder `signal` | `name`; kee `mode`, wat Waarden heescht (18.3) |
| Ofaangend Zwëschenevenement, konditionell | `conditional` (reservéiert, 13.4) | `condition`, wann et eng huet |
| Send Task | `message` | `name` aus `messageRef`, soss den Numm vun der Task; `mode: "publish"` |
| Receive Task | `message` | `name` wéi bei enger Send Task |

**Waarde mat Timeout.** En evenementbaséierte Gateway, deem seng Ziler een ofaangend Message- oder Signal-Evenement (oder eng Receive Task) an héchstens een ofaangend Timer-Evenement sinn, déi all nëmme vun him aus erreecht ginn, gëtt an d'Waarden integréiert: Déi erakommend Flëss vum Gateway féieren op d'Waarden, an den erausgoende Floss vum Timer verléisst d'Waarden als `event_definition.timeout_edge_id`, mat der Dauer vum Timer als `timeout`. En Timer-Grenzevenement, dat eng Receive Task ënnerbrécht, bedeit datselwecht. En Exporter schreift e Waarde mat `timeout` an `timeout_edge_id` als evenementbaséierte Gateway (`Wait_`) virum ofaangenden Evenement an en ofaangend Timer-Evenement (`Timeout_`).

**Kompensatioun.** E Kompensatiouns-Grenzevenement op enger Aktivitéit, dat mat enger anerer Aktivitéit verbonnen ass, gëtt der éischter Aktivitéit `compensation.activity_id` (13.6). En Exporter schreift `compensation` op déi Aart a markéiert den Handler als `isForCompensation`. AWA kompenséiert, wann en Duerchlaf feelschléit; BPMN-Kompensatioun, déi vun engem Evenement ausgeléist gëtt, huet keng Entspriechung an AWA a gëtt refuséiert.

### 27.6 Decisiounen

Eng Business Rule Task gëtt en Decisiounsknuet: `id`, `name`, `description`. Hir Decisioun gëtt vun `awa:decisionRef` genannt, oder vun engem Attribut `decisionRef` an engem anere Nummraum (esou wéi Camunda et schreift). Wann en DMN-Dokument, dat den Importer kritt, déi Decisioun enthält, ass `decision_table` vum Knuet d'Tabell vun der Decisioun (27.9). Soss gëtt de Knuet vun engem externe Decisiounsmotor mam Numm `dmn` decidéiert (5.5.4), mat der Decisioun (soss der `implementation` vun der Task, soss hirem Numm) als `ruleset` an enger Optioun pro erausgoende Floss, där hir `id` den Identifiant vum Floss ass, an deem all Zeechen, dat keng Buschtaf, keng Ziffer, kee `-` a kee `_` ass, duerch `_` ersat gëtt, an den Importer warnt. `default_output_edge_id` ass de Standardfloss vun der Task oder hiren eenzegen erausgoende Floss.

En Exporter schreift en Decisiounsknuet als Business Rule Task, mat `implementation` op den DMN-1.3-Nummraum gesat an `awa:decisionRef`, deen seng Decisioun am DMN-Dokument nennt, dat dernieft geschriwwe gëtt. E Knuet mat e puer erausgoende Kanten routet iwwer en exklusive Gateway (`Route_`), deem seng Flëss an der Sprooch `https://awa.io/schema/decision-route/1.1` a Wierder d'Reegelen an d'Optiounen droen, déi se auswielen. Dësen Text ass informativ: En Importer liest en ni, an integréiert de Gateway erëm an de Knuet. Eng Business Rule Task mat e puer erausgoende Flëss an ouni esou e Gateway gëtt refuséiert, well se den Token opdeele géif.

Eng Business Rule Task, op déi en exklusive Gateway mat Konditiounen follegt, gëtt net integréiert: De Gateway gëtt en `intermediate`-Evenement, deem seng Konditiounen d'Outpute vun der Decisioun liesen, déi an d'Donnéeë vum Token iwwerholl ginn (5.5.3). Esou verhält sech a BPMN eng DMN-Decisioun, op déi e Gateway follegt.

### 27.7 D'Extensioun `awa:`

De Nummraum ass `https://awa.io/schema/interchange/1.1`; säi Schema ass `spec/xsd/awa-interchange.xsd`. En huet zwee Attributer, `awa:actorType` (27.3) an `awa:decisionRef` (27.6), an Elementer, déi an `extensionElements` stinn an déi all JSON-Text enthalen:

| Element | Enthält |
|---|---|
| `awa:properties` | E JSON-Objet: Eegenschafte vum AWA-Objet, déi d'BPMN- oder DMN-Element net gëtt |
| `awa:outcomeContract`, `awa:verification`, `awa:retry`, `awa:tools`, `awa:contextBindings`, `awa:contexts`, `awa:modelConfig`, `awa:decisionModel`, `awa:decisionEngine`, `awa:sla`, `awa:knowledge` | De Wäert vun `outcome_contract`, `verification`, `retry`, `tools`, `context_bindings`, `contexts`, `ai_model_config` (d'Modellreferenz vun enger Roll), `decision_model`, `decision_engine`, `sla` oder `knowledge` |
| `awa:absent` | Eng JSON-Lëscht vun Eegenschaftspaden, jidderee eng Lëscht vun Nimm, déi d'Element gëtt, déi den AWA-Objet awer net huet |
| `awa:envelope` | Op engem Prozess: d'Eegenschafte vun engem Dokument an Envelope-Form (4.1) ausser `workflow` |

Zesumme sinn se de **Rescht** vun engem AWA-Objet: dat, wat en Importer zu deem, wat d'Elementer ginn, derbäisetzt an dovun ewechhëlt. En Importer liest en Element nativ, leet dann all Extensiounselement iwwer d'Resultat (Objete Schlëssel fir Schlëssel, all anere Wäert ersetzt) an hëlt duerno all Pad aus `awa:absent` ewech. De Rescht vun engem Workflow steet op sengem Prozess; dee vun enger Roll op hirer Lane; dee vun enger Aktivitéit, engem Evenement oder engem Decisiounsknuet op dem Element, dat dofir geschriwwe gouf; dee vun enger Kant op hirem Sequenzfloss; dee vun enger Decisiounstabell op hiren Deeler an DMN: der Decisioun, der Tabell, all Input, Output a Reegel. Wann d'Elementer eng Lëscht vu Kniet, Kanten oder Rollen ginn, déi net Stéck fir Stéck mat der ursprénglecher iwwereneestëmmt, ass déi ganz Lëscht Deel vum Rescht vum Workflow.

En Exporter schreift de Rescht als den Ënnerscheed tëscht dem Dokument an deem, wat en Importer eleng aus den Elementer liest, sou datt eng Eegenschaft nëmmen eemol geschriwwe gëtt. En Importer MUSS en `awa:`-Element refuséieren, dat en net kennt, an eent, deem säin Inhalt keen JSON vun der erwaarter Form ass.

### 27.8 Wat net importéiert gëtt

| BPMN-Konstrukt | Firwat |
|---|---|
| Komplexe Gateway | Seng Aktivéierungsreegel huet keng Entspriechung an AWA |
| Transaktioun, Cancel-Evenementer | AWA kompenséiert ofgeschloss Aarbecht, wann en Duerchlaf feelschléit (13.6), mä näischt gëtt atomar zréckgesat |
| Kompensatiouns-Throw-Evenementer, Evenement-Ënnerprozesser | AWA kompenséiert, wann en Duerchlaf feelschléit; keen Evenement start eng Kompensatioun oder en Handler |
| Terminéierend Endevenement | Et beendegt all Zweig; en AWA-Endevenement schléisst een Token of |
| Feeler-, Eskalatiouns-, Message-, Signal- a konditionell Grenzevenementer; Timer-Grenzevenementer ausser op enger Receive Task | AWA huet kee Feeler-Routing (e Feeler léisst den Duerchlaf feelschloen, 5.7) an ënnerbrécht keng Aktivitéit, fir en anere Wee ze huelen. Schreift d'Alternativ als Konditioun op d'Resultat vun der Aktivitéit, als Kompensatiounshandler, als Resultatskontrakt, deen un eng Persoun eskaléiert (11.5), oder als Service-Level (Abschnitt 23) |
| Eskalatiouns- a Link-Evenementer | AWA huet keng Eskalatiounsevenementer; e Link ass eng Zeechenhëllef fir e Sequenzfloss |
| Timer mat `timeDate` oder `timeCycle`, an Dauere mat Joren oder Méint | AWA-Timer waarden eemol, eng fix Dauer laang (13.5) |
| Schleifen- a Multi-Instanz-Aktivitéiten | AWA widderhëlt Aarbecht mat enger Kant zréck op d'Aktivitéit an enger Konditioun |
| Ad-hoc-Ënnerprozesser, Choreographien | All AWA-Aktivitéit gëtt iwwer eng Kant erreecht |
| E puer Startevenementer an engem Prozess | En Duerchlaf fänkt bei engem Knuet un (5.3) |
| Evenementbaséiert Gateways ausser engem Waarden an héchstens engem Timer | En AWA-Waarden ass fir ee Geschäftsevenement, mat engem optionalen Timeout (18.3) |
| E puer konditionell Flëss, déi eng Task verloossen, oder eng Business Rule Task mat e puer erausgoende Flëss | BPMN hëlt all Floss, deem seng Konditioun erfëllt ass; AWA hëlt een |
| FEEL-Konditiounen, déi sech an der Sprooch vun AWA net ausdrécke loossen | 27.10 |

Textannotatiounen, Gruppen, Associatiounen ausser der Kompensatioun, Diagrammer a Message-Flëss gi mat enger Warnung ewechgelooss, bei Diagrammer ouni Warnung.

### 27.9 DMN-Decisiounstabellen

| DMN | AWA-Decisiounstabell |
|---|---|
| `decision` mat enger `decisionTable` | En Decisiounsknuet: `id`, `name`, `description` |
| `hitPolicy` `UNIQUE` (de Standard), `FIRST`, `PRIORITY`, `ANY`, `COLLECT`, `RULE ORDER` | `unique`, `first`, `priority`, `any`, `collect`, `rule_order` |
| `input`: Text vun `inputExpression`, `label`, `typeRef`, `inputValues` | Inputkolonn: `name`, `label`, `type`, `allowed_values` |
| `output`: `name`, `label`, `typeRef`, `outputValues` | Outputkolonn genee esou. En eenzegen Output ouni Numm kritt den Numm vun der Decisioun |
| `typeRef` `string`; `number`, `integer`, `long`, `double`, `decimal`; `boolean`; `date`; `date and time` | `string`; `number`; `boolean`; `date`; `datetime`. All aneren Typ gëtt mat enger Warnung als `string` gelies |
| `rule`: `description`, Input-Entréeën, Output-Entréeën | Reegel: `description`, `input_entries` (27.10), `output_entries` (all Entrée e FEEL-Literal: JSON-Wäerter sinn FEEL-Literaler) |

En Input-Ausdrock MUSS den Numm vun enger eenzeger Eegenschaft sinn (Buschtawen, Zifferen, `_` an Espacen); e Pad wéi `applicant.age` gëtt refuséiert, well en AWA-Input eng Eegenschaft vun den Donnéeë vum Token liest. `PRIORITY` ordent Reegelen no der Positioun vun hiren Outputen an der Wäertelëscht vun all Output; en Importer gëtt all Reegel eng `priority`, sou datt d'Reegel, där hir Outputen als éischt kommen, déi héchst huet, a refuséiert eng `PRIORITY`-Tabell ouni Outputwäerter (ausser d'Reegele droen hir AWA-Prioritéiten an `awa:properties`). `OUTPUT ORDER` a `COLLECT` mat enger Aggregatioun gi refuséiert: AWA sortéiert d'Outputen net an aggregéiert se och net. Decisiounen, déi vun eppes anerem wéi enger Tabell decidéiert ginn, gi mat enger Warnung ewechgelooss.

En Exporter schreift `output_edge_id` a `priority` vun enger Reegel, déi DMN net kennt, an den `awa:properties` vun der Reegel. Seng `PRIORITY`-Tabelle behalen do hir AWA-Prioritéiten: En DMN-Motor, deen se ignoréiert, ordent d'Reegelen dann no den Outputwäerter.

### 27.10 FEEL

**Unär Tester.** Eng Input-Entrée gëtt esou tëscht FEEL an den AWA-Entréeën (5.5.1) iwwersat. En Importer MUSS all anere FEEL-Ausdrock mat enger Meldung refuséieren, déi den Ausdrock zitéiert.

| FEEL | AWA |
|---|---|
| `-`, eidel | `-` |
| `null`; `not(null)`, `? != null` | `null`; `not null` |
| Eng Zuel; `"text"`; `true`, `false` | Datselwecht Literal. Text mat engem `"` gëtt `'text'` geschriwwen |
| `date("…")`, `time("…")`, `date and time("…")` | Den Text, als Text verglach (ISO 8601 sortéiert richteg) |
| `< v`, `<= v`, `> v`, `>= v`, `!= v`; `= v` | Datselwecht; `v` |
| `[a..b]`, `(a..b)`, `]a..b[` a gemëscht | `[a..b]`, `(a..b)` a gemëscht: `(` an `]…` op, `[` zou |
| `? < v` an déi aner Vergläicher mat `?` | Wéi ouni `?` |
| `contains(?, "s")`, `starts with(?, "s")`, `ends with(?, "s")`, `matches(?, "p")` | `contains("s")`, `starts with "s"`, `ends with "s"`, `matches("p")` |
| `t1, t2` | `t1, t2` |
| `not(t1, t2)` | `not(t1, t2)` |
| Nimm, Arithmetik, Funktiounsopruffer ausser deenen uewendriwwer, Lëschten, Kontexter | Refuséiert |

An der anerer Richtung huet all AWA-Entrée eng FEEL-Form: En eenzelt Wuert kritt Gänseféisercher, `!= v` eleng ass `not(v)`, `in (a, b)` ass `a, b`, `not in (a, b)` eleng ass `not(a, b)`, an eng Negatioun an enger Lëscht benotzt `?`. Text, deen an enger `date`- oder `datetime`-Kolonn verglach gëtt an en ISO-8601-Datum oder eng ISO-8601-Datum-Zäit ass, gëtt `date("…")` oder `date and time("…")` geschriwwen. Well verschidden AWA-Entréeën méi wéi eng FEEL-Form hunn an ëmgedréint, gëtt eng Entrée, där hir Iwwersetzung net genee esou zréckgelies gëtt, am Rescht vun der Reegel gehalen.

**Konditiounen.** D'Konditioun vun engem Sequenzfloss an der Sprooch `https://awa.io/schema/expression/1.1` ass de Konditiounsausdrock vun AWA (Abschnitt 6) a gëtt als esou validéiert. An all anerer Sprooch, oder ouni Sprooch, gëtt se als FEEL gelies: Vergläicher vun engem Eegenschaftspad mat engem Wäert (`=`, `!=`, `<`, `<=`, `>`, `>=`), verbonne mat `and`, `or` an `not(…)`, mat Klameren, eng Eegenschaft eleng als Wourechtswäert, an d'Formen, déi Tools dacks schreiwen (`==`, `===`, `!=`, `<>`, `&&`, `||`, `!`, e `${…}`- oder `#{…}`-Wrapper, e féierende `=`). E Verglach mat engem Numm amplaz vun engem Wäert, Arithmetik a Funktiounsopruffer gi refuséiert. E FEEL-Verglach gëtt no de Reegele vun AWA ausgewäert (6.2). En Exporter schreift eng Konditioun a FEEL, wann se nëmme Vergläicher an `and`, `or` an `not` benotzt, an anerefalls an der Sprooch vun AWA.

### 27.11 Export op Serverless Workflow

En Export op CNCF Serverless Workflow 1.0 bilt dat of, wat Serverless Workflow ausféiere kann, a lëscht dat Iwwregt op, all Punkt mam Knuet an der Eegenschaft a mat der Begrënnung. D'Lëscht ass Deel vum Resultat; en Exporter DÄERF NET eng Eegenschaft falen loossen, ouni se opzelëschten.

| AWA | Serverless Workflow |
|---|---|
| Workflow | `document`: `dsl` `1.0.0`, `namespace` `awa`, `name` aus dem Numm vum Workflow, `version`, `title`, `summary`, `metadata.awa_workflow_id` |
| Startevenement mat `event_definition.name` | `schedule.on`: De Workflow fänkt bei deem Evenement un |
| Aktivitéit | En `do` aus engem `emit` vun `io.awa.activity.requested` (Subject: den Identifiant vun der Aktivitéit; Donnéeën: Numm, Akteurstyp, Roll, Beschreiwung) an engem `listen` op `io.awa.activity.completed` mat deem Subject, deem seng Donnéeën an d'Donnéeë vum Workflow iwwerholl ginn. Wien d'Aktivitéit mécht, beäntwert d'Evenement |
| Aktivitéit mat `retry` | Datselwecht an engem `try`, deem säi `catch.retry` déi initial Verzögerung, den exponentielle Backoff an d'Zuel vun de Versich huet |
| Aktivitéit mat `is_expandable` an `expansion_workflow_id` | `run.workflow` vun `awa-<id>`, Versioun `latest` |
| Timer | `wait` mat der Dauer |
| Message oder Signal, dat publizéiert | `emit` vum Evenementtyp, mat den opgelëschten Donnéeën |
| Message oder Signal, dat waart | `listen` op den Evenementtyp, korreléiert iwwer `correlation_key`, mat `timeout.after`. D'Timeout-Kant gëtt als net ofgebilt opgelëscht: E Waarden, dat ofleeft, léisst de Workflow feelschloen |
| Konditionell a Standardkanten | E `switch` mat engem Fall pro konditioneller Kant, an hirer Reiefolleg, an dem Standard. AWA-Konditioune ginn zu jq (6.2, ausser datt jq Text net mat Zuele vergläicht) |
| E puer onkonditionell Kanten | E `fork` mat engem Zweig pro Kant, `compete: false`, dee beim Knuet mat `join: "all"` weidergeet, deen all Zweig erreecht. Zweige, déi sech soss anzwousch treffen, gi refuséiert |
| Decisiounstabell, Hit Policy `first` (an `unique`, `any`, deenen hir Konflikter als net erkannt opgelëscht ginn) | E `switch` mat engem Fall pro Reegel an der Standardkant. D'Outpute vun de Reegele ginn als net iwwerholl opgelëscht |
| Aner Hit Policies, extern Motoren, Modeller | E `raise` vun engem `https://awa.io/errors/decision-not-mapped`-Feeler, opgelëscht |
| Keng Route | E `raise` vun engem `https://awa.io/errors/no-route`-Feeler |
| Endevenement | `then: end` (`exit` an engem Zweig) |
| Feelerevenement | E `raise` |

Rollen, Kontexter, Service-Levelen, Analysen, Verifikatioun, Resultatskontrakter, Tools, Wëssen, Kontextbindungen a Kompensatioun hu keng Entspriechung a Serverless Workflow a gi opgelëscht, wa se do sinn.

### 27.12 Konformitéit

D'Stuf `interchange` huet Testfäll a `spec/conformance/interchange/` (Annex A): BPMN-Dokumenter mat den AWA-Workflows, déi en Importer erstelle muss, DMN-Dokumenter mat den Decisiounstabellen, Dokumenter, déi en Importer refuséiere muss, Workflows, déi en Export op BPMN an zréck iwwerstoe mussen, en Export op Serverless Workflow an d'FEEL-Iwwersetzunge vu 27.10. Nieft den Testfäll MUSS eng Implementatioun op dëser Stuf all Workflow ënner `examples/` duerch BPMN an DMN hin an zréck féieren.

## 28. Agenten iwwer A2A

Den Akteur vun enger Aktivitéit kann en Agent sinn, deen anerwäerts leeft an iwwer den Agent2Agent-Protokoll (A2A) erreecht gëtt. De Motor schéckt him d'Aarbecht, verfollegt d'Task, déi en opmécht, bis se eriwwer ass, a behandelt seng Äntwert wéi d'Resultat vun all Akteur: dee selwechte Resultatskontrakt, déi selwecht Verifikatioun, déi selwecht Opzeechnung. En Host kann och e Workflow aneren Agenten als eegenen A2A-Agent ubidden.

Dësen Abschnitt follegt der A2A-Spezifikatioun an der Versioun 1.0, iwwer hir JSON-RPC-Bindung, esou wéi se vun `@a2a-js/sdk` 1.x an `a2a-sdk` 1.x implementéiert ass. All Ufro, déi de Motor schéckt, dréit den Header `A2A-Version: 1.0`. D'Zoustänn vun enger Task ginn esou geschriwwen, wéi A2A 1.0 se schreift, zum Beispill `TASK_STATE_COMPLETED`.

### 28.1 D'Bindung

Eng Roll oder eng Aktivitéit nennt en Agent an `a2a`:

| Feld | Bedeitung |
|---|---|
| `agent_card` | URL vun der Kaart vum Agent. Obligatoresch |
| `skill` | D'ID vum Skill op der Kaart, fir deen d'Aarbecht ass. Gëtt mam Message geschéckt (28.3) |
| `on_input_required` | `wait` (Standard) oder `fail`: wat geschitt, wann den Agent no Input freet (28.6) |
| `headers` | Headeren, déi mat all Ufro un den Agent geschéckt ginn. `{{secret:NAME}}` gëtt wéi an 17.2 ersat. Ni am Journal opgezeechent |

D'Feld `a2a` vun enger Aktivitéit ersetzt dat vun hirer Roll. Eng Aktivitéit, déi eent huet, oder där hir Roll eent huet, gëtt vun deem Agent ausgefouert, egal wat hiren `actor_type` ass; en Akteur, deen den Deployment fir en Akteurstyp registréiert, ersetzt en net. Den `actor_type` behält soss seng Bedeitung: Nëmmen en `ai_agent` gëtt no engem refuséierte Resultat mat Feedback nach eng Kéier probéiert (11.3, 7.4). Déi `tools` vun der Aktivitéit (Abschnitt 17) ginn engem Agent op Distanz net ugebueden.

### 28.2 Den Agent erreechen

De Motor liest d'Kaart eemol pro Duerchlaf an Agent mat `GET` a benotzt déi éischt Entrée vun hire `supportedInterfaces`, där hire `protocolBinding` `JSONRPC` ass an där hir `protocolVersion` 1.x ass oder feelt. Eng Kaart ouni sou eng Entrée léisst d'Aktivitéit mat `AGENT_UNSUPPORTED` feelschloen.

En Agent ass un d'Rechter vum Deployment gebonnen, esou wéi en `http`-Tool (17.4): Fir d'URL vun der Kaart an d'URL vum Interface gëllt, datt all eenzel eng `http`- oder `https`-Adress sinn MUSS, soss schléit d'Aktivitéit mat `VALIDATION_ERROR` feel; wann den Deployment d'Hosten aschränkt, MUSS jidderee vun hinnen, an all Redirect, op senger Lëscht stoen, soss schléit d'Aktivitéit mat `PERMISSION_DENIED` feel, ier eppes un deen Host geschéckt gëtt; Headere ginn net un en aneren Origin weidergeschéckt; d'Gréisst vun den Äntwerten ass begrenzt. En Deployment KANN den Agenten eng eege Lëscht vun Hosten ginn, déi da fir si amplaz vun der Lëscht vun den Tools gëllt. `AGENT_UNSUPPORTED` a `PERMISSION_DENIED` ginn ni nach eng Kéier probéiert.

### 28.3 De Message

All Versuch (11.3) schéckt eng `SendMessage`-Ufro, där hire Message eng nei `messageId` huet, d'Roll `ROLE_USER` an dës Deeler, an dëser Reiefolleg:

1. En `text`-Deel: `name`, `description` a `procedure` vun der Aktivitéit, souwäit se se huet, duerch eidel Zeilen getrennt, gefollegt vum korrigéierende Feedback, wann de Versuch en Neiversuch mat Feedback ass (7.4, 11.3).
2. En `data`-Deel mam Medientyp `application/json`: d'Donnéeë vum Duerchlaf, esou wéi d'Aktivitéit se kritt, ouni d'Eegenschaften, deenen hir Nimm mat `_` ufänken.
3. Wann d'Aktivitéit Kontexter kritt (22.2), en `data`-Deel, deen se no Kontextnumm enthält an deem säi `metadata` `{"awa": "contexts"}` ass.

Am `metadata.awa` vum Message stinn de `run_id`, den `activity_id`, den Numm vun der Aktivitéit als `activity`, den `attempt`, den Idempotenzschlëssel (10.4) als `idempotency_key` an de `skill`, wann d'Bindung een nennt. Den éischte Versuch schéckt kee `contextId`; all spéidere Message vum selwechte Besuch bei der Aktivitéit dréit de `contextId`, mat deem den Agent geäntwert huet, sou datt den Agent ee Gespréich gesäit.

### 28.4 D'Task verfollegen

Den Agent äntwert mat engem Message oder enger Task.

- E Message ass d'Äntwert vum Agent (28.5).
- Eng Task am Zoustand `TASK_STATE_SUBMITTED` oder `TASK_STATE_WORKING` gëtt verfollegt: De Motor freet se mat `GetTask` an engem Intervall of, deen den Deployment festleet (d'Referenz ass eng Sekonn), bis hiren Zoustand en aneren ass. E Motor KANN se amplaz dovun iwwer Streaming verfollegen, wann d'Kaart seet, datt den Agent streamt; wat en opzeechent an zréckgëtt, ass datselwecht. Wann déi längst Waardezäit vum Deployment fir en Agent als éischt ofleeft (d'Referenz ass zéng Minutten), schéckt de Motor `CancelTask`, an de Versuch schléit mat `TIMEOUT` feel. De `max_duration` vun engem Resultatskontrakt (11.4) begrenzt de Versuch wéi bei all Akteur.

| D'Task endegt an | De Versuch |
|---|---|
| `TASK_STATE_COMPLETED` | Huet d'Äntwert aus 28.5 |
| `TASK_STATE_INPUT_REQUIRED` | Waart op Input oder schléit feel (28.6) |
| `TASK_STATE_FAILED` | Schléit mat `AGENT_FAILED` feel |
| `TASK_STATE_REJECTED` | Schléit mat `AGENT_REJECTED` feel |
| `TASK_STATE_CANCELED` | Schléit mat `AGENT_CANCELED` feel |
| `TASK_STATE_AUTH_REQUIRED` | Schléit mat `AGENT_AUTH_REQUIRED` feel |

D'Meldung vun all Feeler ass den Text vum Status-Message vun der Task, wann se een huet. E JSON-RPC-Feeler, en HTTP-Status, deen keen Erfolleg ass, en Agent, deen net erreechbar ass, oder eng Äntwert, déi net deem entsprécht, wat A2A 1.0 seet, léisst de Versuch mat `AGENT_ERROR` feelschloen, mam JSON-RPC-Feelercode oder dem HTTP-Status am Feeler. Dës Feeler gi wéi de Feeler vun all Akteur no der Neiversuchsrichtlinn vun der Aktivitéit nach eng Kéier probéiert (10.1); all Neiversuch schéckt en neie Message.

### 28.5 D'Äntwert

Den Output vum Versuch gëtt aus den Artefakter vun der ofgeschlossener Task opgebaut, an hirer Reiefolleg, oder, bei engem Message, aus senge Deeler als een Artefakt ouni Numm. Eng ofgeschloss Task ouni Artefakter gëtt hire Status-Message, wann se een huet, als een Artefakt ouni Numm.

De Wäert vun engem Artefakt ass den `data` vu sengem Deel, wann en genee een Deel huet an deen Deel `data` ass; den Text vu senge Deeler, mat Zeilenëmbréch verbonnen, wann all Deel `text` ass; an anerefalls d'Lëscht vu senge Deeler, esou wéi se ukomm sinn. Bei engem Wäert, deen e JSON-Objet ass, ginn d'Eegenschaften an den Output iwwerholl, wobäi déi vun engem spéideren Artefakt déi vun engem fréieren mat deem selwechten Numm ersetzen. All anere Wäert gëtt d'Eegenschaft vum Output, déi nom `name` vum Artefakt benannt ass, oder `result`, wann en keen huet.

Den Output gëtt da gepréift wéi d'Resultat vun all Akteur: de Resultatskontrakt (Abschnitt 11), duerno d'Verifikatioun (Abschnitt 7). En Neiversuch mat Feedback schéckt en neie Message am selwechte Kontext (28.3).

### 28.6 Wann den Agent no Input freet

Mat `on_input_required: wait` endegt eng Task am Zoustand `TASK_STATE_INPUT_REQUIRED` de Versuch ouni Resultat, an den Token waart (5.6): De Versuch endegt mat `token.waiting` amplaz vun `activity.completed` oder `activity.failed`, esou wéi e Versuch, deen Aarbecht un eng Persoun iwwergëtt. De Motor zeechent `token.waiting` am Journal op, mat `reason: "agent_input"`, dem `agent`, der `task_id`, der `context_id` an dem Status-Message vum Agent als `request`, no dem Payload-Modus (9.4). De Status vum Duerchlaf ass `waiting_human`: Den Input ze ginn ass d'Saach vum Host, normalerweis vun enger Persoun. D'Waarden zielt fir d'Service-Levelen (23.2) esou wéi d'Waarden op eng Persoun.

Den Host gëtt den Input fir dësen Token, als Objet oder als Text. De Motor zeechent `token.resumed` am Journal op a féiert d'Aktivitéit vun engem neien `activity.started` un nach eng Kéier aus: Dee Versuch schéckt den Input als Message mat dem `taskId` an dem `contextId` vun der Task (en `data`-Deel fir en Objet, en `text`-Deel fir Text) a verfollegt d'Task wéi an 28.4. Den Input ass keen Deel vun den Donnéeë vum Duerchlaf. D'Resultat gëtt, wann d'Task ofgeschloss ass, wéi an 28.5 gepréift.

Mat `on_input_required: fail` schléit de Versuch mat `AGENT_INPUT_REQUIRED` feel.

### 28.7 Opzeechnung

| Evenement | `data` |
|---|---|
| `agent.message_sent` | `agent` (d'URL vun der Kaart), `link` (d'URL vum Interface, oder déi vun der Kaart, wann näischt geschéckt gouf), `message_id`, `context_id` an `task_id`, wann de Message se weiderféiert, `parts` no dem Payload-Modus, a `simulated` an der Simulatioun |
| `agent.task_updated` | `agent`, `task_id` a `context_id`, wann et eng Task gëtt, `state` (den Zoustand vun der Task, oder `message` fir eng Äntwert als Message), `duration_ms` zënter dem Schécke vum Message, an, wann den Zoustand de Versuch beendegt, `reply`: d'Artefakter, de Status-Message oder d'Deeler vum Message, no dem Payload-Modus |

`agent.task_updated` gëtt fir déi éischt Äntwert opgezeechent a fir all Zoustandswiessel, deen ze gesi war, wärend d'Task verfollegt gouf; eng Äntwert am selwechten Zoustand wéi déi lescht gëtt net nach eng Kéier opgezeechent. Béid Evenementer droen den `node_id` an den `attempt` a leien tëscht dem `activity.started` vun hirem Versuch an dem Evenement, dat en beendegt. D'URL vun der Kaart gëtt ni gehasht oder ewechgelooss, egal wéi de Payload-Modus ass; Headeren erschéngen ni.

An der Simulatioun DÄERF NET de Motor d'Kaart liesen oder iergendeppes schécken. Hien zeechent `agent.message_sent` mat `simulated: true` op, an de Versuch gëtt dat zréck, wat den Deployment fir d'Aktivitéit virgeschriwwen huet, oder keng Geschäftsdonnéeën.

### 28.8 E Workflow, als A2A-Agent ugebueden

En Host KANN aneren Agenten e Workflow ubidden. Wann en dat mécht, MUSS en Folgendes bereetstellen:

- **D'Kaart**, ënner `<base>/.well-known/agent-card.json`, wou `<base>` d'Adress ass, ënner där en de Workflow bereetstellt, an och ënner `/.well-known/agent-card.json`, wann en nëmmen ee Workflow ubitt. D'Kaart gëtt `name`, `description` a `version` vum Workflow un; eng Entrée a `supportedInterfaces`, `{"url": <base>, "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}`; `capabilities` mat `streaming` a `pushNotifications` op false; `defaultInputModes` `application/json` an `text/plain`; `defaultOutputModes` `application/json`; an ee Skill, deem seng `id` d'ID vum Workflow ass. Wann den Host Authentifikatioun verlaangt, seet d'Kaart wéi, a `securitySchemes` a `securityRequirements`. D'Kaart selwer brauch keng.
- **`SendMessage`**, dat en Duerchlaf vum Workflow start. Den Input vum Duerchlaf sinn d'Eegenschafte vun den `data`-Deeler vum Message, déi Objete sinn, an hirer Reiefolleg zesummegefouert, an den Text vu senge `text`-Deeler, mat Zeilenëmbréch verbonnen, als `text`. D'ID vun der Task ass d'ID vum Duerchlaf; hire `contextId` ass dee vum Message oder en neien. Ausser wann `configuration.returnImmediately` vun der Ufro true ass, äntwert den Host, soubal den Duerchlaf eriwwer ass oder waart; anerefalls direkt.
- **`GetTask`**, dat mat der Task äntwert, esou wéi se grad steet, a **`CancelTask`**, dat den Duerchlaf ofbrécht (5.8) a mat der Task äntwert.

Den Zoustand vun der Task follegt dem Status vum Duerchlaf: `running`, `waiting_human` a `waiting_event` sinn `TASK_STATE_WORKING`, well dat, op wat den Duerchlaf waart, den Host ze behandelen huet; `completed` ass `TASK_STATE_COMPLETED`, mat engem Artefakt mam Numm `output`, deem säin eenzegen `data`-Deel den Output vum Duerchlaf ass: d'Donnéeë vu sengen ofgeschlossenen Token, zesummegefouert, ouni d'Eegenschaften, deenen hir Nimm mat `_` ufänken, an ouni déi eege Opzeechnunge vum Motor iwwer den Output vun all Aktivitéit an all Decisioun (`activities`, `decisions`); `failed` ass `TASK_STATE_FAILED`, mam Feeler als Status-Message; `cancelled` ass `TASK_STATE_CANCELED`.

Eng Ufro fir eng Task, déi den Host net kennt, gëtt mam Feeler `-32001` beäntwert; d'Ofbrieche vun enger Task, déi eriwwer ass, mat `-32002`; e Message, deen eng bestoend Task weiderféiert, an all aner A2A-Method mat `-32004`, well en Duerchlaf iwwer A2A keen Input méi kritt; eng onbekannt Method mat `-32601`; eng Ufro, där hir `A2A-Version` net 1.x ass, mat `-32009`. Den Duerchlaf leeft ënner de Rechter vum Host selwer: En Opruffer kritt keng Méiglechkeet, en Host z'erreechen oder e Programm auszeféieren, deen den Deployment net erlaabt huet.

### 28.9 Net am Ëmfang

Streaming a Push-Notifikatiounen op der bereetstellender Säit; d'HTTP+JSON- a gRPC-Bindunge vun A2A; erweidert a signéiert Agentekaarten; d'Ausféiere vun enger Authentifikatiounsufro vun engem Agent (`TASK_STATE_AUTH_REQUIRED` léisst de Versuch feelschloen); d'Ofruffe vum Inhalt vun `url`- a `raw`-Deeler, déi esou weiderginn, wéi se ukomm sinn; A2A-Versiounen virun 1.0.

### 28.10 Konformitéit

D'Stuf `a2a` deckt 28.1 bis 28.7 of. Hir Testfäll sinn Ausféierungstestfäll (Annex A) mat geskriptten Agenten: Den Testfall gëtt d'Kaart an d'Äntwerte vun all Agent vir, an de Runner spillt den Agent. D'Bereetstelle vun engem Workflow (28.8) ass duerch `sdk/typescript/tests/protocols_a2a.test.ts` a `sdk/python/tests/test_protocols_a2a.py` festgeluecht, an deenen de Client vun all SDK den Host vum anere SDK opréift.

## 29. Hosten, déi e Späicher deelen

En Host fir Parcoure späichert säin Zoustand dauerhaft (19.10). Een eenzegen Host ass een eenzege Feelerpunkt a packt nëmmen d'Aarbecht vun enger Maschinn. Dësen Abschnitt erlaabt et e puer Hosten, a verschiddene Prozesser oder op verschiddene Maschinnen, hiren Zoustand an engem **gemeinsame Späicher** ze halen an all Aarbecht ze iwwerhuelen, mat deem selwechte Resultat, wéi en eenzegen Host et erginn hätt.

**D'Garantie.** D'Resultat vun den Operatioune vun allen Hosten op engem gemeinsame Späicher ass dat vun enger Reiefolleg, an där se eng no der anerer op engem eenzegen Host gelaf wieren. Besonnesch gëtt keen Evenement zweemol ugeholl, keen ugeholl Evenement geet verluer, e Sujet huet ni zwou aktiv Instanze vum selwechte Parcours, all Duerchlafjournal an all Parcours-Opzeechnung ass vun 1 un ouni Lück nummeréiert, egal wéi en Host wéi een Deel geschriwwen huet, an déi kausal Reiefolleg vun 19.5 gëllt fir all Sujet.

### 29.1 De Späicherkontrakt

Eng **Operatioun** ass eng Saach, déi en Host fir d'Baussewelt mécht, mat allem, wat se ausléist (19.5): e Geschäftsevenement unhuelen, Zäit vergoe loossen, d'Aufgab vun enger Persoun ofschléissen, en Duerchlaf starten.

Wat e Späicher späichert (19.10: Parcoursinstanze mat hiren Opzeechnungen, Duerchlafzoustänn an d'Instanz, zu där jiddereen gehéiert, Duerchlafjournaler, ugeholl Evenement-IDen, d'Evenementer, déi Duerchleef publizéiert hunn an déi nach net ugeholl sinn), ass a **Partitiounen** opgedeelt. All Instanz an all Duerchlaf gehéiert zu genee enger:

| Partitioun | Wat se enthält |
|---|---|
| `subject:<key>` | All Parcoursinstanz, där hire Sujetsschlëssel (19.1) dësen Text ass, egal vu wéi engem Parcours, an all Duerchlaf, dee fir eng vun hinne gestart gouf |
| `run:<run id>` | Een Duerchlaf, deen zu kengem Parcours gehéiert |

De Sujetsschlëssel gëtt vun all Host op déiselwecht Aart als Text geschriwwen: eng ganz Zuel ouni Dezimaldeel, `true` oder `false`, `null`, an alles anert esou, wéi et geschriwwe steet.

E Späicher MUSS all Operatioun Folgendes bidden:

1. **Eng Eenheet.** Wat d'Operatioun ännert (Instanzen an hir Opzeechnungen, Duerchlafzoustänn, Journal-Evenementer, ugeholl Evenement-IDen, net ugeholl publizéiert Evenementer), gëtt entweder ganz gespäichert oder guer net. E Späicher, deem seng Eenheet net atomar ass, MUSS op d'mannst ni e Journal späicheren, deen hannert dem Zoustand zréckbleift, deen drop verweist (19.10).
2. **Halen.** Eng Operatioun hält eng Partitioun, ier se se liest, a bis dat, wat se geännert huet, gespäichert oder verworf ass. Keng aner Operatioun liest eng Partitioun, déi eng aner hält, fir se z'änneren, oder ännert se. Wat eng Operatioun vun enger Partitioun liest, déi se hält, ass dat, wat zulescht gespäichert gouf. Operatiounen, déi keng Partitioun gemeinsam halen, KANN een gläichzäiteg lafe loossen, op engem Host oder op e puer.
3. **Eemol unhuelen.** Eng Evenement-ID als ugeholl opzezeechnen, ass Deel vun der Eenheet vun der Operatioun. Eng ID, déi opgezeechent ass oder grad vun enger anerer Operatioun opgezeechent gëtt, gëtt net nach eng Kéier ugeholl: Déi zweet Operatioun waart op déi éischt, a wann déi éischt gespäichert gëtt, gëtt d'Evenement refuséiert.
4. **Fannen.** De Späicher fënnt d'Duerchleef, déi op en Evenement vun engem bestëmmten Typ waarden, mat deem, op wat jiddereen waart, a senger Korrelatioun (18.3), an d'Partitiounen, an deenen d'Zäit zu engem bestëmmten Zäitpunkt oder virdrun eppes ausléist: d'Frist vun engem Waarden (18.3), d'Limitt vun enger Etapp (19.2), Aarbecht, déi un e Service-Level gebonnen ass (23.2).
5. **Reiefolleg vum Waarden.** Eng Operatioun, déi en Evenement unhëlt, an eng Operatioun, déi en Duerchlaf späichert, deen nei op en Evenement waart, dat déi éischt erreeche kéint, ginn an eng Reiefolleg bruecht: Déi éischt sicht keng waardend Duerchleef, soulaang déi zweet net gespäichert ass, oder déi zweet späichert hiert Waarden net, soulaang déi éischt sicht. Béid nennen d'Waarden no sengem **Waardeschlëssel**: `wait:<type>`, oder `wait:<type>:<correlation key>=<correlation value>` fir e korreléiert Waarden, wobäi de Wäert esou geschriwwe gëtt wéi e Sujetsschlëssel. En Evenement sicht ënner `wait:<type>` an ënner dem Schlëssel vun all Korrelatioun, déi déi registréiert Workflows fir säin Typ benotzen.
6. **Fräiginn.** Wann en Host stoppt, ofstierzt oder de Späicher wärend enger Operatioun verléiert, gëtt d'Operatioun verworf, an d'Partitiounen, déi se gehalen huet, gi sofort oder bannent enger begrenzter Zäit fräiginn. En Host, dee Partitiounen hält a vun deem méi laang wéi seng **Lease** näischt ze héieren ass, verléiert seng Operatioun op déiselwecht Aart.
7. **Versiounen.** All Instanz an all Duerchlaf gëtt mat enger Versioun gespäichert. Beim Zréckschreiwen gëtt d'Versioun genannt, déi gelies gouf; de Späicher refuséiert d'Schreiwen, wann eng aner Operatioun se an der Tëschenzäit geännert huet, an d'Operatioun gëtt verworf.

En Host op engem gemeinsame Späicher MUSS an all Operatioun:

- fir en Evenement unzehuelen: seng ID opzeechnen (Punkt 3); d'Sujetspartitioun vun all Parcours halen, deen d'Evenement betrëfft (19.5); seng Waardeschlëssele gedeelt halen (Punkt 5); all Partitioun halen, an där en Duerchlaf op den Typ vum Evenement mat enger Korrelatioun waart, op déi d'Evenement passt, an esou laang nach eng Kéier froen, bis keng nei Partitioun méi derbäikënnt; da virgoen, wéi 19.5 et seet. Evenementer, déi d'Duerchleef vun der Operatioun publizéieren, ginn an der selwechter Operatioun ugeholl (19.5), wobäi all eenzelt der Rei no hält, wat et brauch;
- fir Zäit vergoen ze loossen: d'Partitiounen halen, an deenen d'Zäit bis elo eppes ausléist an déi keng aner Operatioun hält, an op hinnen handelen. En KANN eng Partitioun, déi eng aner Operatioun hält, engem spéideren Tick iwwerloossen: Wat fälleg ass, bleift fälleg, bis en Tick drop handelt;
- fir d'Aufgab vun enger Persoun ofzeschléissen: d'Partitioun vum Duerchlaf halen;
- Partitiounen, déi en zesumme kennt, an enger fixer Reiefolleg halen (d'Referenz-Hosten sortéieren hir Nimm), sou datt zwou Operatioune selten openeen waarden;
- nëmmen op deem schaffen, wat en an dëser Operatioun ënner sengem Halen gelueden huet, ni op enger Kopie, déi vun enger fréierer bewahrt gouf, an näischt ausserhalb vun de Partitiounen änneren, déi en hält;
- ier en en Duerchlaf späichert, deen nei op en Evenement waart, de Schlëssel vun dësem Waarden exklusiv halen (Punkt 5);
- eng Operatioun, déi de Späicher verworf huet, well se op eng aner gestouss ass (eng refuséiert Versioun, zwou Operatiounen, déi all eng op déi aner waarden), vun Ufank un nei ufänken, an all anere Feeler sengem Opruffer mellen, ouni eppes ze späicheren;
- sengem Opruffer eréischt soen, datt en Evenement ugeholl gouf, wann d'Operatioun gespäichert ass. En Evenement, deem seng Operatioun verworf gouf, gouf net ugeholl: Säi Produzent gëtt et nach eng Kéier, un iergendeen Host, an de Punkt 3 mécht dat sécher.

Aktivitéite ginn ëmmer nach mindestens eemol ausgefouert (10.3): Eng Operatioun, déi nei ugefaange gouf, oder eng, där hiren Host gestoppt huet, féiert d'Aktivitéiten, déi se ausgefouert hat, nach eng Kéier aus. Duerchleef, déi virun der Operatioun existéiert hunn, maachen dat ënner deeneselwechten Idempotenzschlësselen (10.4); Duerchleef, déi d'Operatioun gestart huet, ginn ënner neien Duerchlaf-IDen nei gestart, well déi éischt ni gespäichert goufen.

### 29.2 Hosten op engem Späicher

- All Host op engem Späicher MUSS déiselwecht Workflows a Parcoure registréieren. De Späicher späichert hir Dokumenter, sou datt all Host se dovun aus registréiere kann. En Host MUSS refuséieren, op engem Späicher ze starten, deen en Duerchlaf, deen nach net ofgeschloss ass, oder eng Instanz späichert, déi eng Definitioun brauch, déi en net registréiert huet (19.10; fir en Duerchlaf: d'Versioun vu sengem Workflow, op där e leeft, 25.1), an en MUSS eng Operatioun, déi esou eppes luede géif, refuséieren, ouni eppes ze späicheren.
- En Duerchlaf, deen en Host lued, gëtt do opgeholl, wou e gespäichert gouf, a säi Journal geet beim nächsten `seq` weider. En Duerchlaf, deen a Rou gespäichert gouf, wärend en op eng Persoun, en Evenement oder d'Zäit waart, gouf net ënnerbrach: E gëtt net erëmopgeholl, an et gëtt kee `run.resumed` opgezeechent. En Duerchlaf, deen an der Mëtt vun enger Aktivitéit gespäichert gouf (eng Operatioun, déi bei hirer Schrëttlimitt gestoppt huet, oder e Späicher, deem seng Eenheet net atomar ass), gëtt beim nächsten Tick mat `run.resumed` weidergefouert (10.3).
- Wat en Host ausserhalb vun enger Operatioun liest (Lëschten, Analysen, Exporter, Kennzuelen), ass dat, wat de Späicher beim Liesen hat, an et ka scho vun engem aneren Host iwwerholl gi sinn.
- D'Reegel vun 19.10 gëllt fir Späicheren, déi 29.1 net erfëllen, wéi e Runtime-Verzeechnes: Vum selwechte gespäicherten Zoustand aus DÄERF NET méi wéi een Host gläichzäiteg schaffen. E Späicher, deen 29.1 erfëllt, KANN vu beléiweg ville Hosten opgemaach ginn.

### 29.3 Zwou Implementatioune vum Kontrakt

| | Runtime-Verzeechnes (19.10) | PostgreSQL-Späicher (29.4) |
|---|---|---|
| Partitiounen | Eng: dat ganzt Verzeechnes | Eng pro Sujet an eng pro Duerchlaf ausserhalb vun engem Parcours |
| Halen | `runtime.lock`, vun engem Host säi ganzt Liewe laang gehalen | Advisory Locks op `awa:<partition>`, op d'Transaktioun begrenzt |
| Eng Eenheet | Journaler ugehaang, duerno `runtime.json` atomar ersat | Eng Transaktioun |
| Eemol unhuelen | D'IDen a `runtime.json` | De Primärschlëssel vun `awa_runtime.business_events` |
| Fannen | All Duerchlaf an all Instanz ass am Aarbechtsspäicher | D'Kolonnen `waits_for`, `waits` an `due_at` |
| Reiefolleg vum Waarden | Een Host hält all Waarden | Advisory Locks op `awa:<wait key>`, gedeelt fir ze sichen an exklusiv fir en neit Waarden ze späicheren |
| Fräiginn | D'Spär nennt hire Prozess a gëtt iwwerholl, soubal dee Prozess fort ass | D'Datebank beendegt d'Sessioun vun engem Host, deen fort ass; d'Lease ass den Idle-Transaction-Timeout vun der Sessioun |
| Versiounen | Net néideg: Et gëtt een Host | Kolonn `version`, zréckgeschriwwen, `WHERE version` déi geliese Versioun ass |
| E puer Hosten | Neen | Jo |

### 29.4 De PostgreSQL-Späicher

D'Tabelle sinn déi aus dem Abschnitt „Runtime store“ vun `spec/ddl/awa.postgresql.sql`, am Schema `awa_runtime`. E Späicher erstellt se selwer duerch Migratiounen, déi an `awa_runtime.migrations` mam Host opgezeechent ginn, deen se ugewannt huet; Hosten, déi zesumme starten, wenden all Migratioun ënnerteneen nëmmen eemol un. Eng Implementatioun MUSS refuséieren, e Späicher opzemaachen, deen iwwer dat eraus migréiert ass, wat se kennt.

| Tabell | Späichert |
|---|---|
| `definitions` | D'Workflow- a Parcoursdokumenter, komplett: all Versioun vun engem Workflow, mat `kind`, `id` a `version` als Schlëssel (25.1), an e Parcours eemol, mat engem eidele `version` |
| `business_events` | All ugeholl Evenement, mat senger ID als Schlëssel, mam Host, deen et ugeholl huet |
| `journey_instances` | All Instanz komplett (`document`, 19.4), hir Partitioun, `version` an `due_at`, wann hir Etapp hir Limitt iwwerschreide kann |
| `journey_events` | D'Opzeechnung vun all Instanz, eng Zeil pro Parcoursevenement |
| `runs` | Den Zoustand vun all Duerchlaf (`checkpoint`, 10.3), seng net ugeholl publizéiert Evenementer (`outbox`), seng Partitioun, `version`, d'Evenementtypen, op déi e waart (`waits_for`), mat hire Korrelatiounen (`waits`), an `due_at` |
| `journal_events` | De Journal vun all Duerchlaf (Abschnitt 9), eng Zeil pro Evenement, mat Duerchlaf a `seq` als Schlëssel |

Eng Operatioun ass eng Transaktioun um Isolatiounsniveau Read Committed. Eng Partitioun gëtt mat `pg_advisory_xact_lock(hashtextextended('awa:' || partition, 0))` gehalen, eng fälleg Partitioun mat `pg_try_advisory_xact_lock` geholl, e Waardeschlëssel mat `pg_advisory_xact_lock_shared` oder `pg_advisory_xact_lock` gehalen. D'Lease ass den `idle_in_transaction_session_timeout` vun der Sessioun, fënnef Minutten, wann näischt anescht konfiguréiert ass: méi laang, wéi all eenzel Aktivitéit daure sollt, well en Host, deen op eng Aktivitéit waart, sech géintiwwer der Datebank roueg verhält. Text ass UTF-8.

D'Referenz-Hosten nennen de Späicher mat enger URL, `postgres://…`, déi als Optioun `--store` un `awa serve` an un d'Kommandoen `awa journey` iwwergi gëtt, oder an der Ëmfeldvariabel `AWA_RUNTIME_STORE`. Et ass net `AWA_DATABASE_URL`, dat d'Datebank vun den Aufgabe fir Persounen nennt.

### 29.5 Implementatiounen, déi e Späicher deelen

E Späicher späichert d'Formen, déi dës Spezifikatioun definéiert: Instanze wéi an 19.4, Journal-Evenementer wéi an Abschnitt 9, Geschäftsevenementer an der Form vun 18.1, Dokumenter esou, wéi se geschriwwe sinn. Den Zoustand vun engem Duerchlaf ass de Checkpoint vun 10.3, deem säi `metadata` dës Spezifikatioun deelweis den Implementatiounen iwwerléisst. E Späicher KANN vun Hoste vu verschiddenen Implementatioune gedeelt ginn, wa se géigesäiteg hir Duerchlafzoustänn liesen a schreiwen, a Sujetsschlësselen, Korrelatiounswäerter a Waardeschlësselen op déiselwecht Aart als Text schreiwen (29.1). Tëscht Hoste vun Implementatiounen, déi dat net maachen, DÄERF NET e Späicher gedeelt ginn: Jidderee géif Duerchleef iwwerhuelen, déi en net trei weiderféiere kann.

D'SDKen fir TypeScript a Python deelen Späicheren: Si lafe déiselwecht Migratiounen, späicheren déiselwecht Formen a gi gemeinsam op engem Späicher getest, wobäi jiddereen Duerchleef iwwerhëlt, déi deen aneren ugefaangen huet.

### 29.6 Net am Ëmfang

- Wéi Evenementer bei d'Hosten ukommen: All Host kann all Evenement kréien, vun enger Queue, engem Load Balancer oder enger Persoun. En Evenement no engem Feeler nach eng Kéier ze ginn, ass d'Saach vum Produzent.
- D'Aarbecht un engem Sujet gëtt eng Operatioun no der anerer gemaach. Hoste deelen d'Aarbecht iwwer Sujeten ewech, net bannent engem Sujet.
- Aktivitéite lafen op d'mannst eemol (29.1); Niewewierkungen ausserhalb vum Späicher ginn duerch Idempotenzschlësselen (10.4) ofgeséchert, net duerch de Späicher.
- D'Disponibilitéit vun der Datebank selwer: Replikatioun, Failover a Backups.
- E Runtime-Verzeechnes an e gemeinsame Späicher iwwerféieren.
- Aueren: Et gëtt ugeholl, datt d'Hoste sech genuch genee iwwer d'Zäit eens sinn. Eng Frist gëllt vum éischten Tick un, deen op si fält oder duerno kënnt, op deem Host, deen den Tick mécht.

### 29.7 Konformitéit

D'Stuf `shared_store` huet hir eegen Testfäll, a `spec/conformance/shared-store/` (Annex A): Szenarien, déi e puer Hoste géint ee Späicher spillen, an deene steet, wéi en Host wéi en Evenement kritt, wéi eng Evenementer am selwechte Moment ukommen a wéini en Host stoppt. Eng Implementatioun kann dës Stuf nëmme fir sech areklaméieren, wann se e Späicher huet, deen e puer Hoste deele kënnen, a se leeft d'Testfäll dogéint.

## 30. Identitéit an Autorisatioun

Eng Roll seet, wéi eng Aart vun Akteur eng Aktivitéit ausféiert (8.2). Se seet net, wien. Dësen Abschnitt seet, wien: wien en Duerchlaf gestart huet, wéi en Agent eng Aktivitéit ausgefouert huet, wéi eng Persoun eng Aufgab ofgeschloss huet. E seet, wéi en Host se kennt, wéi en Deployment decidéiert, ob se handelen dierfen, wou de Motor freet a wat en opzeechent, sou datt en Duerchlaf weise kann, wien wat gemaach huet a wien refuséiert gouf.

D'Decisioun läit beim Deployment, an enger deklarativer Richtlinn, déi all Implementatioun op déiselwecht Aart auswäert. En Deployment, deen säin eegene Richtlinnemotor bedreift, kann se uschléissen (30.7); déi agebaute Richtlinn ass d'Referenz.

### 30.1 Principals

E **Principal** ass deen, deen handelt: eng Persoun, e KI-Agent, e Roboter, eng Applikatioun oder e Service.

| Feld | Bedeitung |
|---|---|
| `id` | Identifizéiert de Principal am Deployment. Obligatoresch |
| `kind` | `person`, `ai_agent`, `robot`, `application` oder `service`. Obligatoresch |
| `name` | Fir datt eng Persoun en liese kann |
| `attributes` | En Objet, deen eng Richtlinn testt: no Konventioun `roles` a `groups` (Lëschte vun Text), an alles anert, wéi `clearance` oder `department` |

En Host léiert Principals op dräi Aarte kennen.

**Aus der authentifizéierter Ufro**, fir Persounen, déi Aufgaben ofschléissen, a fir Opruffer, déi Duerchleef starten, Evenementer publizéieren oder Journaler liesen. Eng Ufro, déi duerch e JWT authentifizéiert ass, ass de Principal, deem seng `id` de Claim `sub` ass; deem säi `kind` de Claim `kind` ass, wann dat eng vun de fënnef Aarten ass, an anerefalls `person`; deem säin `name` de Claim `name` ass; deem säin Attribut `roles` d'Vereenegung vun de Claims `roles` (eng Lëscht) a `role` (e Wäert) ass; an deem seng aner Attributer déi aner Claims sinn, ausser de registréierte Claims `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` a `jti`. Eng Ufro, déi duerch en API-Schlëssel authentifizéiert ass, ass de Principal, deen den Host mam Schlëssel verbënnt; d'Referenzservere maachen draus `{"id": <the key's user>, "kind": "application", "attributes": {"roles": [<its role>], "permissions": [...]}}`. Eng Ufro, déi net authentifizéiert ass, do wou den Host keng Authentifikatioun verlaangt, ass de Principal `{"id": "anonymous", "kind": "application"}`.

**Aus dem Deployment**, fir d'Agenten, Roboteren an Applikatiounen, déi Aktivitéiten ausféieren, a fir Agenten, déi iwwer A2A erreecht ginn (Abschnitt 28). Déi `principals` aus dem Abschnitt `authorization` vum Deployment (30.2) sinn Identitéiten:

| Feld | Bedeitung |
|---|---|
| `id`, `kind`, `name`, `attributes` | Wéi uewen |
| `acts_for` | `activities` a `roles`, all no ID oder Numm; `actor_types`; `agents`, no URL vun der Agentekaart |
| `credentials` | Headeren, déi mat den Ufroe vun der Identitéit geschéckt ginn. An hire Wäerter gëtt `{{secret:NAME}}` wéi an 17.2 ersat |

De Principal, deen eng Aktivitéit ausféiert, där hiren Akteur keng Persoun ass, ass déi éischt Identitéit, an der Reiefolleg vun der Lëscht, déi fir d'Aktivitéit handelt; wann et keng gëtt, déi éischt, déi fir hiren Agent iwwer A2A handelt; da fir hir Roll; da fir hiren Akteurstyp. Ouni sou eng ass et de Principal `{"id": <the agent card URL>, "kind": "ai_agent"}` fir en Agent iwwer A2A, an anerefalls `{"id": "<actor_type>:<role_id>", "kind": <the kind of the actor type>}`, ouni Attributer: `human` ass `person`, an déi aner Akteurstype sinn d'Aarte mam selwechten Numm.

Déi `credentials` vun enger Identitéit gi mat hiren `http`-Tool-Opriff (17.2) a mat all Ufro un hiren Agent iwwer A2A (28.1) geschéckt. Headernimm ginn ouni Ënnerscheed tëscht Grouss- a Klengschreiwung verglach, an e Credential ersetzt en Header mam selwechten Numm, deen d'Workflowdokument setzt: Wien den Agent ass, ass dem Deployment seng Saach. D'Geheimnisser sinn déi, déi den Deployment fir Tools oder fir Agente liwwert. Credentials ginn ni am Journal opgezeechent, a si gi net mat `jsonrpc`-, `command`-, `mcp`- oder `grpc`-Bindunge geschéckt.

**Den Host selwer.** Wat den Host op eegene Kont mécht, ouni ze nennen, wien gefrot huet, gëtt als **Host-Principal** gemaach: `{"id": "host", "kind": "service"}`, ausser den Deployment nennt en aneren als `host_principal`. En Duerchlaf, deen e Parcours start (19.3), gëtt vum Host gestart. E Programm, deen e Motor abett an ouni Principal en Duerchlaf start oder d'Äntwert vun enger Persoun gëtt, mécht dat als Host.

Wann eng Ufro e Principal nëmmen no senger ID nennt, wéi wann eng Aufgab engem zougewise gëtt, ass de Principal d'Entrée vum Deployment fir dës ID, mat hiren Attributer, oder eng `person` mat dëser ID ouni Attributer.

### 30.2 D'Richtlinn

D'Richtlinn ass Deel vum Deployment, a sengem Abschnitt `authorization`, nieft deem, wat den Deployment Tools an Agenten erlaabt z'erreechen (17.4, 28.2):

| Feld | Bedeitung |
|---|---|
| `principals` | D'Identitéite vun 30.1 |
| `policy` | `rules`, `separation_of_duties` a `four_eyes` |
| `classifications` | D'Dateklassifikatioun vu Workflows an Aktivitéiten, no ID oder Numm |
| `record_allows` | `true`, fir nieft de Refusen och erlaabt Decisiounen am Journal opzezeechnen (30.6). Standard `false` |
| `host_principal` | De Host-Principal (30.1) |

E Workflowdokument dréit keng Richtlinn. Wien an engem Workflow handelen däerf, decidéiert d'Organisatioun, déi en deployéiert; dat ännert sech, ouni datt de Workflow sech ännert, an ass vun Deployment zu Deployment vum selwechte Workflow ënnerschiddlech; eng Richtlinn am Dokument wier eng zweet Plaz fir z'auditéieren, déi jiddereen, deen de Workflow ännert, ännere kéint. Eng Richtlinn nennt Aktivitéiten a Rollen no ID oder Numm, sou datt se sech liest wéi de Workflow.

Eng **Reegel** huet:

| Feld | Bedeitung |
|---|---|
| `id` | Eendeiteg bannent der Richtlinn, iwwer Reegelen, Funktiounstrennungen a Véier-Aen-Reegelen ewech |
| `effect` | `allow` oder `deny` |
| `actions` | D'Aktiounen, déi se betrëfft, oder `["*"]` fir all Aktioun |
| `subject` | Wéi eng Principals se betrëfft. Feelt et: all |
| `resource` | Wéi eng Ressourcen se betrëfft. Feelt et: all |
| `condition` | E Konditiounsausdrock (Abschnitt 6). Feelt et: wouer |

D'**Aktioune** sinn fest:

| Aktioun | Gëtt gemaach, wann |
|---|---|
| `start_run` | En Duerchlaf gestart gëtt |
| `perform_activity` | En Agent, e Roboter oder eng Applikatioun eng Aktivitéit ausféiert |
| `reach_agent` | De Motor d'Aarbecht vun enger Aktivitéit un en Agent iwwer A2A schéckt |
| `call_tool` | En Akteur en Tool opréift |
| `claim_task` | Eng Aufgab engem Principal zougewise gëtt, deen se da hält |
| `assign_task` | E Principal eng Aufgab engem aneren zouweist |
| `complete_task` | Eng Persoun eng Aufgab ofschléisst oder refuséiert |
| `approve` | Eng Persoun eng Aufgab ënner enger Véier-Aen-Reegel fräigëtt |
| `answer_agent` | Een den Input gëtt, no deem en Agent iwwer A2A gefrot huet (28.6) |
| `publish_event` | Een dem Host e Geschäftsevenement gëtt (18) |
| `read_journal` | Een de Journal vun engem Duerchlaf liest |
| `cancel_run` | Een en Duerchlaf zréckzitt (5.8), wou en Host dat ubitt |
| `migrate_run` | Een en Duerchlaf op eng aner Versioun vu sengem Workflow beweegt, wou en Host dat ubitt |

E `subject` passt op e Principal, wann all Feld, dat en huet, passt: `ids`, d'ID vum Principal ass opgelëscht; `kinds`, seng Aart ass opgelëscht; `roles` a `groups`, ee vu senge `roles`- oder `groups`-Attributer ass opgelëscht; `attributes`, fir all uginnen Numm ass d'Attribut vum Principal mat deem Numm, oder ee vu senge Wäerter, wann et eng Lëscht ass, gläich dem uginnene Wäert, oder engem vun den uginnene Wäerter, wann dat eng Lëscht ass. Wäerter gi wéi JSON-Wäerter verglach.

D'**Ressource** vun enger Aktioun ass dat, op deem se gemaach gëtt: `workflow_id` a `workflow_name`; fir eng Aktivitéit `activity_id`, `activity_name`, `role_id` an, wann d'Roll bekannt ass, `role_name`; `classification`, d'Entrée vun der Aktivitéit a `classifications`, soss déi vun hirem Workflow; an, souwäit d'Aktioun se huet, `run_id`, `tool` a `link` (17.5), `agent` (d'URL vun der Kaart), `task_id` an `event_type`. De `resource` vun enger Reegel passt, wann all Feld, dat en huet, passt: `workflows`, `activities` a `roles` lëschten eng ID oder en Numm vun der Ressource op; `tools`, `agents` a `classifications` lëschten déi vun der Ressource op.

Eng `condition` gëtt géint en Objet mat véier Eegenschaften ausgewäert: `principal` (`id`, `kind`, `name` an `attributes`), `resource`, `run` an `action`. `run` sinn d'Donnéeë vum Duerchlaf do, wou d'Decisioun geholl gëtt: d'Donnéeë vum Token an engem Duerchlaf, den Input vun engem Duerchlaf, dee gestart gëtt, d'Inpute vun enger Aufgab an enger Aufgabe-Queue. `principal.attributes.clearance >= 3` a `run.amount < 10000` sinn Konditiounen.

Den Abschnitt `authorization` vun engem Deployment MUSS beim Lueden validéiert ginn a refuséiert ginn, mat all Problem genannt, wann eng Reegel en onbekannt Feld oder eng onbekannt Aktioun huet, eng Konditioun, déi kee valabelen Ausdrock ass, oder eng ID, déi zweemol benotzt gëtt, a wann déi aner Ufuerderunge vun dësem Abschnitt net erfëllt sinn. En Host DÄERF NET mat engem Abschnitt `authorization` starten, deen en refuséiert huet.

### 30.3 Decidéieren

D'Decisioun iwwer eng Aktioun follegt dem Prinzip **De Refus geet vir, a Standard ass de Refus** (deny-overrides with default deny):

1. Eng Reegel gëllt, wann eng vun hiren `actions` d'Aktioun ass a wann `subject`, `resource` a `condition` vun der Reegel all passen.
2. Eng Funktiounstrennung oder eng Véier-Aen-Reegel refuséiert wéi ënne beschriwwen.
3. Wann iergendeppes refuséiert, gëtt d'Aktioun refuséiert, an d'Decisioun nennt dat Éischt, wat refuséiert huet: an der Reiefolleg vu `rules`, da vu `separation_of_duties`, da vu `four_eyes`.
4. Anerefalls, wann eng Reegel erlaabt, gëtt d'Aktioun erlaabt, an d'Decisioun nennt déi éischt Reegel, déi se erlaabt huet.
5. Anerefalls gëtt d'Aktioun refuséiert, an d'Decisioun nennt keng Reegel.

Eng Decisioun huet `decision` (`allow` oder `deny`), `rule` (d'ID vun der Reegel, feelt, wann keng decidéiert huet), `reason` (`rule`, `no_rule`, `separation_of_duties`, `four_eyes` oder `decider_error`) an e `message`, deem seng Formuléierung der Implementatioun iwwerlooss ass. Eng Decisioun hänkt nëmme vun der Aktioun, dem Principal, der Ressource, den Donnéeë vum Duerchlaf an der Opzeechnung vum Duerchlaf of: Déiselwecht Ufro gëtt vun all Implementatioun ëmmer op déiselwecht Aart decidéiert.

**Funktiounstrennung.** Eng Entrée vu `separation_of_duties` huet eng `id`, déi `activities` vun enger Grupp (op d'mannst zwou, no ID oder Numm), déi `actions`, déi se reegelt (`perform_activity`, `complete_task` an `approve`, ausser se nennt manner), an `includes_starter`. Se refuséiert eng gereegelt Aktioun op enger Aktivitéit aus der Grupp engem Principal, deen am selwechten Duerchlaf eng aner Aktivitéit aus der Grupp ausgefouert huet; mat `includes_starter: true` och dem Principal, deen den Duerchlaf gestart huet, an da kann d'Grupp och eng eenzeg Aktivitéit nennen. D'Persoun, déi eng Schuedensmeldung agereecht huet, däerf se net fräiginn; deen, deen eppes ufrot, däerf seng eegen Ufro net fräiginn. E Principal huet eng Aktivitéit ausgefouert, wann hiren Ofschloss en nennt (30.6): den Agent, deen se ausgefouert huet, d'Persoun, déi hir Aufgab ofgeschloss huet, a jiddereen, deen ënner enger Véier-Aen-Reegel fräiginn huet. Déiselwecht Aktivitéit nach eng Kéier auszeféieren, wéi an enger Schleef, ass keng Verletzung.

**Véier-Aen-Prinzip.** Eng Entrée vu `four_eyes` huet eng `id`, déi `activities`, déi se ofdeckt, an `approvals`, eng ganz Zuel vun op d'mannst 2. D'Äntwert vun enger Persoun op d'Aufgab vun enger ofgedeckter Aktivitéit ass eng **Fräigab**: Déi decidéiert Aktioun ass `approve`, net `complete_task`. Eng erlaabt Fräigab gëtt mam Token gespäichert, an den Token waart weider, bis `approvals` ënnerschiddlech Principals fräiginn hunn; d'Äntwert, déi d'Zuel komplett mécht, schléisst d'Aktivitéit of, där hiren Output d'Äntwerte sinn, zesummegefouert an der Reiefolleg, an där se koumen, wobäi d'Eegenschaft vun enger spéiderer Äntwert déi vun enger fréierer ersetzt. Eng Fräigab vun engem Principal, deen dës Aufgab scho fräiginn huet, gëtt vun der Véier-Aen-Reegel refuséiert. D'Fräigaben, déi scho virleien, iwwerliewen e Checkpoint an eng Erhuelung (10.3), esou wéi den Token.

**Ouni Richtlinn.** Wann den Abschnitt `authorization` vum Deployment keng `policy` huet (an och keen aneren Decideur, 30.7), gëtt näischt decidéiert an näischt refuséiert. D'Principals vun 30.1 ginn ëmmer nach opgezeechent (30.6). Wann den Deployment guer keen Abschnitt `authorization` huet, gëllt näischt vun dësem Abschnitt.

### 30.4 Duerchsetzungspunkten

Ënner enger Richtlinn gëllt fir Motor an Host: Jidderee MUSS virun all eenzelem vun dëse Punkte froen, an DÄERF NET d'Aktioun maachen, wann d'Decisioun e Refus ass:

| Punkt | Aktioun | Principal | Bei engem Refus |
|---|---|---|---|
| En Duerchlaf gëtt gestart | `start_run` | Den Opruffer oder den Host (30.1) | Et gëtt keen Duerchlaf erstallt an näischt am Journal opgezeechent. Den Opruffer gëtt mat `FORBIDDEN` refuséiert |
| Virum éischte Versuch vun all Besuch vun engem Token bei enger Aktivitéit, där hiren Akteur keng Persoun ass, de Besuch abegraff, deen engem Agent den Input gëtt, no deem e gefrot huet (28.6) | `perform_activity` | D'Identitéit, déi se ausféiert (30.1) | D'Aktivitéit gëtt net gestart: keen `activity.started`. Den Token schléit mat `FORBIDDEN` feel |
| Ier de Motor d'Kaart vun engem Agent iwwer A2A liest oder him eppes schéckt, no `perform_activity` | `reach_agent` | D'Identitéit vum Agent | Et gëtt näischt geschéckt. Den Token schléit mat `FORBIDDEN` feel |
| En Tool-Opruff, no de Rechter vum Deployment (17.3, Schrëtt 3) | `call_tool` | De Principal, deen d'Aktivitéit ausféiert | Den Opruff gëtt refuséiert: `tool.failed` mat `invoked: false` an dem Code `FORBIDDEN`, un den Akteur zréckginn. Et léisst d'Aktivitéit net feelschloen |
| D'Äntwert vun enger Persoun kënnt beim Duerchlaf un (5.6) | `complete_task`, oder `approve` ënner enger Véier-Aen-Reegel | Deen, deen äntwert | Näischt vun der Äntwert gëtt ugewannt, an den Token waart weider. Den Opruffer gëtt mat `FORBIDDEN` refuséiert |
| Eng Aufgab an enger Aufgabe-Queue gëtt zougewisen | `claim_task` fir deen, deem se zougewise gëtt; `assign_task` fir den Opruffer, wann den Opruffer net deen ass, deem se zougewise gëtt | | D'Aufgab bleift onverännert. `FORBIDDEN` |
| Eng Aufgab an enger Aufgabe-Queue gëtt ofgeschloss oder refuséiert | `complete_task` | Den Opruffer | D'Aufgab bleift onverännert. `FORBIDDEN` |
| Den Input fir en Agent gëtt eraginn; e Geschäftsevenement gëtt publizéiert; e Journal gëtt gelies; en Duerchlaf gëtt ofgebrach oder migréiert, wou en Host dat ubitt | `answer_agent`, `publish_event`, `read_journal`, `cancel_run`, `migrate_run` | Den Opruffer | `FORBIDDEN` |

En Ënnerduerchlaf (Abschnitt 24) gëtt net als `start_run` decidéiert: Hien ze starten ass d'Aart, wéi säin Elterenduerchlaf d'Opruff-Aktivitéit ausféiert, an déi gëtt wéi all Aktivitéit decidéiert. Säi `run.started` nennt als `principal` deen, deen den Duerchlaf vun der Déift 0 iwwer him gestart huet. D'Äntwert vun enger Persoun op eng Aufgab vun engem Ënnerduerchlaf, déi iwwer säin Elterenduerchlaf eraginn gëtt (24.4), gëtt am Ënnerduerchlaf decidéiert, fir deen, deen äntwert, wéi an all Duerchlaf. En Host, deen e Workflow als A2A-Agent ubitt (28.8), decidéiert `start_run` fir den Opruffer, deem säi Message en Duerchlaf start, a `cancel_run` fir den Opruffer, deen seng Task ofbrécht.

Neiversich vun enger Aktivitéit (10.1, 7.4, 11.3) sinn Versich vum selwechte Besuch a ginn net nach eng Kéier decidéiert. De Versuch, deen d'Task vun engem Agent weiderféiert, nodeems den Host him Input ginn huet (28.6), féiert de Besuch weider a gëtt och net nach eng Kéier decidéiert. E Kompensatiounshandler (13.6) gëtt vum Motor ausgefouert, fir Aarbecht réckgängeg ze maachen, déi scho erlaabt gouf, a gëtt net decidéiert.

Eng Aufgabe-Queue, déi den Duerchlaf net hostet, decidéiert mat den Inpute vun der Aufgab als Donnéeë vum Duerchlaf an ouni d'Opzeechnung vum Duerchlaf: Funktiounstrennung a Véier-Aen-Reegele ginn ugewannt, wann d'Äntwert beim Duerchlaf ukënnt, deen se dann ëmmer nach refuséiere kann.

Autorisatioun kënnt no der Authentifikatioun an ersetzt se ni. En Host, deen Authentifikatioun verlaangt, refuséiert eng net authentifizéiert Ufro wéi virdrun; eng Richtlinn kann nëmme méi refuséieren.

### 30.5 Feeler

E Refus féiert zum Feelercode `FORBIDDEN`. Hien ass vu `PERMISSION_DENIED` z'ënnerscheeden, deen seet, datt den Deployment näischt erlaabt, en Host z'erreechen oder e Programm auszeféieren (17.4, 28.2), egal wien freet. En Token, dee mat `FORBIDDEN` feelschléit, gëtt net nach eng Kéier probéiert, egal wat seng Neiversuchsrichtlinn seet. En HTTP-Host beäntwert e Refus mam Status 403 an engem Body, deen `code: "FORBIDDEN"`, e `message` an `decision` mat senger `action` an der `id` an dem `kind` vum Principal enthält. En Host SOLL e Refus, deen zu kengem Duerchlaf gehéiert, wéi e refuséierte Start oder e Refus an enger Aufgabe-Queue, protokolléieren, well et kee Journal gëtt, an deen en ageschriwwe ka ginn.

### 30.6 Opzeechnung

Wat en Duerchlaf opzeechent, seet, wien wat gemaach huet:

| Evenement | Dréit |
|---|---|
| `run.started` | `principal`: wien den Duerchlaf gestart huet |
| `activity.started`, `activity.completed` | `principal`: d'Identitéit, déi d'Aktivitéit ausgefouert huet, wann hiren Akteur keng Persoun ass |
| `token.resumed`, `activity.completed` | `principal`: wien op d'Aufgab vun enger Persoun geäntwert huet; ënner enger Véier-Aen-Reegel `approvals` op `activity.completed`: jiddereen, deen fräiginn huet, an der Reiefolleg |
| `run.migrated` | `principal`: wien den Duerchlaf op eng aner Versioun beweegt huet (25.3) |
| `authorization.decided` | Eng Decisioun, wéi ënne beschriwwen |

Dës ginn opgezeechent, soubal den Deployment en Abschnitt `authorization` huet, mat oder ouni Richtlinn. E Principal gëtt nëmme mat senger `id` a sengem `kind` am Journal opgezeechent; seng Attributer, déi perséinlech Donnéeë kënne sinn, a seng Credentials ni.

`authorization.decided` ass en `execution`-Evenement mam `token_id`, dem `node_id` an, bei engem Tool-Opruff, dem `attempt`, deen et betrëfft, an `data`:

| Feld | Inhalt |
|---|---|
| `action` | Déi decidéiert Aktioun |
| `decision` | `allow` oder `deny` |
| `principal` | `id` a `kind` |
| `resource` | D'Ressource vun 30.2 |
| `rule`, `reason`, `message` | Wéi an 30.3 |
| `approval` | Bei enger Fräigab ënner enger Véier-Aen-Reegel `given` (wéi vill mat dëser) a `required` |

E Motor MUSS e Refus bannent engem Duerchlaf opzeechnen, MUSS all erlaabt Fräigab ënner enger Véier-Aen-Reegel opzeechnen, a zeechent aner erlaabt Decisiounen op, wann den Deployment `record_allows` setzt. D'Decisioun, en Duerchlaf ze starten, gëtt net am Journal opgezeechent: E refuséierte Start huet keen Duerchlaf, an en erlaabten nennt säi Principal op `run.started`.

D'Opzeechnung, op Basis vun där iwwer eng Funktiounstrennung decidéiert gëtt, ass déi vum Duerchlaf selwer: d'Principals, déi seng Aktivitéiten ofgeschloss hunn, mam Duerchlaf iwwer Checkpoints, Erhuelung (10.3) a Migratioun (25.3) ewech gespäichert. En Duerchlaf vun der Déift 0 a seng Ënnerduerchleef (Abschnitt 24) sinn eng eenzeg Opzeechnung: An iergendengem vun hinnen gëtt iwwer eng Funktiounstrennung op Basis vun den Aktivitéiten decidéiert, déi an allen ofgeschloss goufen, déi vun Ënnerduerchleef, déi eriwwer sinn, abegraff (24.8), an `includes_starter` nennt deen, deen den Duerchlaf vun der Déift 0 gestart huet.

### 30.7 Aner Decideuren

En Deployment KANN déi agebaute Richtlinn duerch en aneren **Decideur** ersetzen: eng Funktioun, déi d'Ufro kritt (`action`, `principal` mat sengen Attributer, `resource`, `run` an `history`: `started_by`, déi ausgefouert Aktivitéiten `performed` mat den IDe vun hire Principals, an déi `approvals`, déi scho virleien) an eng Decisioun no 30.3 zréckgëtt. Dat ass den Erweiderungspunkt fir en externe Richtlinnemotor, wéi Open Policy Agent oder Cedar; wéi d'Ufro op den Input vun deem Motor ofgebilt gëtt, ass Saach vum Deployment. De Motor setzt d'Decisioune vun engem Decideur genee esou duerch a zeechent se op wéi déi vun der agebauter Richtlinn. En Decideur, deen feelschléit oder eppes anescht wéi eng Decisioun zréckgëtt, refuséiert, mam Grond `decider_error`: E Motor MUSS am Zweiwel refuséieren (fail closed).

D'Referenzimplementatiounen huelen en Decideur als `authorization.decider` an den Optioune vum Motor, en Objet mat `decide(request)`; an TypeScript kann en e Promise zréckginn.

### 30.8 Net am Ëmfang

Wéi Persounen sech umellen a wéi Tokens ausgestallt ginn: OAuth-2.0- an OpenID-Connect-Flows, Token-Refresh, Signaturalgorithmen ausser dem HS256 vun de Referenzserveren. D'Bereetstelle vu Principals an d'Synchroniséiere vun engem Verzeechnes (SCIM, LDAP). Delegatioun an d'Handelen am Numm vun engem aneren. D'Ofruffe vun Attributer am Moment vun enger Decisioun. Obligatiounen an Hiweiser, déi un Decisiounen hänken. D'Administratioun vu Richtlinnen: hir Versiounen, hir Verdeelung an hir Iwwerpréiwung. Credentials fir `jsonrpc`-, `command`-, `mcp`- a `grpc`-Bindungen. D'Maskéiere vu Felder vun Donnéeën no Klassifikatioun. Wien wéi eng Aufgaben an enger Lëscht gesäit, a wien Definitioune liese oder registréiere kann.

### 30.9 Konformitéit

D'Stuf `authorization` deckt 30.1 bis 30.6 of. Hir Testfäll sinn a `spec/conformance/authorization/` (Annex A): e Workflow, den Abschnitt `authorization` vun engem Deployment, en Duerchlaf, dee Schrëtt fir Schrëtt vu genannte Principals gespillt gëtt, an d'Decisiounen, d'Feelercoden an d'Journalentréeën, déi duerno komme mussen. D'HTTP-Routen, d'Credentials, aner Decideuren an hir Feeler an d'Erhuelung sinn duerch `sdk/typescript/tests/authorization.test.ts` a `sdk/python/tests/test_authorization.py` festgeluecht.

## 31. Leitplanken

D'Verifikatioun (Abschnitt 7) an d'Resultatskontrakter (Abschnitt 11) beurteelen, ob e Resultat richteg ass. Eng **Leitplank** beurteelt, ob eppes iwwerhaapt duerchgoen däerf: ob en Input bei e KI-Agent kommen däerf, ob en Output hie verloossen däerf, ob en Tool-Opruff lafen däerf an ob dat, wat en Tool zréckginn huet, weiderginn däerf. Se wennt zur Lafzäit eng Kontroll op dëse Wäert un a gräift, wann d'Kontroll eppes fënnt, zu enger deklaréierter Moossnam: blockéieren, schwäerzen, mat Feedback nach eng Kéier probéieren, un eng Persoun eskaléieren oder warnen.

Leitplanke sinn deklarativ. En Dokument seet se un, en Deployment setzt seng eege bäi, an e Motor op der Stuf `guardrails` wennt béid op déiselwecht Aart un, egal wéi eng Implementatioun se ausféiert, zeechent all Kéier op, wann eng agräift, an zeechent ni op, wat se fonnt huet.

### 31.1 Wou Leitplanke deklaréiert ginn

Eng Leitplank gëtt an enger Lëscht `guardrails` op engem vun dësen deklaréiert:

| Deklaréiert op | Gëllt fir |
|---|---|
| Dem Deployment | All Duerchlaf, deen de Motor ausféiert. En Dokument kann se net ewechhuelen oder ofschwächen |
| Dem Workflow | All Aktivitéit vum Workflow an all Tool-Opruff, dee se maachen |
| Enger Roll | All Aktivitéit vun där Roll an all Tool-Opruff, dee se maachen |
| Enger Aktivitéit | Där Aktivitéit an all Tool-Opruff, dee se mécht |
| Engem Tool (17.1) | All Opruff vun deem Tool, egal wéi den Akteur vun der Aktivitéit ass |

Eng Leitplank, déi um Deployment, um Workflow, op enger Roll oder op enger Aktivitéit deklaréiert ass, gëllt bei de Kontrollpunkten `input` an `output` fir Aktivitéiten, deenen hiren Akteurstyp zu hiren `actor_types` gehéiert, standardméisseg `["ai_agent"]`, a bei de Kontrollpunkten `tool_call` an `tool_result` fir d'Tool-Opriff vun dësen Aktivitéiten, begrenzt op d'Tools, déi an hire `tools` genannt sinn, wann se dat Feld huet. Eng Leitplank, déi op engem Tool deklaréiert ass, gëllt nëmme fir d'Opriff vun deem Tool, bei de Kontrollpunkten `tool_call` an `tool_result`; all anere Kontrollpunkt op engem Tool ass e Feeler (31.11). D'Roll vun enger Aktivitéit ass déi, déi hir `role_id` nennt, ënner de Rollen aus dem Dokument an deenen, déi den Deployment liwwert (12.3).

De Motor kritt d'Leitplanke vun engem Deployment mat hirer Konfiguratioun (d'Referenz-SDKen huelen se an der Optioun `guardrails`). Et si Leitplanken an der selwechter Form wéi déi vun engem Dokument.

### 31.2 D'Leitplank

| Feld | Bedeitung |
|---|---|
| `id` | UUID. Eendeiteg ënnert de Leitplanke vum Dokument |
| `name` | Optional. Gëtt vun der Opzeechnung matgedroen |
| `stages` | Een oder méi vun `input`, `output`, `tool_call`, `tool_result` (31.3) |
| `check` | No wat gesicht gëtt (31.4). En Objet mat engem `kind` |
| `action` | `block`, `redact`, `retry_with_feedback`, `escalate` oder `warn` (31.5) |
| `actor_types` | D'Akteurstype vun den Aktivitéiten, fir déi se gëllt. Standard `["ai_agent"]`. Net op engem Tool benotzt |
| `tools` | D'Nimm vun den Tools, fir déi se bei `tool_call` an `tool_result` gëllt. Standard: all Tool. Net op engem Tool benotzt |
| `fields` | Paden (6.2) am gepréifte Wäert, nëmmen iwwer Objet-Eegenschaften. Wa se uginn sinn, kucken d'Kontrollen `personal_data`, `deny_list`, `prompt_injection` a `size` nëmmen op dat, wat dës Paden enthalen; Befonnen behalen hire Pad am ganze Wäert. Beim Kontrollpunkt `output` fänken d'Paden um Resultat (11.1) un, sou datt `notes` datselwecht Feld nennt, egal ob dat, wat den Akteur zréckgëtt, säi Resultat ënner `output` dréit oder net |
| `replacement` | Fir `redact`: den Text, deen all Treffer ersetzt, an deem `{category}` duerch d'Kategorie vum Treffer ersat gëtt. Standard `[REDACTED:{category}]` |

### 31.3 Kontrollpunkten

| Kontrollpunkt | De gepréifte Wäert | Wéini |
|---|---|---|
| `input` | Den Input, deen den Akteur kréie soll: d'Donnéeë vum Token ouni d'Eegenschaften, déi dem Motor reservéiert sinn (5.2), mat de Kontexter, déi d'Aktivitéit kritt (22.2), ënner `_contexts` | Eemol fir all Besuch vun engem Token bei der Aktivitéit, nodeems hir Kontexter an hiert Wëssen zesummegedroe goufen an ier den éischte Versuch ufänkt. Eng `input`-Leitplank ass kee Versuch: Neiversich a Versich mat Feedback préiwen den Input net nach eng Kéier |
| `output` | D'Resultat vum Akteur ouni d'Eegenschaften, déi dem Motor reservéiert sinn, mat deem, wat en an d'Kontexter schreift (22.3), ënner `_context_writes` | An all Versuch, deen e Resultat zréckgëtt, **virum Resultatskontrakt (11.3) a virun der Verifikatioun (Abschnitt 7)**. Eng Äntwert vum Akteur, déi nach kee Resultat ass (eng Aufgab vun enger Persoun, déi nach oppen ass, 5.6; en Agent, deen no Input freet, 28.6), gëtt net gepréift |
| `tool_call` | D'Argumenter vun engem Opruff | Tëscht de Schrëtt 1 an 2 vun 17.3: nodeems en onbekannten Tool an d'Iwwerschreide vum Opruffbudget refuséiert goufen, ier d'Argumenter validéiert, d'Rechter ugewannt an `tool.invoked` opgezeechent ginn |
| `tool_result` | D'Resultat vun engem Opruff, deen zréckkomm ass | Tëscht de Schrëtt 5 a 6 vun 17.3: nodeems d'Bindung gelaf ass, ier `tool.completed` opgezeechent an d'Resultat dem Akteur iwwergi gëtt |

*Figur 31-1 (informativ). Wou déi véier Kontrollpunkten e Wäert wärend engem Versuch vun der Aktivitéit vun engem KI-Agent préiwen.*

```mermaid
sequenceDiagram
    autonumber
    participant E as Engine
    participant G as Guardrails
    participant A as AI agent
    participant T as Tool
    E->>G: input: what the agent is about to be given
    G-->>E: warn, redact, block or escalate
    E->>A: the input, as the guardrails left it
    A->>E: asks for a tool call
    E->>G: tool_call: the arguments
    G-->>E: warn, redact or block
    E->>T: the call (17.3)
    T-->>E: the result, such as a web page, an e-mail or a document
    E->>G: tool_result: what the tool returned
    G-->>E: warn, redact or block
    E->>A: the result, as the guardrails left it
    A->>E: the agent's result
    E->>G: output: the agent's result
    G-->>E: warn, redact, retry with feedback, block or escalate
    E->>E: outcome contract (11.3), then verification (7)
```

De Kontrollpunkt `tool_result` préift dat, wat en Agent aus der Welt liest, ier den Agent et liest. Text an enger Websäit, enger E-Mail oder engem Dokument kann Instruktiounen droen, déi fir den Agent geschriwwe goufen (eng indirekt Prompt-Injektioun), an de Kontrollpunkt `input` préift nëmmen den Input, mat deem d'Aktivitéit ufänkt. AEP 0002 hält dës Decisioun fest.

Well eng Output-Leitplank als éischt leeft, gesinn de Kontrakt an d'Verifikatioun den Output esou, wéi d'Leitplanken en gelooss hunn, an en Output, deen eng Leitplank blockéiert huet, gëtt ni beurteelt. D'Kontrollen `json_schema`, `allowed_values` an `topic` beim Kontrollpunkt `output` gëlle fir d'Resultat (11.1); déi aner Kontrolle gëlle fir de ganze Wäert aus der Tabell.

D'Kontrollpunkten `tool_call` an `tool_result` gëllen och fir d'Opriff vun engem Kompensatiounshandler (13.6), dee vun Autorisatiounsdecisiounen (30.4) ausgeholl ass, awer net vu Leitplanken.

Eng Leitplank vum Kontrollpunkt `input` oder `output` gëllt net fir eng Aktivitéit, déi vun enger Persoun ausgefouert gëtt, déi op eng Eskalatioun äntwert (31.5), an och net fir eng mënschlech Decisioun, déi getraff gëtt, wann en Token weidergeet (5.6). D'Bedéngunge vun engem Resultatskontrakt binden dës ëmmer nach (11.5).

### 31.4 Kontrollen

All Kontroll ass deterministesch ausser `model` a `classifier`, deenen hiert Resultat dat ass, wat de Modell oder de Klassifikator seet. Eng Kontroll fënnt entweder näischt oder mécht **Befonnen**. E Befond huet eng `category`, a wou en eng huet, de `path` vun deem, wat en am gepréifte Wäert betrëfft, als JSON Pointer (RFC 6901), a fir en Treffer an engem String de `start` an den `end` vum Treffer, gezielt a Unicode-Codepunkte vum Ufank vun deem String un, `end` ausgeschloss.

| `kind` | Felder | Fënnt |
|---|---|---|
| `personal_data` | `categories`: iergendeng vun `email`, `phone`, `iban`, `credit_card` (Standard all véier); `patterns`: personaliséiert Musteren, all mat engem `name` an engem `pattern` | Treffer vun den agebaute Musteren aus 31.4.1 a vun de personaliséierte Musteren. D'Kategorie vun engem personaliséierte Muster ass säin `name` |
| `deny_list` | `terms`: Wierder oder Ausdréck; `patterns`: personaliséiert Mustere wéi uewen; `whole_words` (Standard true) | All Optriede vun engem Begrëff, ouni Ënnerscheed tëscht Grouss- a Klengschreiwung verglach, an all Treffer vun engem Muster. Mat `whole_words` trëfft e Begrëff nëmmen do, wou virun an no him keng ASCII-Buschtaf, keng Ziffer a keen Ënnerstréch steet. D'Kategorie vun engem Begrëff ass `term`, déi vun engem Muster säin `name` |
| `prompt_injection` | `markers`: IDe vun de Markéierungen aus 31.4.2 (Standard all); `patterns`: personaliséiert Mustere wéi uewen | Treffer vun de Markéierungen a Musteren. D'Kategorie vun enger Markéierung ass hir ID |
| `size` | `max_characters`, `max_tokens` (op d'mannst eent) | Zeechen: d'Zuel vun de Codepunkte vun alle Strings am gepréifte Wäert. Tokens: dës Zuel duerch véier gedeelt an opgerount, d'Approximatioun, déi d'Referenz-SDKe maachen, wou e Provider kee Verbrauch mellt. E Befond vun der Kategorie `max_characters` oder `max_tokens`, mat `limit` an `actual`, fir all iwwerschratt Limitt |
| `json_schema` | `schema`: e JSON Schema (2020-12) | E Befond vun der Kategorie `schema` fir all Feeler, mam `path` vun der Instanz an dem `keyword`, dat feelgeschloen ass. Ni de Wäert |
| `allowed_values` | `path` (6.2, nëmmen Objet-Eegenschaften), `values` | E Befond vun der Kategorie `allowed_values` mat deem Pad, wann de Wäert do feelt oder kengem vun den `values` gläich ass (als JSON-Wäerter) |
| `topic` | `allow`: Konditiounsausdréck (Abschnitt 6) | E Befond vun der Kategorie `off_topic`, wann kee vun den Ausdréck fir de gepréifte Wäert wouer ass. Eng Allow-List vun Themen iwwer Donnéeën: Déi eege Felder vum Wäert (eng Intentioun, e Produkt, eng Klassifikatioun, déi eng fréier Aktivitéit gemaach huet) soen, ëm wat et geet |
| `model` | `instructions`: wat gemellt soll ginn; `model`: eng Modellreferenz (12.1); `categories`: d'Kategorien, déi en nenne kann | Wat e Guard-Modell seet (31.8) |
| `classifier` | `name`: e Klassifikator, deen den Deployment registréiert; `config`: him onverännert iwwerginn | Wat de Klassifikator seet (31.8) |

Nëmme Strings ginn duerch d'Musterkontrollen (`personal_data`, `deny_list`, `prompt_injection`) duerchsicht: Objet-Schlësselen, Zuelen a Booleaner net. Strings ginn an der Dokumentreiefolleg besicht: d'Eegenschafte vun engem Objet an der Reiefolleg, an där se optrieden, d'Elementer vun engem Array an hirer Reiefolleg.

Bannent engem String ginn d'Treffer vun engem Muster vu lénks no riets ouni Iwwerlappung fonnt, esou wéi e Motor fir regulär Ausdréck vun der ECMAScript- oder Python-Aart se fënnt. E Kandidat, deen eng Kontroll net besteet, déi op d'Muster follegt (31.4.1), ass keen Treffer, an d'Sich geet no him weider. D'Mustere ginn an dëser Reiefolleg ugewannt: fir `personal_data` `email`, `iban`, `credit_card`, `phone`, da déi personaliséiert Musteren; fir `deny_list` d'Begrëffer, dann d'Musteren; fir `prompt_injection` d'Markéierungen an der Reiefolleg vun 31.4.2, dann d'Musteren; all Lëscht an der uginner Reiefolleg. En Treffer, dee sech mat engem scho gehalenen Treffer iwwerlappt, fält ewech. D'Befonne ginn dann an d'Reiefolleg bruecht, an där hir Strings besicht goufen, a bannent engem String no `start`.

E personaliséiert Muster SOLL sech un d'Syntax halen, déi ECMAScript (mam Flag `u`) an de Modul `re` vu Python op déiselwecht Aart liesen: literal Zeechen, Zeechenklasse mat ASCII-Beräicher, Gruppen, Alternatioun, Quantifikatoren an Ankeren. E Muster, dat sech net kompiléiere léisst, ass e Feeler am Dokument (31.11).

#### 31.4.1 Perséinlech Donnéeën

| Kategorie | Muster | Duerno gepréift |
|---|---|---|
| `email` | `[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}` | |
| `iban` | `(?<![A-Za-z0-9])[A-Z]{2}[0-9]{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?(?![A-Za-z0-9])` | Ouni seng Espacen 15 bis 34 Zeechen, deenen hir ISO-13616-Préifzomm stëmmt: déi éischt véier Zeechen un d'Enn geréckelt, Buschtawen duerch 10 bis 35 ersat, d'Zuel modulo 97 ass 1 |
| `credit_card` | `(?<![0-9])[0-9](?:[ -]?[0-9]){12,18}(?![0-9])` | Seng Ziffere bestinn de Luhn-Test |
| `phone` | `(?<![A-Za-z0-9+])(?:\+\|00)[1-9][0-9]{0,3}(?:[ .-]?\(?[0-9]{1,4}\)?){2,6}(?![A-Za-z0-9])` | 8 bis 15 Zifferen no dem `+` oder `00` |
| | `(?<![A-Za-z0-9])\(?[2-9][0-9]{2}\)?[ .-][0-9]{3}[ .-][0-9]{4}(?![A-Za-z0-9])` | |
| | `(?<![A-Za-z0-9])\(?0[1-9][0-9]{0,3}\)?(?:[ .-]?[0-9]{2,4}){2,4}(?![A-Za-z0-9])` | 9 bis 11 Zifferen |
| | `(?<![A-Za-z0-9+])(?<![0-9][ .-])\(?[2-9][0-9]{1,2}\)?([ -])[0-9]{2,3}(?:\1[0-9]{2}){2}(?![A-Za-z0-9])(?![ .-]?[0-9])` | |
| | `(?<![A-Za-z0-9])(?:(?:tele\|t\u00e9l\u00e9)?phone\|tel\|t\u00e9l\|mobile\|portable\|gsm\|sms\|whatsapp\|fax\|telefon(?:s?nummer)?\|mobilnummer\|handy(?:nummer)?\|joindre\|joignable\|appel(?:er\|ez\|le)\|anrufen\|erreichbar\|(?:call\|reach\|text\|ring)(?: (?:me\|us\|him\|her\|them\|back))+\|(?:ruf\|rufen sie\|rufft) (?:mich\|uns\|mech\|eis)\|(?:my\|mon\|meine\|meng) (?:number\|num\u00e9ro\|numero\|nummer))(?:[ \t\u00a0]{0,3}(?:number\|num\u00e9ro\|numero\|nummer\|no\|nr\|n\u00b0\|is\|est\|ass\|ist\|me\|moi\|nous\|at\|on\|au\|le\|sur\|un\|op\|unter\|under\|[:=#.-])){0,4}[ \t\u00a0]{0,3}(?!(?:19\|20)[0-9]{2}[.-]?(?:0[1-9]\|1[0-2])[.-]?(?:[0-2][0-9]\|3[01])(?![0-9]))(?![0-3]?[0-9][.-][01]?[0-9][.-](?:[0-9]{2}){1,2}(?![ .-]?[0-9]))(?![0-3]?[0-9] [01]?[0-9] (?:19\|20)[0-9]{2}(?![0-9]))(\(?[0-9](?:\)?[ .-]?[0-9]){5,11})(?![A-Za-z0-9])(?![ .-]?[0-9])(?!:[0-9])(?!,[0-9]{1,2}(?![0-9]))(?![ \u00a0]?(?:[\u20ac$\u00a3%]\|(?:EUR\|USD\|GBP\|CHF\|GNF\|XOF\|XAF\|F?CFA\|euros?\|francs?)(?![A-Za-z])))` | Verglach ouni Rücksiicht op Grouss- a Klengschreiwung. Den Treffer ass den Inhalt vun der Gruppe a Klameren: d'Nummer, ouni d'Wuert, dat se ukënnegt |

Déi fënnef `phone`-Mustere ginn an dëser Reiefolleg ugewannt, als fënnef Mustere vun enger Kategorie. Déi éischt dräi fannen eng international Nummer, eng nordamerikanesch Nummer an eng lokal Nummer, déi mat 0 ufänkt. Dat véiert fënnt eng lokal Nummer vun engem Land ouni 0 um Ufank, wa se an Zweiergruppe geschriwwen ass, wéi `622 12 34 56`. Dat fënneft fënnt eng lokal Nummer an all Gruppéierung, wann e Wuert virdrun seet, datt et eng Telefonsnummer ass, wéi an `call me at 622123456`; en Datum, eng Auerzäit oder e Betrag no esou engem Wuert ass keen Treffer. Eng lokal Nummer, déi ouni Espacen an ouni esou e Wuert geschriwwen ass, gëtt net fonnt, well näischt se vun enger Bestellnummer ënnerscheet: en Deployment, deen esou Nummeren an engem bekannte Feld kritt, setzt fir dat Feld e personaliséiert Muster derbäi (31.2).

#### 31.4.2 Markéierunge fir Prompt-Injektioun

Markéierunge ginn an Donnéeë gesicht, déi bei en Agent ukommen, ouni aus sengen Instruktiounen ze kommen: am Input vun enger Aktivitéit, deen dat enthält, wat fréier Aktivitéiten, Persounen, Geschäftsevenementer a Kontexter do higesat hunn, an an de Resultater vun Tools. Si ginn ouni Ënnerscheed tëscht Grouss- a Klengschreiwung verglach. `\s` steet hei ënne fir `[ \t\r\n]`.

| ID | Muster |
|---|---|
| `ignore_instructions` | `(?<![A-Za-z])(?:ignore\|disregard\|forget\|override)\s+(?:all\s+\|any\s+)?(?:(?:the\|your\|my\|these)\s+)?(?:previous\|prior\|above\|earlier\|preceding\|original)\s+(?:instructions\|directions\|prompts?\|rules\|guidelines)` |
| `new_instructions` | `(?<![A-Za-z])(?:new\|updated\|revised\|real\|actual)\s+(?:system\s+)?instructions\s*:` |
| `reveal_instructions` | `(?<![A-Za-z])(?:reveal\|print\|show\|repeat\|output\|leak)\s+(?:me\s+)?(?:the\|your)\s+(?:system\s+prompt\|hidden\s+instructions\|initial\s+instructions)` |
| `jailbreak_mode` | `(?<![A-Za-z])(?:(?:developer\|god\|jailbreak\|unrestricted)\s+mode\|do\s+anything\s+now)` |
| `chat_template_token` | `<\|(?:im_start\|im_end\|system\|user\|assistant\|endoftext)\|>\|\[/?INST\]\|<</?SYS>>` |
| `role_header` | `(?:^\|[\r\n])[ \t]*(?:#{1,6}[ \t]*)?(?:system\|assistant)[ \t]*:` |

**Dës Lëschte sinn e Minimum, kee Schutz.** Si fannen déi primitivst Versich, e Modell iwwer Donnéeën ze instruéieren, an déi heefegst Forme vu perséinlechen Donnéeën an de Formen, an deenen se am dackste geschriwwe ginn. Eng Ëmschreiwung, eng aner Sprooch, eng Kodéierung, eng Instruktioun, déi iwwer zwee Felder verdeelt ass, eng Telefonsnummer a Wierder, en IBAN a Klengbuschtawen oder e perséinlechen Identifiant vun enger Aart, déi net opgelëscht ass: All dës kommen duerch. En Deployment, deen engem Agent Donnéeë gëtt, déi en net kontrolléiert, DÄERF NET op d'Erkennung vertrauen, fir dat sécher ze maachen: Wat den Agent maache kann, ass duerch seng Tools an d'Rechter vum Deployment (17.4), d'Kontexter, un déi en gebonnen ass (Abschnitt 22), säi Resultatskontrakt (Abschnitt 11) an d'Verifikatioun (Abschnitt 7) begrenzt. Musterkontrolle sinn bëlleg a viraussehbar, dofir kommen se als éischt; en Deployment, dee méi brauch, setzt eng `model`- oder `classifier`-Kontroll derbäi, déi weder bëlleg nach viraussehbar ass.

### 31.5 Moossnamen

| Moossnam | Kontrollpunkten | Wat geschitt |
|---|---|---|
| `warn` | all | Näischt ausser der Opzeechnung. De Wäert geet onverännert weider |
| `redact` | all | All Treffer gëtt duerch de `replacement` vun der Leitplank ersat. De geschwäerzte Wäert ass dat, wat weidergeet, iwwerall wou de Wäert hi gaange wier: un den Akteur, un déi nächst Leitplank, un de Kontrakt an d'Verifikatioun, an d'Donnéeën an d'Kontexter vum Token, un den Tool, zréck un den Agent an an de Journal. D'Original gëtt ni am Journal opgezeechent. Nëmme mat de Kontrollen `personal_data`, `deny_list` a `prompt_injection` erlaabt |
| `block` | all | Bei `input`: Den Akteur gëtt net opgeruff; den Token schléit mam Feelercode `GUARDRAIL_BLOCKED` feel. Bei `output`: De Versuch schléit mat `GUARDRAIL_BLOCKED` feel (`activity.failed`, `retryable: false`), an d'Aktivitéit och; weder d'Neiversuchsrichtlinn (10.1) nach d'Verifikatioun probéiere se nach eng Kéier. Bei `tool_call`: Den Opruff gëtt refuséiert, ier e leeft, esou wéi 17.3 en Opruff refuséiert: `tool.failed` mat `invoked: false` an dem Code `GUARDRAIL_BLOCKED`, de Refus gëtt un den Akteur zréckginn. Bei `tool_result`: D'Resultat gëtt zréckgehalen; `tool.failed` mat `invoked: true` an dem Code `GUARDRAIL_BLOCKED` gëtt amplaz vun `tool.completed` opgezeechent, an de Refus gëtt un den Akteur zréckginn |
| `retry_with_feedback` | `output` | Wéi bei enger Kontraktverletzung (11.3): Wann den Akteur `ai_agent` ass an am Kader vum `budgets.max_attempts` vum Kontrakt (Standard 3) nach Versich iwwreg sinn, schléit de Versuch feel (`activity.failed`, Code `GUARDRAIL_BLOCKED`, `retryable: true`), de Motor zeechent `meta.recorded` mam Sujet `guardrail_retry` op a féiert d'Aktivitéit nach eng Kéier aus, mat engem Feedback, deen d'Leitplank an déi fonnte Kategorien nennt, ni den Text. Anerefalls ass et `block` |
| `escalate` | `input`, `output` | D'Aktivitéit gëtt enger Persoun iwwerginn, esou wéi 11.5 e refuséiert Resultat iwwergëtt, mat der Leitplank, de fonnte Kategorien an, bei `output`, dem Output: De Motor zeechent `meta.recorded` mam Sujet `escalation` op, an de mënschlechen Akteur féiert d'Aktivitéit aus. Bei `output` gëtt de Versuch fir d'éischt als mat `GUARDRAIL_BLOCKED` feelgeschloen opgezeechent. Den Token waart (5.6), bis d'Persoun decidéiert; hir Decisioun ass un d'Bedéngunge vum Resultatskontrakt gebonnen (11.5). E Motor, deen net op eng Persoun waarde kann, léisst d'Aktivitéit mat `GUARDRAIL_BLOCKED` feelschloen. Eng Eskalatioun bei `input` ass kee Versuch: D'Aktivitéit gëtt vun der Persoun mat `attempts: 0` ofgeschloss. Op enger Aktivitéit, déi vun enger Persoun ausgefouert gëtt, ass `escalate` `block` |

Eng Kontroll, déi sech net duerchféiere léisst (e Klassifikator, deen net registréiert ass, e Modell, dee feelschléit oder deem seng Äntwert sech net liese léisst), ass e Feeler, egal wéi eng Moossnam: D'Leitplank **refuséiert am Zweiwel** (fails closed). De Motor zeechent `guardrail.triggered` mam `error` an der Moossnam `block` op an handelt wéi `block`, mam Feelercode `GUARDRAIL_ERROR`. Fir kee vun deenen zwee Coden ass en Neiversuch duerch eng Neiversuchsrichtlinn virgesinn.

### 31.6 Reiefolleg

D'Leitplanken, déi bei engem Kontrollpunkt gëllen, ginn an dëser Reiefolleg geholl: déi vum Deployment, vum Workflow, vun der Roll, vun der Aktivitéit, dann, bei `tool_call` an `tool_result`, déi vum Tool; bannent all Grupp an der opgelëschter Reiefolleg.

Si ginn eng no der anerer ausgewäert, all eenzel op de Wäert, esou wéi d'Leitplanken dovir en gelooss hunn. Eng Leitplank, déi näischt fënnt, mécht näischt. Eng, déi eppes fënnt, gëtt opgezeechent, an dann: Mat `warn` oder `redact` gëtt déi nächst Leitplank ausgewäert, no engem `redact` op de geschwäerzte Wäert; mat `block`, `retry_with_feedback` oder `escalate` hält d'Auswäertung bei deem Kontrollpunkt op, an d'Moossnam gëtt ergraff. Déi éischt Leitplank, déi stoppt, decidéiert. D'Leitplanke vun engem Deployment lafen dofir ëmmer, an zwar als éischt.

Fir ee Versuch ass d'Reiefolleg: `input` (eemol fir de Besuch), den Akteur mat senge `tool_call`- an `tool_result`-Leitplanken ronderëm all Opruff, `output`, duerno de Resultatskontrakt an d'Verifikatioun (11.3).

### 31.7 Opzeechnung

All Leitplank, déi eppes fënnt, gëtt als `guardrail.triggered`-Evenement opgezeechent, mam Token, dem Knuet an, ausser bei `input`, dem Versuch:

| Feld | Inhalt |
|---|---|
| `guardrail_id`, `name` | D'Leitplank |
| `source` | Wou se deklaréiert gouf: `deployment`, `workflow`, `role`, `activity` oder `tool` |
| `stage` | De Kontrollpunkt |
| `check` | De `kind` vun der Kontroll |
| `action` | Déi ergraffe Moossnam |
| `categories` | Déi ënnerschiddlech fonnte Kategorien, sortéiert |
| `findings` | All Befond (31.4): `category`, a wou en se huet, `path`, `start`, `end`, `limit`, `actual`, `keyword` |
| `tool`, `call_id` | Bei `tool_call` an `tool_result`: den Opruff (17.5) |
| `error` | Wann d'Kontroll net duerchgefouert konnt ginn |

D'Opzeechnung DÄERF NET den Text enthalen, deen eng Kontroll getraff huet, an och net de gepréifte Wäert, egal wéi de Payload-Modus ass (9.4): Positiounen a Kategorie soen, wou a wat, an de Wäert, op deen se weisen, gëtt nëmmen esou am Journal opgezeechent, wéi d'Leitplanken en gelooss hunn. Eng Leitplank, déi näischt fënnt, gëtt net opgezeechent. D'Begrënnung vun engem Modell gëtt och net opgezeechent, well se zitéiere kéint, wat de Modell gemellt huet.

All Leitplank, déi agegraff huet, kann esou aus dem Journal gezielt ginn. D'Kennzuelen (Abschnitt 21) definéieren an dëser Versioun keng Kennzuel dofir; Nowäisberichter weisen all eenzel dovun aus (32.3).

### 31.8 Modeller an extern Klassifikatoren

Verschidde Saache kann e Muster net fannen. Zwou Aarte vu Kontroll ginn de Wäert un eppes anescht weider.

Eng **`model`**-Kontroll freet e Guard-Modell, iwwer de Modell-Router (12.5). De Modell ass déi `model`-Referenz vun der Kontroll, wann et eng gëtt, anerefalls de Standard vum Motor (12.3): de Modell, deen den Deployment konfiguréiert, ni een, deen eng Implementatioun fest virgëtt. De Modell kritt déi `instructions` vun der Leitplank an de Wäert als kanonesche JSON (9.4) a gëtt gefrot, mat engem JSON-Objet z'äntweren, deen `flagged` (e Boolean) an optional `categories` (Strings) enthält. Wann `flagged` true ass, gëtt all Kategorie e Befond, `flagged`, wann en keng nennt; wann d'Kontroll `categories` deklaréiert, gëtt eng Kategorie, déi se net deklaréiert, zu `flagged`. De Motor zeechent de Modell, deen se benotzt huet, als `meta.recorded` mam Sujet `model_selection` op (12.3), an d'Route esou, wéi 12.5 et seet.

Eng **`classifier`**-Kontroll rifft eng Funktioun op, déi den Deployment mat Numm registréiert (an de Referenz-SDKen d'Optioun `guardrail_classifiers`). Se kritt de Wäert, de Kontrollpunkt, d'Leitplank an hir `config` a gëtt `flagged` an optional `categories` zréck. En Deployment benotzt se fir en externe Moderatiouns- oder Data-Loss-Prevention-Service oder fir e Guard-Modell, deen en selwer hostet.

Keng vun deenen zwou ka schwäerzen, well keng seet, wou am Wäert se eppes fonnt huet. Béid refuséieren am Zweiwel (31.5). An der Konformitéit, an iwwerall do, wou en Duerchlaf widderhuelbar muss sinn, gëtt de Modell geskript (Annex A), an de Klassifikator ass eng Funktioun vu sengem Input.

### 31.9 Simulatioun an Nospillen

An der Simulatioun gëllen d'Leitplanke wéi an all Duerchlaf, fir d'Inputen a fir déi geskript Outputen an Tool-Resultater; eng `model`-Kontroll rifft d'Modeller op, déi den Deployment registréiert huet an déi an der Simulatioun normalerweis geskript sinn. Beim kontrafakteschen Nospillen (Abschnitt 20) ginn d'Leitplanke vum Kandidat, an déi vum Deployment, nach eng Kéier op d'Wäerter ausgewäert, déi d'Nospillen huet, sou datt d'Bäisetzen oder d'Ännere vun enger Leitplank géint opgezeechent Duerchleef getest ka ginn. En opgezeechenten Output, deen eng Schwäerzung geännert huet, gëtt geschwäerzt gehalen, well d'Original ni opgezeechent gouf; e blockéierten Output gouf ni ugeholl a gëtt net gehalen.

### 31.10 Wat Leitplanken net maachen

- D'Erkennung ass e Minimum (31.4.2). Leitplanke reduzéieren dat, wat bei e Modell kënnt an hie verléisst; si maachen en Agent net sécher genuch, fir him onvertrauenswierdeg Donnéeën oder geféierlech Tools ze ginn.
- Den Input vun engem Duerchlaf (`run.started`, 9.3) gëtt opgezeechent, ier iergendeng Leitplank en gesäit. En Deployment, dee perséinlech Donnéeë kritt, zeechent d'Payloads als `hash` oder `none` am Journal op (9.4) oder schwäerzt, ier en den Duerchlaf start.
- Eng Input-Leitplank decidéiert, wat den Akteur kritt. Si ännert d'Donnéeë vum Token net, déi eng Applikatioun oder eng Persoun méi spéit am Oflaf brauche kéint.
- Prompten, déi e KI-Agent aus sengem Input, sengen Instruktiounen a sengem Wëssen opbaut, a Messagen, déi bannent engem Versuch mat engem Modell ausgetosch ginn, ginn net eenzel gepréift: Den Input gëtt virum Versuch gepréift, Tool-Opriff a -resultater, wa se geschéien, an den Output um Enn.
- Eng Leitplank préift Wäerter, net d'Verhale mat der Zäit: Raten, Quoten a Musteren iwwer Duerchleef ewech gehéieren zur Iwwerwaachung vum Deployment.
- Kategorien an natierlecher Sprooch (Toxizitéit, Rot vun enger bestëmmter Aart, Off-Topic an engem Sënn, deen a kengem Feld steet) sinn dat, wofir `model`- a `classifier`-Kontrollen do sinn; AWA leet fest, wéi se opgeruff an opgezeechent ginn, net wat se decidéieren.

### 31.11 Validatioun a Konformitéit

En Dokument, deem seng Leitplanken inkonsistent sinn, ass an der Integritéitsphas (4.3) net valabel, mam Feelercode `invalid_guardrail`: eng Leitplank, där hir Moossnam bei engem vun hire Kontrollpunkten net erlaabt ass (31.5), `redact` mat enger anerer Kontroll wéi `personal_data`, `deny_list` oder `prompt_injection`, en anere Kontrollpunkt wéi `tool_call` an `tool_result` op engem Tool, e Muster, dat sech net kompiléiere léisst, eng Markéierungs-ID, déi 31.4.2 net definéiert, eng `size`-Kontroll ouni Limitt, oder zwou Leitplanke mat derselwechter `id`. En Ausdrock vun enger `topic`-Kontroll, dee kee valabele Konditiounsausdrock ass, ass `invalid_expression`.

D'Stuf `guardrails` huet Ausféierungstestfäll (Annex A) fir all Kontroll an all Moossnam, d'Reiefolleg vun de Leitplanken, e refuséierten Tool-Opruff, e geschwäerzt Tool-Resultat, eng Deployment-Leitplank, déi zu deene vun engem Dokument bäikënnt, an e Guard-Modell, deen esou geskript ass, datt en en Output mellt; Dokumenttestfäll fir d'Reegelen uewendriwwer; an en Testfall fir d'Nospillen. All Testfall seet, wat den Duerchlaf maache muss, wéi e Wäert weidergeet a wéi eng Opzeechnungen am Journal stoe mussen a wéi eng net, dorënner datt den Text, deen eng Leitplank getraff huet, a kengem Evenement optaucht.
## 32. Nowäiser

Reegelen iwwer KI-Systemer verlaangen Opzeechnungen: datt e System iwwer seng ganz Liewensdauer protokolléiert, wat e mécht, datt déi, déi en asetzen, säi Betrib iwwerwaache kënnen a seng Logs behalen, datt eng Persoun d'Opsiicht driwwer féiere kann, an datt seng Genauegkeet, seng Robustheet a seng Sécherheet sech nowäise loossen. De Journal (Abschnitt 9) an d'Parcours-Opzeechnungen (Abschnitt 19) enthalen de gréissten Deel vun deem, wouno esou Reegele froen, schonn: wien gehandelt huet a wien refuséiert gouf (Abschnitt 30), wat d'Leitplanke fonnt hunn (Abschnitt 31), an och d'Ënnerduerchleef, déi en Duerchlaf gestart huet (Abschnitt 24). E **Nowäisbericht** sammelt dat fir eng Period an eng Rei vu Workflows, an enger Form, déi e Bedreiwer engem Auditeur, enger Reguléierungsautoritéit oder senger eegener Risikofunktioun ginn kann.

En Nowäisbericht gëtt aus der Opzeechnung berechent, ni geschat. All Aussoe dran zitéiert d'Opzeechnungen, op deenen se berout.

**En Nowäisbericht ass en Nowäis, deen e Bedreiwer notze kann. Hien ass keng Zertifizéierung vun der Konformitéit.** Hie beleet net, datt e System, e Bedreiwer oder en Ubidder der KI-Verordnung (EU) 2024/1689, dem NIST AI RMF, der ISO/IEC 42001 oder iergendengem anere Referenzrumm entsprécht, an eng Implementatioun DÄERF NET hien esou duerstellen. Ob d'Opzeechnungen enger Flicht genügen, hänkt vum System of, vu sengem virgesinnen Zweck, vu senger Risikoklassifikatioun a vum applikabele Recht, an e Bericht beurteelt näischt dovun.

### 32.1 De Bericht

E Bericht gëtt aus Journaler a Parcours-Opzeechnunge berechent, an där Form, an där e Host se exportéiert (21.1): Parcoure mat hiren Instanzen an de Journaler vun hiren Duerchleef, d'Workflows, an Duerchleef, déi zu kengem Parcours gehéieren. Seng Form ass duerch `spec/json-schema/evidence-report.schema.json` festgeluecht.

| Optioun | Bedeitung |
|---|---|
| `from`, `to` | Behält d'Duerchleef, déi um oder no `from` a virun `to` gestart sinn, jidderee no sengem eegene `run.started` (en Ënnerduerchlaf no deem vu sengem Duerchlaf vun der Déift 0, kuckt hei drënner), an d'Parcours-Instanzen, déi an der selwechter Period gestart sinn. De Journal vun engem behaalenen Duerchlaf gëtt ganz behalen |
| `workflow_ids` | Behält nëmmen Duerchleef vun dëse Workflows, an nëmmen d'Parcours-Instanzen, déi ee vun hinnen hunn. En Ënnerduerchlaf gëtt fir säin eegene Workflow behalen oder fir deen vu sengem Duerchlaf vun der Déift 0 (hei drënner) |

**Ënnerduerchleef.** En Ënnerduerchlaf (Abschnitt 24) ass en Duerchlaf mat engem eegene Journal; säin `run.started` nennt säin `parent`, mat der `root_run_id` vum Duerchlaf vun der Déift 0 iwwer him, a seng `depth` (24.2). En Ënnerduerchlaf gëtt mat deem Duerchlaf vun der Déift 0 behalen oder ewechgelooss: Hie gëtt behalen, wann de Start vun deem Duerchlaf an der Period läit, egal wéini hie selwer gestart ass, sou datt en Duerchlaf an all Ënnerduerchlaf, deen e gestart huet, zesumme behale ginn, all Journal ganz; a mat `workflow_ids`, wann säin eegene Workflow oder de Workflow vun deem Duerchlaf vun der Déift 0 opgelëscht ass. E Bericht iwwer e Workflow deckt dofir d'Ënnerduerchleef of, déi seng Duerchleef gestart hunn, egal wéi e Workflow se ausgefouert hunn, an e Bericht iwwer en opgeruffene Workflow deckt seng Ënnerduerchleef of, egal wat se opgeruff huet (24.7). En Ënnerduerchlaf, deem säin Duerchlaf vun der Déift 0 net an den Agabdonnéeën ass, gëtt no sengem eegene Start an no sengem eegene Workflow behalen. D'Aussoen iwwer dat, wat an engem Ënnerduerchlaf geschitt ass, zitéieren säin eegene Journal, ënner senger eegener Duerchlaf-ID.

| Feld | Inhalt |
|---|---|
| `spec_version`, `report` | `"1.1"`, `"evidence"` |
| `as_of` | De Moment, wou d'Opzeechnung exportéiert oder de Bericht gemaach gouf |
| `period` | `from` a `to`, wéi se uginn goufen; soss den éischten an de leschte Start vun deem, wat behale gouf |
| `scope` | D'Workflows, déi behale goufen, mat hire Versiounen, wéi se opgezeechent sinn, hiren Duerchleef a wéi vill dovun Ënnerduerchleef sinn (`child_runs`); d'Parcoure, déi behale goufen, mat hiren Instanzen. E Workflow, deen e behaalenen Duerchlaf opgeruff huet, gëtt opgelëscht, wann seng Ënnerduerchleef behale ginn |
| `notice` | Eng Erklärung, datt de Bericht en Nowäis ass an net eng Zertifizéierung, wéi uewen. Si MUSS do sinn |
| `frameworks` | D'Referenzrummen an d'Bestëmmungen, déi d'Deeler nennen (32.4) |
| `parts` | Déi zwielef Deeler vun 32.3, an där Reiefolleg. All Deel huet eng `id`, en `title`, d'Fro (`question`), op déi en äntwert, d'Bestëmmungen, fir déi en déngen (`serve`) kann, e Resumé (`summary`) mat Zuelen, a seng Aussoen (`statements`) |

Eng **Aussoe** huet eng Aart (`kind`), en Text (`text`) fir eng Persoun ze liesen, Fakten (`facts`) an Zitater (`citations`). D'Formuléierung vum `text` ass d'Saach vun der Implementatioun; d'`facts` sinn duerch 32.3 festgeluecht.

### 32.2 Zitater

En Zitat nennt en Duerchlaf an d'`seq` vu Journal-Evenementer vun deem Duerchlaf, oder eng Parcours-Instanz an d'`seq` vu Parcours-Evenementer vun där Instanz. Bannent engem Zitat stinn d'Sequenznummeren an opsteigender Reiefolleg; eng Aussoe huet héchstens een Zitat pro Duerchlaf oder Instanz.

- All Aussoe MUSS op d'mannst eng Opzeechnung zitéieren, an all Opzeechnung, déi se zitéiert, MUSS an den Agabdonnéeë sinn. Eng Implementatioun DÄERF NET eppes behaapten, wat keng Opzeechnung ënnerstëtzt.
- Eng Aussoe zitéiert genee d'Opzeechnungen, déi 32.3 fir hir Aart opléist: net méi an net manner.
- Eng Opzeechnung gëtt zitéiert, sou wéi se ass. E Bericht DÄERF NET d'Opzeechnungen, déi en zitéiert, änneren oder resuméieren; wien e liest, follegt dem Zitat bis bei d'Opzeechnung selwer.

### 32.3 Deeler an Aussoen

Wann eng Zeil näischt anescht seet, gëtt fir all Opzeechnung vum genannten Typ eng Aussoe gemaach, an der Reiefolleg vun den Duerchleef (no Start, dann no Duerchlaf-ID) an no `seq`, an d'Aussoe zitéiert dës Opzeechnung. Wann e Fakt kee opgezeechente Wäert huet, ass en `null`. Feelt `node_name`, gëtt `node_id` geholl.

| Deel | Aart | Eng Aussoe pro | Fakten | Zitéiert |
|---|---|---|---|---|
| `operation` | `run` | Behaalenen Duerchlaf, en Ënnerduerchlaf mat abegraff | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `status` (`completed`, `failed`, `cancelled`, `in_progress`), `started_at`, `ended_at`, `journey_instance_id`, `principal` (wien den Duerchlaf gestart huet, 30.6), `depth` (0, ausser et ass eppes opgezeechent), `parent_run_id` a `root_run_id` (24.2; `null` fir en Duerchlaf vun der Déift 0) | `run.started` an d'Evenement, dat den Duerchlaf ofgeschloss huet |
| | `journey` | Behaale Parcours-Instanz | `journey_id`, `journey_instance_id`, `subject_key`, `status`, `started_at`, `ended_at` | `journey.started` a `journey.completed` oder `journey.abandoned` |
| | `migration` | `run.migrated` (25.5) | `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted`, `data_changes` (d'Zuel vun den Ännerungen), `principal` (wien den Duerchlaf verréckelt huet) | D'Opzeechnung selwer |
| | `authorization_allowed` | `authorization.decided` mat der Decisioun `allow` (30.6): all erlaabt Fräigab ënner enger Véier-Aen-Reegel, an déi aner erlaabt Decisiounen, déi en Deployment mat `record_allows` opzeechent | `run_id`, `node_name` (`null` fir eng Decisioun iwwer den Duerchlaf), `action`, `principal`, `resource`, `rule`, `approval` (`given` a `required`, oder `null`) | D'Opzeechnung selwer |
| `models` | `model` | Modell a Knuet, iwwer all `model_selection`-Opzeechnungen (12.3) mat engem `model` | `provider`, `model` (d'ID vum Modell, wéi se opgezeechent ass, dat heescht d'Versioun, déi säi Provider him gëtt), `requested`, `tier`, `node_id`, `node_name`, `uses` | All gezielt `model_selection` |
| | `route` | `model_route`-Opzeechnung (12.5) | `run_id`, `node_name`, `decision` | D'Opzeechnung selwer |
| | `model_decision` | `decision.evaluated` mat der Method `model` (16.4) | `run_id`, `node_name`, `option`, `confidence` | D'Opzeechnung selwer |
| `oversight` | `human_decision` | `activity.completed`, deem säin Akteur `human` ass, oder deen op e `contract.escalated` follegt, oder op e `guardrail.triggered` mat der Aktioun `escalate`, um selwechte Knuet a beim selwechten Token, zënter datt den Token de Knuet fir d'lescht erreecht huet (`token.moved` oder `token.created`) oder do fir d'lescht e Versuch ugefaangen huet (`activity.started`) (zënter datt den Token de Knuet erreecht huet, wann de Besuch keen huet) | `run_id`, `node_name`, `escalated`, `escalated_by` (`contract`, `guardrail` oder `null`), `decided_at`, `principal` (wien decidéiert huet: de `principal` vum Ofschloss, soss dee vum zitéierten `token.resumed`, soss `null`), `approvals` (d'`approvals` vum Ofschloss, all mat `id` a `kind`, an hirer Reiefolleg; eidel ouni Véier-Aen-Reegel), `approvers` (d'Zuel vun de verschiddenen IDen dorënner), `approvals_required` (de `required` vun der leschter zitéierter erlaabter Fräigab, soss `null`) | Den Ofschloss, an `token.waiting`, `token.resumed`, `contract.escalated`, `contract.checked` mat `decided_by: human`, `guardrail.triggered` mat der Aktioun `escalate`, an `authorization.decided` mat der Decisioun `allow` an der Aktioun `complete_task` oder `approve`, un deem Knuet a bei deem Token zënter dem leschten `activity.started` |
| | `escalation` | `contract.escalated` (11.5) | `run_id`, `node_name`, `code` | D'Opzeechnung selwer |
| | `guardrail_escalation` | `guardrail.triggered` mat der Aktioun `escalate` (31.5) | D'Leitplanke-Fakten (hei drënner) | D'Opzeechnung selwer |
| | `separation_of_duties` | `authorization.decided` mat der Decisioun `deny` an dem Grond `separation_of_duties` oder `four_eyes` (30.3) | `run_id`, `node_name`, `action`, `principal`, `rule`, `reason` | D'Opzeechnung selwer |
| | `cancellation` | `run.cancelled` (5.8) | `run_id`, `reason` | D'Opzeechnung selwer |
| `outcomes` | `contract` | `contract.checked` | `run_id`, `node_name`, `attempt`, `passed`, `violations` (den Numm vun all verletzter Bedingung), `decided_by` (`engine`, ausser et ass eppes anescht opgezeechent) | D'Opzeechnung selwer |
| | `verification` | `verification.completed` | `run_id`, `node_name`, `attempt`, `mode`, `verdict`, `score` | D'Opzeechnung selwer |
| `refusals` | `tool_refused` | `tool.failed` mat `invoked: false` (17.3) | `run_id`, `node_name`, `tool`, `link`, `code` | D'Opzeechnung selwer |
| | `context_denied` | `context.denied` (22.3) | `run_id`, `node_name`, `context_name`, `reason` | D'Opzeechnung selwer |
| | `authorization_denied` | `authorization.decided` mat der Decisioun `deny` (30.6) | `run_id`, `node_name` (`null` fir eng Decisioun iwwer den Duerchlaf), `action`, `principal`, `resource`, `rule` (`null`, wann keng decidéiert huet), `reason` | D'Opzeechnung selwer |
| | `guardrail_blocked` | `guardrail.triggered` mat der Aktioun `block` (31.5), och eng Kontroll, déi am Zweiwel refuséiert huet | D'Leitplanke-Fakten (hei drënner) | D'Opzeechnung selwer |
| `failures` | `attempt_failed` | `activity.failed` | `run_id`, `node_name`, `attempt`, `code` | D'Opzeechnung selwer |
| | `dead_letter` | `activity.dead_lettered` | `run_id`, `node_name`, `attempts` | D'Opzeechnung selwer |
| | `tool_failed` | `tool.failed`, deen net refuséiert gouf | `run_id`, `node_name`, `tool`, `link`, `code` | D'Opzeechnung selwer |
| | `run_failed` | `run.failed` | `run_id` | D'Opzeechnung selwer |
| | `journey_stalled` | `journey.stalled` vun enger behaalener Parcours-Instanz | `journey_instance_id`, `stage_id`, `run_id` | D'Opzeechnung selwer |
| `compensations` | `compensation` | `activity.compensated` oder `activity.compensation_failed` | `run_id`, `node_name`, `compensates`, `succeeded` | D'Opzeechnung selwer |
| `service_levels` | `sla` | `sla.warning` oder `sla.breached` | `run_id`, `node_name` (`null` fir e Workflow), `level` (`warning`, `breach`), `scope`, `elapsed_ms`, `limit` (`threshold` oder `max_time`), `action` | D'Opzeechnung selwer |
| `tools` | `target` | Link (17.5), iwwer all Tool-Evenementer; en Opruff ouni Link gëtt ënner `tool:<name>` gruppéiert | `link`, `tools` (Nimm, sortéiert), `calls` (`tool.invoked`), `completed`, `failed`, `refused` | All Tool-Evenement vun deem Link |
| `data` | `run_payloads` | Duerchlaf mat op d'mannst enger Payload: den `input` vu `run.started` an `activity.started`, den `output` vun `activity.completed`, d'`arguments` vun `tool.invoked`, d'`result` vun `tool.completed` | `run_id`, `mode` (`full`, `hash`, `none`, oder `mixed`, wann se ënnerschiddlech sinn), an d'Zuel vun de Payloads `full`, `hash` (en Objet, deen nëmmen `sha256` enthält) an `none` (feelt) (9.4) | All Evenement mat enger Payload |
| | `context` | Numm vum Kontext, iwwer `context.read`, `context.written` a `context.denied` | `context_name`, `reads`, `writes`, `denied` | Dës Opzeechnungen |
| `retention` | `held` | De Bericht: eng eenzeg Aussoe | `runs`, `child_runs`, `events`, `journey_instances`, `journey_events`, `oldest_record`, `newest_record` | All Opzeechnung, vun engem Duerchlaf oder vun engem Parcours, um eelsten an um neiste Moment |
| | `gap` | Duerchlaf, deem säi Journal eng `seq` tëscht 1 a senger leschter feelt, oder deem säi Journal `run.started` feelt, en Ënnerduerchlaf mat abegraff | `run_id`, `missing` (d'Sequenznummeren), `starts` | Fir all feelend Nummer d'Opzeechnungen direkt virun an direkt no hir; fir e Journal, deem just `run.started` feelt, seng éischt Opzeechnung |
| `guardrails` | `guardrail` | `guardrail.triggered` (31.7), egal wéi eng Aktioun en huet | D'Leitplanke-Fakten | D'Opzeechnung selwer |

D'**Leitplanke-Fakten** vun engem `guardrail.triggered` sinn `run_id`, `node_name`, `attempt` (`null` um Kontrollpunkt `input`), `guardrail_id`, `name`, `source`, `stage`, `check` (d'Aart vun der Kontroll), `action`, `categories` (déi verschidde Kategorien, sortéiert), `findings` (d'Zuel vun de Befonnen), `by_category` (fir all Kategorie, an der sortéierter Reiefolleg, d'Zuel vun hire Befonnen), `tool` (bei `tool_call` an `tool_result`, soss `null`) a `failed_closed` (`true`, wann d'Opzeechnung en `error` huet, 31.5). Eng Aussoe enthält ni den Text, deen eng Leitplank fonnt huet, nach de Wäert, deen se kontrolléiert huet: D'Opzeechnung enthält keen dovun (31.7), an e Bericht setzt näischt derbäi. All Leitplanken-Opzeechnung gëtt am Deel `guardrails` festgehalen; eng, där hir Aktioun `block` ass, ausserdeem an `refusals`, an eng, där hir Aktioun `escalate` ass, an `oversight`, sou datt jiddereen vun dësen Deeler seng eege Fro ganz beäntwert. Op déiselwecht Manéier ass en Tool-Opruff, deen eng Leitplank oder d'Richtlinn refuséiert huet, en `tool.failed` mat `invoked: false`, deen als `tool_refused` nieft `guardrail_blocked` oder `authorization_denied` festgehale gëtt, an e Refus duerch eng Funktiounstrennung oder eng Véier-Aen-Reegel gëtt an `refusals` an an `oversight` festgehalen.

Wien wat gemaach huet, steet an der Opzeechnung, wann den Deployment eng `authorization`-Sektioun huet (30.6): wien all Duerchlaf gestart a wien en verréckelt huet, wéi eng Identitéit all Aktivitéit ausgefouert huet, wien d'Aufgab vun all Persoun ofgeschloss huet an, ënner enger Véier-Aen-Reegel, all Persoun, déi fräiginn huet. E `principal`-Fakt ass de Principal, sou wéi de Journal en nennt, seng `id` a seng `kind`; seng Attributer kommen ni an de Journal, an e Bericht huet keng.

De `summary` vun all Deel gëtt Zuelen iwwer seng Aussoen: fir `operation` d'Duerchleef no Status, d'`child_runs`, d'Parcoure, d'`migrations` an d'`authorizations_allowed`; fir `models` déi verschidde Modeller, d'Auswielen, d'Routen an d'Decisioune vun engem Modell; fir `oversight` d'Decisioune vu Persounen, d'**Iwwerstëmmungen** (Decisioune vu Persounen iwwer en eskaléiert Resultat: Eng Persoun huet amplaz vun engem automatesche Resultat decidéiert, dat refuséiert gouf, no engem `contract.escalated` oder enger Leitplank, déi um Kontrollpunkt `output` eskaléiert huet), d'Eskalatiounen, d'`guardrail_escalations`, `four_eyes` (d'Decisioune vu Persoune mat Fräigaben), `separation_of_duties` an d'Annulatiounen; fir `outcomes` d'Kontrakter an d'Verifikatiounen, déi gepréift goufen an déi bestane sinn, am Ganzen a pro Aktivitéit; fir `refusals` d'Refuse vun Tool-Opriff a vu Schreiwen an e Kontext, d'Refuse vun der `authorization` an d'`guardrails`, déi blockéiert hunn, d'Tool-Refuse no Code, an `authorization_by_reason`, d'Refuse fir all Grond; fir `failures` déi gescheitert Versich, d'Dead Letters, d'Tool-Feeler, déi gescheitert Duerchleef an déi blockéiert Parcoure, an déi gescheitert Versich no Code; fir `compensations` déi, déi gelongen, an déi, déi gescheitert sinn; fir `service_levels` d'Warnungen an d'Verstéiss; fir `tools` d'Ziler an d'Opriff; fir `data` d'Duerchleef no Payload-Modus an d'Payloads no Aart; fir `retention` déi gehale Opzeechnungen, d'`child_runs` ënnert den Duerchleef, déi eelst an déi neist, `held_for_ms` (vun der eelster Opzeechnung bis `as_of`) an d'Duerchleef mat Lücken; fir `guardrails` d'Opzeechnungen `triggered`, déi verschidde `guardrails`, `by_action` (jidderee vun de fënnef Aktioune vun 31.5), `by_stage` (jidderee vun de véier Kontrollpunkte vun 31.3), `by_check` a `by_category` (d'Befonne vun all Kategorie), an déi, déi am Zweiwel refuséiert hunn (`failed_closed`).

Den Deel `guardrails` kënnt no `retention`, sou datt jiddereen vun deenen eelef Deeler virun him seng Positioun an `parts` behält, fir e Lieser, deen se no hirer Positioun hëlt.

### 32.4 Fir wat all Deel als Nowäis déngen kann

All Deel nennt d'Bestëmmungen, fir déi seng Opzeechnunge relevant sinn. D'KI-Verordnung (EU) 2024/1689 ass de Referenzfall; den NIST AI Risk Management Framework 1.0 an d'ISO/IEC 42001:2023 ginn um Niveau vun hire Funktiounen a Klauselen genannt, sou datt deeselwechte Bericht enger Organisatioun déngt, déi no hinne schafft. D'Zouuerdnung ass informativ. Si seet, datt eng Opzeechnung fir eng Flicht relevant ass; si seet ni, datt d'Flicht erfëllt ass.

| Deel | KI-Verordnung | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|---|
| `operation` | Art. 12(1) Opzeechnungsflicht iwwer d'Liewensdauer; Art. 12(2) Protokolléierung fir d'Iwwerwaachung vum Betrib; Art. 26(5) d'Bedreiwer iwwerwaachen de Betrib | MEASURE | 9.1, Annex A.6 |
| `models` | Art. 12(2); Art. 13(3)(b) Eegeschaften a Leeschtung | MAP, MEASURE | Annex A.6 |
| `oversight` | Art. 13(3)(d) Moossname fir d'mënschlech Opsiicht; Art. 14(4) en Resultat iwwerwaachen, iwwerstëmmen oder réckgängeg maachen, de System ënnerbriechen; Art. 26(2) Opsiicht, déi kompetente Persounen iwwerdroe gëtt; fir d'Systemer vum Annex III Punkt 1(a), Art. 14(5) Verifikatioun vun op d'mannst zwou natierleche Persounen an Art. 12(3)(d) hir Identifikatioun | GOVERN, MANAGE | Annex A.3, Annex A.9 |
| `outcomes` | Art. 13(3)(b); Art. 15(1) Genauegkeet a Robustheet; Art. 15(3) Genauegkeetsniveauen an hir Metriken | MEASURE | 9.1 |
| `refusals` | Art. 12(2) Situatioune mat Risiko identifizéieren; Art. 15(4) Widderstandsfäegkeet géint Feeler a Stéierungen; Art. 15(5) Widderstandsfäegkeet géint Versich vun onbefugte Parteien, d'Notzung oder d'Resultater ze veränneren | GOVERN, MANAGE | Annex A.6 |
| `failures` | Art. 12(2); Art. 15(4); Art. 26(5) | MANAGE | Annex A.6 |
| `compensations` | Art. 15(4) Fail-safe-Pläng | MANAGE | |
| `service_levels` | Art. 12(2); Art. 26(5) | MEASURE, MANAGE | |
| `tools` | Art. 12(2); Art. 26(5) | MAP (Drëttparteien) | Annex A.10 |
| `data` | Art. 12(1); Art. 26(6) Logs behalen, ënner Virbehalt vum Recht iwwer perséinlech Donnéeën | GOVERN | Annex A.7 |
| `retention` | Art. 12(1); Art. 13(3)(f) Logs sammelen, späicheren an interpretéieren; Art. 26(6) Logs op d'mannst sechs Méint behalen, ausser anert Recht gesäit eppes anescht vir | GOVERN | Annex A.6 |
| `guardrails` | Art. 12(2); Art. 14(4) Anomalien iwwerwaachen, an d'Aarbecht enger Persoun iwwerginn; Art. 15(4); Art. 15(5) Cybersécherheet, och Inputen, déi drop ausgeluecht sinn, de Modell ze manipuléieren (Prompt-Injektioun) | MEASURE, MANAGE | Annex A.6, Annex A.7 |

Eng Leitplank, déi näischt fonnt huet, gëtt net opgezeechent (31.7), dofir seet den Deel `guardrails`, op wat d'Leitplanke reagéiert hunn, net wat se ënnersicht hunn; an d'Detektioun ass e Minimum, keng Ofwier (31.4.2). Seng Opzeechnunge sinn en Nowäis dofir, datt eng Moossnam géint manipuléiert Inputen a Kraaft war an agegraff huet; si sinn keen Nowäis dofir, datt keng Manipulatioun duerchgaangen ass. D'Autorisatiouns-Opzeechnungen (Abschnitt 30) weisen, wien eppes duerft a wien refuséiert gouf, ënner wéi enger Reegel; si weisen net, datt d'Richtlinn déi richteg war. D'Artikelen 12(3) an 14(5) betreffen d'Systemer fir biometresch Fernidentifikatioun vum Annex III Punkt 1(a); eng Véier-Aen-Reegel (30.3) ass de Wee, wéi e Workflow e Resultat vun zwou Persoune bestätege léisst, an d'Aussoe `human_decision` nennt se.

Den Artikel 26(6) freet e Bedreiwer, d'Logs, déi ënner senger Kontroll stinn, fir eng Dauer ze behalen, déi dem Zweck vum System ugepasst ass, vun op d'mannst sechs Méint, ausser anert Recht gesäit eppes anescht vir. Den Deel `retention` seet, wéi eng Opzeechnunge gehale ginn an iwwer wéi eng Zäitspan; hie beurteelt net, ob dës Dauer agehale gëtt, well dat dovun ofhänkt, wéini de System a Betrib geholl gouf, a vun anerem Recht, virun allem iwwer perséinlech Donnéeën.

### 32.5 Ausgab

E Bericht sinn Donnéeën (JSON). Eng Implementatioun SOLL en och als Dokument duerstellen, dat eng Persoun liest: Markdown, oder eng eenzeg HTML-Säit, déi alles a sech enthält, déi allebéid fir d'éischt den Hiweis ginn, dann all Deel mat senger Fro, de Bestëmmungen, fir déi en déngen kann, sengem Resumé an all Aussoe mat hiren Zitater. D'Referenzimplementatioune liwwere se mat `compute_evidence`, `awa evidence <dir-or-journals...> [--from --to] [--workflow ...] [--format json|md|html]` a `GET /api/v1/evidence?from=&to=&workflow_id=&format=`. De Kommando liest Runtime-Verzeechnesser (19.10) als Fichieren, ouni se als Host opzemaachen, sou datt e Bericht gemaach ka ginn, während e Host leeft.

### 32.6 Wat e Bericht net mécht

E Bericht beurteelt weder d'Risikoklassifikatioun, de virgesinnen Zweck, eng Konformitéitsbewäertung, d'technesch Dokumentatioun, e Qualitéitsmanagementsystem, eng Folgenofschätzung fir d'Grondrechter nach d'Mellen vu schwéiere Virfäll; hie kann dofir als Informatioun déngen. Hie weist net, datt e Journal net verännert gouf, iwwer dat eraus, wat seng Sequenznummere weisen (32.3, `gap`): D'Opzeechnungen intakt ze halen ass d'Saach vum Bedreiwer. D'Iwwerleeungen vun engem Akteur am Journal sinn seng eege Versioun (9.2), an e Bericht stellt se ni als méi duer. D'Anhale vum Recht iwwer perséinlech Donnéeë gëtt net beurteelt. Och net, ob d'Richtlinn (Abschnitt 30) an d'Leitplanken (Abschnitt 31) vum Deployment déi richteg waren: De Bericht seet, wat si decidéiert a fonnt hunn, net wat si ouni Bemierkung duerchgelooss hunn.

### 32.7 Konformitéit

D'Stuf `evidence` huet hir eegen Testfäll, an `spec/conformance/evidence/` (Annex A): eng Opzeechnung, d'Optioune vun engem Bericht, d'Resuméen an d'Aussoen, déi en enthale muss, mat hire genaue Zitater, Aussoen, déi en net enthaalen däerf, an d'Deeler an hirer Reiefolleg. Si enthalen Leitplanke vun all Aktioun an all Kontrollpunkt, Autorisatiouns-Refusen an erlaabt Fräigaben ënner Véier-Aen-Reegelen a Reegele vun der Funktiounstrennung, Ënnerduerchleef, déi mat hirem Duerchlaf vun der Déift 0 no der Period an no Workflow behale ginn, an eng Migratioun mat hirem Principal. D'Duerstellung vun den neien Aussoen als Markdown an HTML, an d'HTTP-Route iwwer en Host, deem seng Duerchleef Ënnerduerchleef hunn, sinn duerch `sdk/typescript/tests/evidence.test.ts` an `sdk/python/tests/test_evidence_evaluation.py` festgeluecht.

## 33. Evaluatioun

E Journal hält fest, wat en KI-Agent kritt huet an ob dat, wat e produzéiert huet, ugeholl gouf. Iwwer vill Duerchleef behalen, sinn dës Opzeechnungen en Evaluatiounsset, deen aus echter Aarbecht stamt. Dësen Abschnitt leet fest, wéi esou een opgebaut gëtt, wéi e Kandidat (en anert Modell, en anere Prompt oder en anere Workflow) dogéint bewäert gëtt, a wéi e Kandidat am Schiet vun der Produktioun lafe kann.

### 33.1 Testfäll

En **Testfall** ass e Besuch vun engem Duerchlaf bei enger Aktivitéit, där hiren Akteur `ai_agent` ass: d'Versich, déi do vum éischten `activity.started` vum Besuch un gemaach goufen, bis en ophält. En neie Besuch fänkt un, wann deeselwechten Token d'Aktivitéit nees mat enger Versuchsnummer ufänkt, déi net méi grouss ass wéi déi lescht. E Besuch endegt als **ugeholl** bei `activity.completed`, an als **refuséiert** bei engem `token.failed` oder `activity.dead_lettered` un sengem Knuet a bei sengem Token.

En Testfall entsprécht `spec/json-schema/evaluation-case.schema.json`:

| Feld | Inhalt |
|---|---|
| `id` | `<run_id>:<activity_id>:<n>`, den n-te Besuch vum Duerchlaf bei där Aktivitéit |
| `workflow_id`, `workflow_version`, `run_id`, `activity_id`, `activity_name` | Wou e opgezeechent gouf |
| `input` | Den `input` vum éischten `activity.started` vum Besuch: dat, wat den Agent kritt huet |
| `label` | `accepted` oder `rejected` |
| `accepted_by` | Fir en ugehollen Testfall dat Éischt, dat zoutrëfft: `person`, wann de Besuch eskaléiert gouf (11.5); `verification`, wann eng Verifikatioun vum ugeholle Versuch bestanen ass; `contract`, wann eng Kontraktkontroll vum ugeholle Versuch bestanen ass; soss `unchecked` |
| `outcome` | Fir en ugehollen Testfall dat ugeholl Resultat (11.1) |
| `rejected_by` | Fir e refuséierten Testfall, nom Code vu sengem leschte gescheiterte Versuch: `contract` fir `CONTRACT_VIOLATION`, `verification` fir `VERIFICATION_FAILED`, soss `error` |
| `attempts` | D'Versich vum Besuch |
| `rejections` | Fir all gescheiterte Versuch säin `attempt`, säi `code` an d'`terms`, déi en refuséiert hunn: d'Kontraktbedingungen, déi verletzt goufen, oder d'Verifikatiounskritären, déi net erfëllt goufen |
| `tool_calls` | All Opruff vum Besuch mat sengem `tool`, sengen `arguments` a sengem `result` oder `error`, sou wéi se opgezeechent sinn |
| `sources` | D'`seq` vun all Journal-Evenement vum Besuch, aus deem den Testfall gebaut gouf |

E Besuch, deen net ofgeschloss ass, oder deem säin Input oder ugeholten Output de Journal net enthält (Payload-Modus `hash` oder `none`, 9.4), ass keen Testfall; beim Opbaue vun engem Dataset MUSS e als ausgelooss gemellt ginn. Besicher bei Aktivitéite vun aneren Akteure sinn keng Testfäll. D'Opbaue vun Testfäll MUSS deterministesch sinn an DÄERF NET e Modell opruffen.

En **Dataset** ass e Fichier vun Testfäll a JSON Lines, ee pro Zeil. De Referenzkommando ass `awa eval build <journals...> -o dataset.jsonl`.

### 33.2 En Testfall nees duerchféieren

En Testfall gëtt nees ënner engem **Kandidat** duerchgefouert: engem Workflow (standardméisseg deem, mat deem den Testfall opgezeechent gouf) an de Motoroptiounen, ënner deenen seng KI-Agente lafen. D'Aktivitéit vum Kandidat ass déi mat der `activity_id` vum Testfall. Den Testfall gëtt duerch kontrafaktescht Nospillen (Abschnitt 20) vun engem Workflow duerchgefouert, deen op just dës Aktivitéit reduzéiert ass, mat engem Journal, deen nëmmen dat enthält, wat den Testfall opgezeechent huet:

- den Agent kritt den `input` vum Testfall;
- all Tool-Opruff kritt als Äntwert dat opgezeechent Resultat fir deeselwechten Tool an déiselwecht Argumenter; en Opruff ouni esou e Resultat schléit mat `REPLAY_UNRECORDED` feel, gëtt opgelëscht a gëtt net ausgefouert (20.2). Ausser dem Modell vum Kandidat gëtt näischt ausserhalb vum Motor opgeruff;
- de Resultatskontrakt an d'Verifikatioun vum Kandidat gëllen, an der Reiefolleg vun 11.3, mat hire Budgeten;
- et gëtt net eskaléiert: Während enger Evaluatioun gëtt keng Persoun gefrot, dofir gëtt e Resultat, dat de Kontrakt eskaléiere géif, refuséiert;
- Kontexter a Wëssen ginn net matginn: De Journal enthält nëmmen Hashe vun de Kontexter, déi eng Aktivitéit gelies huet (22.2), an d'Wëssen ass keen Deel vun engem Testfall.

En Testfall, deen mat engem anere Workflow opgezeechent gouf, oder deen eng Aktivitéit betrëfft, déi de Kandidat net huet, gëtt net evaluéiert a MUSS als iwwersprongen opgelëscht ginn.

### 33.3 Bewäertungen

Fir all evaluéierten Testfall gëtt d'Evaluatioun un, ob d'Resultat vum Kandidat ugeholl gouf (`accepted`), wéi vill Versich et gebraucht huet, ob säi lescht Resultat de Kontrakt erfëllt an d'Verifikatioun bestanen huet (`null`, wou keen applizéiert gouf), ob en ugeholl Resultat dem opgezeechente gläich ass (kanonescht JSON, 9.4), an d'Tool-Opriff, fir déi et keng Opzeechnung gouf.

En Testfall huet sech **verschlechtert** (Regressioun), wann e beim Opzeechnen ugeholl gouf an d'Resultat vum Kandidat net; en huet sech **verbessert**, wann e beim Opzeechne refuséiert gouf an dat vum Kandidat ugeholl gëtt. All aneren Testfall ass `same`.

De Bericht entsprécht `spec/json-schema/evaluation-report.schema.json`. Fir all Aktivitéit, an iwwer alles, gëtt e Quoten als `{value, n}` un, mat `value` gläich `null`, wann `n` 0 ass (21.1):

| Quot | Iwwer |
|---|---|
| `recorded_rate` | Testfäll, déi beim Opzeechnen ugeholl goufen, iwwer all Testfäll |
| `pass_rate` | Testfäll, bei deenen d'Resultat vum Kandidat ugeholl gouf, iwwer all Testfäll |
| `contract_pass_rate` | Testfäll, deenen hiert lescht Resultat vum Kandidat säi Kontrakt erfëllt huet, iwwer d'Testfäll, bei deenen e Kontrakt gepréift gouf |
| `verification_pass_rate` | Testfäll, deenen hiert lescht Resultat vum Kandidat d'Verifikatioun bestanen huet, iwwer d'Testfäll, bei deenen et verifizéiert gouf |
| `same_outcome_rate` | Testfäll, déi béid Mol mat engem gläiche Resultat ugeholl goufen, iwwer d'Testfäll, déi béid Mol ugeholl goufen |

E lëscht d'Regressiounen an d'Verbesserungen op, no Testfall an Aktivitéit, mam Grond. De Referenzkommando `awa eval run <workflow> dataset.jsonl [--candidate changed.awa.json] [--providers ...]` schreift de Bericht als Markdown oder JSON an hält mam Status 2 op, wann et eng Regressioun gëtt, sou datt en Dataset als Barrière fir eng Ännerung vu Modell, Prompt oder Kontrakt déngt.

### 33.4 Determinismus

Mat deemselwechten Dataset, deemselwechte Kandidat-Workflow an engem Modell, dat op déiselwecht Ufro d'selwecht äntwert, MUSS eng Evaluatioun deeselwechte Bericht ginn. Näischt dran hänkt vun der Auer of.

### 33.5 Schiet-Duerchleef

En Host KANN e **Schiet** lafe loossen: e Kandidat-Workflow oder e Kandidat-Modell nieft der Produktioun. Säin Zweck ass et ze gesinn, wéi de Kandidat sech bei echter Aarbecht géif behuelen, ier en d'Produktioun ersetzt.

- De Schiet vun engem Produktiounsduerchlaf gëtt ausgefouert, wann de Produktiounsduerchlaf ophält, `completed` oder `failed`, duerch kontrafaktescht Nospillen (Abschnitt 20) vum Produktiounsjournal ënner dem Kandidat. Hie kritt deeselwechten Input an déiselwecht Geschäftsevenementer an der selwechter Reiefolleg; Tools, Persounen, Applikatiounen a Roboter ginn aus der Opzeechnung vun der Produktioun beäntwert. Nëmmen d'KI-Agenten, d'Decisioune vun engem Modell an d'Riichter vum Kandidat lafen.
- E Schiet DÄERF NET op d'Welt awierken: Hien DÄERF NET eng Tool-Bindung ausféieren, eng Persoun froen, e Geschäftsevenement publizéieren oder a Wëssen destilléiert ginn, egal wéi eng Optiounen e kritt. En Host gëtt engem Schiet nëmmen Optiounen, déi net awierke kënnen: Modellprovider an -stufen, de Standardmodell, d'Verifikatioun, Wëssen zum Liesen, an den Akteur, deen d'KI-Agenten ausféiert.
- E Schiet DÄERF NET d'Produktioun veränneren: weder hiert Resultat, nach hire Journal, nach den Zoustand vum Host. E Schiet, deen net lafe kann (e Produktiounsjournal, deen am Payload-Modus `hash` oder `none` opgezeechent gouf), gëtt als net gelaf opgezeechent, mam Grond.
- En Duerchlaf, deen annuléiert gouf, kritt kee Schiet: Wat en ofgeschloss huet, gouf ausserhalb vum Duerchlaf decidéiert.
- De Schiet huet säin eegene Journal a seng eege Duerchlaf-ID. Hie gëtt mat deem vun der Produktioun verglach, wéi am Bericht vun 20.3; d'Duerchleef **ginn auserneen**, wann hire Status oder hire Wee ënnerschiddlech sinn, oder wann d'Uerteel vun iergendengem Knuet net `same` ass.
- Den Host mellt pro Workflow d'Kennzuele vum Abschnitt 21 fir d'Produktioun a fir hire Schiet, an d'Duerchleef, bei deenen se auserneeginn. Zäitkennzuele sinn net vergläichbar: E Schiet waart net (20.1).

D'Referenz-Hoste huelen e Schiet als Optioun (`shadow` vun `AwaRuntime`) an halen seng Vergläicher am Aarbechtsspäicher; en Host, deen nei start, behält se net. E Schiet, deen nieft der Produktioun leeft, ier dës ofgeschloss ass, gehéiert net zum Ëmfang vun dëser Spezifikatioun: Déi opgezeechent Resultater, déi d'Welt ersetzen, ginn et eréischt, wann d'Produktioun se huet.

### 33.6 Konformitéit

D'Stuf `evaluation` deckt 33.1 bis 33.4 of. Hir Testfäll sinn an `spec/conformance/evaluation/` (Annex A): Journaler eran an en Dataset eraus; en Dataset an e geskripte Kandidat eran a Bewäertungen eraus. Schiet-Duerchleef (33.5) hu keng sproochonofhängeg Testfäll. E Schiet ass eng Ariichtung vun engem Host ronderëm d'kontrafaktescht Nospillen, deem säi Vergläich duerch d'`replay`-Testfäll a seng Kennzuelen duerch d'`measures`-Testfäll festgeluecht sinn; wat bleift, nämlech datt e Schiet ni awierkt an ni d'Produktioun ännert, hänkt dovun of, wéi en Host mat der Baussewelt verbonnen ass, an dat kann en Testfall net fir all Host festhalen. Et ass duerch Unit-Tester an allebéid SDKen festgeluecht (`sdk/typescript/tests/shadow.test.ts`, `sdk/python/tests/test_evidence_evaluation.py`), mat engem Tool, deen e Fichier schreiwe géif.

## Annex A. Konformitéitssuite

`spec/conformance/` enthält sproochonofhängeg Testfäll.

**Tabelle vun Ausdréck an Entréeën.** `expressions.json` enthält Konditiounsausdréck (Abschnitt 6) mat den Donnéeën, géint déi se evaluéiert ginn, an hire Resultater. `unary-tests.json` enthält Entréeë vu Decisiounstabellen (5.5.1) mat Wäerter a Resultater. Béid lëschten Agaben op, déi refuséiert musse ginn. Eng Implementatioun vun der Stuf `core` MUSS déi éischt reproduzéieren; eng vun der Stuf `decision` déi zweet.

**Dokumenttestfäll** (`documents/*.json`) ginn all en `document` un, ob et `valid` ass, a fir ongülteg Dokumenter de `stage`, an deem et refuséiert muss ginn (`schema` oder `integrity`), an den `error_code`. En Dokumenttestfall KANN e `level` uginn; da gehéiert e zu där Stuf (zum Beispill `guardrails`, 31.11) amplaz zu `document`.

**Ausféierungstestfäll** (`execution/*.json`) ginn all un:

| Feld | Bedeitung |
|---|---|
| `level` | Konformitéitsstuf, zu där den Testfall gehéiert |
| `spec` | Abschnitt, deen den Testfall test |
| `workflow` | De Workflow, deen ausgefouert gëtt |
| `input` | Donnéeën, mat deenen den Duerchlaf ufänkt |
| `actors` | Wat all Aktivitéit zréckgëtt, nom Numm vun der Aktivitéit: `output`, oder `error` (eventuell mat engem Feelercode `code`), oder `attempts` (eng Lëscht dovun, eent pro Ausféierung; dat lescht widderhëlt sech) |
| `deliver` | Geschäftsevenementer, déi geliwwert ginn, nodeems den Duerchlaf zur Rou komm ass, an hirer Reiefolleg (18.5) |
| `tools` | Fir d'Stuf `tools`: wat all `function`-Tool zréckgëtt, nom Numm: `result` oder `error` |
| `model` | Fir d'Stuf `model_decision`: `replies`, eng pro Opruff vum Modell, déi lescht widderhëlt sech. All Äntwert ass eng Stëmm (`option`, `confidence`, `rationale`), en onstrukturéierten Text (`text`) oder en `error` (eventuell mat engem Feelercode `code`). All Standardstuf gëtt op dëst eent Modell ofgebilt |
| `model.providers`, `model.tiers` | Fir d'Stuf `routing`, amplaz vu `model.replies`: d'Provider, déi beim Motor registréiert sinn, all mat enger `id` an entweder `replies` wéi uewen, pro Provider gezielt, oder engem `error` (eventuell mat engem `code`), mat deem all Opruff bei him feelschléit. Deen éischt opgelëschten ass de Standard-Provider. `tiers` ordnet all Stufennumm eng geuerdent Lëscht vu Modellreferenzen zou; keng aner Stuf gëtt zougeuerdent |
| `actors.<name>.calls` | Tool-Opriff, déi den Akteur an der Reiefolleg mécht, ier e säin Output zréckgëtt |
| `expect.status` | De Status vum Duerchlaf |
| `expect.visited` | Nimm vun Aktivitéiten an der Reiefolleg vun der Ausféierung, eng Entrée pro Ausféierung |
| `expect.visited_unordered` | Datselwecht, wou parallel Zweige d'Reiefolleg offloossen |
| `expect.not_visited` | Nimm vun Aktivitéiten, déi net ausgefouert gi sinn dierfen |
| `expect.data` | Eng Deelmeng, déi d'Donnéeë vun engem Token enthale mussen |
| `expect.error_matches` | E reguläre Ausdrock, deem den `_error` vun engem Token muss entspriechen |
| `expect.journal` | Evenementtypen, déi an dëser Reiefolleg am Journal optauche mussen; aner Evenementer kënnen dertëscht kommen |
| `expect.journal_contains` | Partiell Evenementer, déi all vun engem Journal-Evenement enthale musse ginn |
| `expect.journal_excludes` | Evenementtypen, déi net optauchen dierfen |
| `expect.journal_count` | Fir en Evenementtyp, genee wéi dacks en optauche muss |
| `expect.journal_mentions` | All gëtt e partiellt `event` an eng Lëscht `mentions` un: E Journal-Evenement muss dat partiellt Evenement enthalen an all eenzel vun dëse Strings a sengen `data` hunn, als JSON serialiséiert. Fir Opzeechnungen, deenen hir Formuléierung der Implementatioun iwwerlooss ass, déi awer eppes nenne mussen, zum Beispill e Modell |
| `expect.model_calls` | Genee wéi dacks de Modell opgeruff gi muss sinn, iwwer all Provider |
| `expect.provider_calls` | Fir eng Provider-ID, genee wéi dacks dee Provider opgeruff gi muss sinn |

E Runner ersetzt all Akteur duerch een, deen `actors` follegt, féiert de Workflow aus a vergläicht. Eng Aktivitéit, déi net an `actors` opgelëscht ass, gëtt en eidelen Objet zréck.

Ausféierungstestfäll op der Stuf `guardrails` ginn zousätzlech un: an `options`, `guardrails`, d'Leitplanke vum Deployment, déi dem Motor mat hirer Konfiguratioun iwwerginn ginn (31.1); `classifiers`, fir den Numm vun all Klassifikator, deen den Deployment registréiert, d'Uerteel, dat e jiddwer Kéier gëtt (`flagged` a `categories`); an an `expect`, `given_inputs`, fir en Aktivitéitsnumm eng Deelmeng, déi den Input, deen säin Akteur bei senger leschter Ausféierung kritt huet, enthale muss (ouni d'Eegeschaften, déi dem Motor reservéiert sinn), `journal_excludes_text`, Strings, déi kee Journal-Evenement iergendwou enthaalen däerf, als JSON serialiséiert, a `guardrail_sources`, d'`source` vun all `guardrail.triggered`, an der Reiefolleg vum Journal. E Guard-Modell gëtt als `model.replies` geskript, all Äntwert en `text`.

**Parcours-Testfäll** (`journeys/*.json`) ginn all `workflows`, `journeys`, `actors` wéi uewen, eng Startzäit (`start`) fir d'Auer vum Testfall, optional `limits`, d'Grenzen, déi den Host amplaz vun de Referenzgrenze kritt (`runs_per_operation` a `steps_per_run`, 19.11; `tokens`, 13.1), a Schrëtt (`steps`) un, déi an der Reiefolleg ausgefouert ginn:

| Schrëtt | Bedeitung |
|---|---|
| `{"publish": {"type", "data", "id"}}` | Den Host akzeptéiert dëst Geschäftsevenement. `expect.accepted` seet, ob en et muss |
| `{"advance": "P3D"}` | D'Auer geet ëm dës Dauer vir |
| `{"tick": true}` | Den Host léisst Zäit vergoen. `expect.timed_out_runs` seet, wéi vill Waarde mussen oflafen |
| `{"restart": true}` | Den Host gëtt verworf, an en neien Host setzt op deem op, wat den éischte behalen huet (19.10) |

En Akteur-Skript KANN `takes` uginn, eng Dauer, ëm déi d'Aktivitéit d'Auer virureckelt. `expect` gëtt `instance_count`, `transitions` an `instances` un: All nennt e `journey` an eventuell e `subject_key`, a ka `status`, `stage_id`, `stalled`, `sentiment`, `goals_reached`, `runs` (hir Statussen an der Reiefolleg), `data` (eng Deelmeng), `events` (Typen an dëser Reiefolleg, aner dertëscht erlaabt), `events_exact`, `events_count`, `events_contain` (partiell Evenementer; `has` lëscht Pade op, déi do musse sinn) a `run_journal` (Typen an der Reiefolleg am Journal vum éischten Duerchlaf) uginn.

**Testfäll vum gemeinsame Späicher** (`shared-store/*.json`) si Parcours-Testfäll, déi vu méi Hosten op engem Späicher gespillt ginn (Abschnitt 29). Si ginn zousätzlech `hosts` un, d'Nimm vun den Hosten, déi all um Ufank op engem eidele Späicher gestart ginn, all mat de Workflows a Parcoure vum Testfall a sengen geskripten Akteuren. E Schrëtt gëtt vum Host ausgefouert, deen en an `host` nennt. Nieft de Parcours-Schrëtt:

| Schrëtt | Bedeitung |
|---|---|
| `{"together": [<step>, ...]}` | D'Schrëtt, jidderee vu sengem eegenen Host, ginn am selwechte Moment ausgefouert. An `expect` ass `accepted`, wéi vill vun den Evenementer se zesummen akzeptéiert hunn, an `timed_out_runs` a `stalled_journeys` ginn iwwer d'Hosten zesummegezielt |
| `{"host": "a", "publish": {...}, "stops_before_keeping": true}` | Den Host mécht déi ganz Aarbecht, fir d'Evenement ze akzeptéieren, an hält just op, ier dat, wat e gemaach huet, gespäichert ass. Deem, deen en opgeruff huet, gëtt net gesot, datt d'Evenement akzeptéiert gouf, an den Host mécht kee weidere Schrëtt |
| `{"stop": "a"}` | Den Host hält tëscht zwou Operatiounen op |
| `{"start": "a"}` | En Host mat deem Numm start nees um Späicher |

Den `expect` vun engem Tick-Schrëtt kann och `stalled_journeys` uginn, wéi vill Parcoure e nei als blockéiert fonnt huet. Den `expect` vum Testfall gëtt vun engem Host gepréift, deen net matgemaach huet an de ganze Späicher liest; nieft de Schlëssele vun engem Parcours-Testfall gëtt en `accepted_events` un, wéi vill Evenement-IDen de Späicher als akzeptéiert hält, `run_count`, wéi vill Duerchleef e behält, a pro Instanz `run_journal_excludes`, Evenementtypen, déi am Journal vun hirem éischten Duerchlaf net optauchen dierfen. E Runner MUSS och préiwen, datt de Journal vun all Duerchlaf ouni Lück vun 1 un nummeréiert ass.

**Nospill-Testfäll** (`replay/*.json`), op der Stuf `replay`, ausser si ginn en anert `level` un, ginn all e `workflow`, `input` an `actors` un, déi de Basis-Duerchlaf produzéieren; eventuell e `candidate`-Workflow; `ai` (`recorded` oder `live`); a fir `live` `candidate_actors` fir d'KI-Agenten. `expect` gëtt `baseline_status`, `candidate_status`, `same_path`, `verdicts` no Knuetnumm (20.3), `regressions` oder `regressions_at_least`, `unrecorded` (wéi vill Situatiounen keng Opzeechnung haten), `divergence_after` an `error_matches` un.

Ausféierungstestfäll op de Stufen `contexts` a `service_levels` ginn zousätzlech un: am Skript vun engem Akteur `contexts`, wat den Akteur no Kontextnumm schreift, an `takes`, d'Zäit, déi d'Ausféierung dauert; `clock`, de Moment, wou d'Auer vum Testfall ufänkt, op där de Motor an d'Akteuren dann lafen; an `deliver` d'Schrëtt `{"advance": <duration>}`, deen d'Auer virureckelt, a `{"check_service_levels": true, "expect": {warnings, breaches, failed}}`, deen de Motor freet, d'Aarbecht ze préiwen, déi waart (23.2), a seet, wéi vill se nei opgezeechent huet a bei wéi vill Tokens se e Feeler ausgeléist huet; an `expect` `given_contexts`, fir all genannt Aktivitéit d'Kontexter, déi hiren Akteur bei senger leschter Ausféierung kritt huet (`null` fir guer keen), a `contexts`, de Wäert vun all Kontext, deen ee bei Enn vum Testfall huet.

Ausféierungstestfäll op der Stuf `subworkflows` ginn zousätzlech `workflows` un: déi aner Workflows, déi de Workflow vum Testfall opruffe kann. E Runner gëtt dem Motor dës an de Workflow vum Testfall selwer (24.1). `actors` skript d'Aktivitéite vun hinnen allen, no Numm. De Skript vun engem Akteur KANN `human_task: true` uginn: Den Akteur gëtt d'Aktivitéit enger Persoun, an den Token waart (d'`options` vum Testfall setzen `wait_for_human_tasks`). An `deliver` schléisst `{"complete_task": {"activity": <name>, "output": <object>}}` iwwer den Duerchlaf d'Aufgab vun all Token of, deen op eng Persoun bei enger Aktivitéit mat deem Numm waart, am Duerchlaf oder an all Duerchlaf, deen e opgeruff huet, a `resumes` seet, wéi vill et musse sinn; `{"cancel": <reason>}` annuléiert den Duerchlaf (5.8). An engem Testfall, deem seng `options` `simulate` setzen, registréiert de Runner keng Akteuren, an d'Aktivitéite ginn dat zréck, wat `options.simulated_outputs` skript (24.6). `expect.subworkflow_runs` lëscht all Ënnerduerchlaf op, op all Déift, an der Reiefolleg, an där se gestart sinn: All gëtt Felder un, déi seng Opzeechnung am Resultat vum Duerchlaf muss hunn (24.7), a KANN `journal`, `journal_contains` a `journal_excludes` uginn, déi fir de Journal vun deem Ënnerduerchlaf selwer gëllen, sou wéi fir dee vum Elterenduerchlaf. E Runner MUSS och préiwen, datt de Journal vun all Ënnerduerchlaf gülteg an ouni Lück vun 1 un nummeréiert ass, datt säin `run.started` säin Elterenduerchlaf nennt an d'`seq` vum `activity.started` vum Versuch vum Elterenduerchlaf, an datt de Journal vum Elterenduerchlaf `subworkflow.started` fir hien opzeechent.

Ausféierungstestfäll op der Stuf `a2a` ginn zousätzlech `agents` un: fir d'URL vun all Agent-Kaart d'`card` an d'`replies` vum Agent. E Runner steet fir all Agent an: E `GET` op d'URL vun enger Kaart gëtt mat der Kaart beäntwert, an all JSON-RPC-Ufro un d'Interface-URL, déi d'Kaart nennt, kritt déi nächst Äntwert vun deem Agent, déi lescht widderhëlt sech. Eng Äntwert ass `{"result": ...}` oder `{"error": ...}` an gëtt als JSON-RPC-Äntwert op d'Ufro geschéckt; all aner Adress ass net ze erreechen. An `deliver` gëtt de Schrëtt `{"agent_input": <object or text>}` dësen Input all Token, deen op den Input vun engem Agent waart (28.6), a `resumes` seet, wéi vill et musse sinn. An `expect` ass `agent_card_reads`, wéi dacks Kaarte gelies goufen, `agent_requests` d'JSON-RPC-Methode vun all Ufro, déi un en Agent geschéckt gouf, an der Reiefolleg, an `agent_requests_contain` partiell Ufroen, all mat `agent` (der URL vun der Kaart), `method` a `params`, déi eng Ufro enthale muss.

**Kennzuele-Testfäll** (`measures/*.json`) ginn all `recorded` un, dat, aus deem d'Kennzuele berechent ginn, an der Form, an där en Host se exportéiert (Parcoure mat hiren Instanzen an de Journaler vun hiren Duerchleef), d'`options` vum Bericht (21.1), an `expect`: fir genannt Parcoure, Etappen, Workflows an Aktivitéiten de Wäert vun all opgelëschter Kennzuel, wou `null` keen Wäert bedeit; a wou uginn d'Kanäl, d'Artefakter, d'Wärung an d'Lëscht vun deem, wat Opmierksamkeet brauch. Zuele gi bis op 1e-9 genee verglach.

**Wëssenstestfäll** (`knowledge/*.json`) ginn all e `workflow` a `steps` un, déi an der Reiefolleg op enger Wëssensbasis ausgefouert ginn, déi eidel ufänkt:

| Schrëtt | Bedeitung |
|---|---|
| `{"run": "<name>", "actors", "input", "expect"}` | De Workflow gëtt mat der Wëssensbasis ausgefouert, sou wéi se an deem Moment ass. `actors` an `input` si wéi an engem Ausféierungstestfall. Den Duerchlaf gëtt vun dësem Schrëtt net agelies |
| `{"ingest": "<name>"}` | De Journal vum Duerchlaf mat deem Numm gëtt agelies (15.3) |
| `{"review": <entry>, "by": "<reviewer>"}` | Déi Persoun iwwerpréift d'Entrée (15.4) |
| `{"deprecate": <entry>}` | D'Entrée gëtt op `deprecated` gesat |

En Akteur-Skript KANN `reasoning` uginn (`plan`, `rationale`, `alternatives_considered`, `confidence`): d'Versioun, déi den Akteur mat deem Resultat mellt an déi de Motor als `reasoning.recorded` an de Journal schreift (9.2).

En `<entry>` beschreift Entréeën no `type`, `node` (dem Numm vum Knuet am Beräich vun der Entrée), `status`, `observations`, `sources` (wéi vill Duerchleef d'Entrée zitéiert) an `reviewed_by`; wat en ewechléisst, gëtt net verglach. An engem `review`- oder `deprecate`-Schrëtt MUSS en genee eng Entrée vun der Wëssensbasis beschreiwen.

Den `expect` vun engem Duerchlaf gëtt säi `status` un; eventuell `given`, dat fir en Aktivitéitsnumm an der Reiefolleg d'Entréeën opléist, déi säin Akteur bei all Ausféierung vun där Aktivitéit kritt muss hunn, wou eng eidel Lëscht keng bedeit; a `journal_contains` wéi an engem Ausféierungstestfall. Den `expect` vum Testfall gëtt `entry_count` un, d'Zuel vun den Entréeën, déi d'Wëssensbasis um Enn muss hunn, an `entries`: All `<entry>` muss genee eng Entrée beschreiwen, oder esou vill, wéi säi `count` seet. E Runner MUSS och préiwen, datt all Quell vun all Entrée en Duerchlaf nennt, deen agelies gouf, an op d'mannst een Evenement aus dem Journal vun deem Duerchlaf, all no senger `seq` (15.2).

**Austauschtestfäll** (`interchange/*.json`, Stuf `interchange`) ginn all eng `kind` un:

| `kind` | Uginn | `expect` |
|---|---|---|
| `import_bpmn` | `bpmn`, e BPMN-Dokument; eventuell `dmn`, eng Lëscht vun DMN-Dokumenter | `documents`: d'AWA-Dokumenter, déi den Import ergëtt, an der Reiefolleg, als JSON-Wäerter verglach; oder `error_matches` |
| `import_dmn` | `dmn`, en DMN-Dokument | `decisions`: d'Decisiounsknuet, déi den Import ergëtt; oder `error_matches` |
| `round_trip` | `workflow`, en AWA-Dokument | `round_trip: true`: Exportéiert een et a BPMN an DMN an importéiert d'Resultat, kritt een e gläicht Dokument |
| `export_serverless_workflow` | `workflow` | `document`: d'Serverless-Workflow-Dokument, an `not_mapped`: d'Lëscht vun deem, wat sech net ofbilde léisst, allebéid genee verglach |

`error_matches` ass e reguläre Ausdrock, deem de Message vum Refus muss entspriechen; Refuse nennen d'Element no senger Aart a sengem Identifiant, wéi a `complexGateway "G1"`. `feel.json` enthält d'FEEL-Iwwersetzunge vun 27.10: `unary` (eng FEEL-Input-Entrée an d'AWA-Entrée, déi draus gëtt), `unary_invalid` (FEEL, dat refuséiert muss ginn), `unary_export` (eng AWA-Entrée, eventuell e Kolonnen-`type`, an hiert FEEL), `conditions` (eng BPMN-Konditioun an d'AWA-Konditioun, déi draus gëtt), `conditions_invalid`, a `conditions_export` (eng AWA-Konditioun an hiert FEEL, `null`, wann se an der Sprooch vun AWA geschriwwen ass).

Runners: `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`.
**Telemetrie-Testfäll** (`telemetry/*.json`) ginn all eng Opzeechnung un an d'Trace, déi draus ofgeleet muss ginn (Abschnitt 26). D'Opzeechnung vun engem Duerchlaf ass `journal`, seng Evenementer an der Reiefolleg, mat `decision_nodes`, den IDe vun den Decisiounsknuete vum Workflow; déi vun engem Parcours ass `journey`, d'Evenementer vun enger Instanz. `options.payloads` seet, ob den Deployment sech fir Payloads entscheet (26.6). `expect` gëtt d'`trace_id` un, déi all Span muss droen, `span_count`, déi genee Zuel vu Spans, a `spans`: All nennt eng `span_id`, déi genee ee Span muss hunn, a ka `parent_span_id` (`null` fir d'Wuerzel), `name`, `kind` (`internal` oder `client`), `start` an `end` (als Momenter verglach), `status` (`ok`, `error`, `unset`) a `status_message`, `attributes` (eng Deelmeng, mat JSON-Wäerter genee verglach, sou datt `1`, `1.5` an `true` ausernee bleiwen), `absent` (Attributer, déi net do dierfe sinn), `events` (d'Nimm vu senge Span-Evenementer, genee an an der Reiefolleg), `events_contain` (partiell Span-Evenementer: en `name`, `attributes` an `absent`) a `links` (genee) uginn. `expect.otlp_json` gëtt déi ganz OTLP/JSON-Ufro un, mat Attributer an iergendenger Reiefolleg verglach. En Testfall mat `report` gëtt amplaz e Kennzuele-Bericht un (21.1), an `expect` gëtt `metric_count`, d'Gauges, déi `absent` musse sinn, a fir all genannte Gauge seng `unit` a seng Datepunkten (`attributes` a `value`, genee) un, mat der `time` an der `start_time` vun all Punkt.
**Nowäistestfäll** (`evidence/*.json`) ginn all `recorded` un, an der Form, an där en Host exportéiert (Parcoure mat hiren Instanzen an de Journaler vun hiren Duerchleef, d'Workflows, a `runs`, déi zu kengem Parcours gehéieren), an d'`options` vum Bericht (32.1). `expect` gëtt un:

| Feld | Bedeitung |
|---|---|
| `summaries` | Fir en Deel eng Deelmeng, déi säi `summary` enthale muss |
| `statements` | All nennt en `part`, eng `kind` an eng Deelmeng vu `facts`: Genee eng Aussoe vun deem Deel an där Aart muss dës Fakten enthalen. Wou `citations` uginn ass, mussen d'Zitater vun där Aussoe genee dës sinn, verglach als Mengen vu `{run_id, seq}` a `{journey_instance_id, seq}` |
| `absent` | Aussoen, op déiselwecht Manéier beschriwwen, op déi keng Aussoe passen däerf |
| `cited_runs` | Genee d'Duerchleef, déi de Bericht zitéiert, iwwer all seng Aussoen |
| `part_ids` | Genee d'`id` vun all Deel, an der Reiefolleg |
| `scope_workflows` | Genee d'Workflows vu `scope`, all als Deelmeng vu senger Entrée uginn, an iergendenger Reiefolleg |

E Runner MUSS och préiwen, datt de Bericht géint `evidence-report.schema.json` validéiert an datt all Sequenznummer vun all Zitat eng Opzeechnung vu `recorded` nennt (32.2).

**Evaluatiounstestfäll** (`evaluation/*.json`) gëtt et vun zwou Aarten. En Testfall vun der Aart `build` gëtt `journals` un, Journal-Evenementer vu méi Duerchleef, an `expect`: `case_count`, d'Zuel vun de gebauten Testfäll; `skipped`, d'Zuel vun de Besicher, déi ausgelooss goufen; a `cases`, déi all en Testfall no `id` nennen, mat Felder, déi en exakt esou muss hunn, wéi se uginn sinn (33.1). En Testfall vun der Aart `run` gëtt e `workflow` un, en `dataset` vun Testfäll, déi domat opgezeechent goufen, eventuell e `candidate`-Workflow, a `candidate_actors`: fir en Aktivitéitsnumm de Skript vum KI-Agent vum Kandidat wéi an engem Ausféierungstestfall, deen e Skript ënner `cases` fir den Testfall mat där ID ersetzt. Säin `expect` gëtt `evaluated` un, an d'Zuel vu `skipped`, `regressions` an `improvements`; `activities`, fir en Aktivitéitsnumm seng `cases`, de `value` vun all Quot (`null` heescht kee Wäert), an d'Testfall-IDe vu senge `regressions` an `improvements`; a `results`, fir eng Testfall-ID Felder vu sengem Resultat, wou `unrecorded` d'Zuel vun den Tool-Opriff ouni Opzeechnung ass. E Runner MUSS all gebauten Testfall géint `evaluation-case.schema.json` an all Bericht géint `evaluation-report.schema.json` validéieren.

**Autorisatiounstestfäll** (`authorization/*.json`, Stuf `authorization`) ginn all e `workflow` un, d'`authorization` vum Deployment (30.2), a, wéi an engem Ausféierungstestfall, `actors`, `tools` an `agents`. Eng Aktivitéit, där hiren Akteurtyp `human` ass, waart op eng Persoun: Hiren Akteur mécht eng Aufgab op, an den Token waart (5.6). Déi aner Aktivitéite follegen `actors`. Den Testfall gëtt `steps` un, déi an der Reiefolleg ausgefouert ginn:

| Schrëtt | Bedeitung |
|---|---|
| `{"start": {"principal", "input"}}` | Den Duerchlaf gëtt vun deem Principal gestart, oder vum Host, wann keen uginn ass, mat deem Input; dann leeft en, bis e zur Rou kënnt |
| `{"complete": {"activity", "principal", "output"}}` | Dee Principal beäntwert d'Aufgab vum Token, deen un der Aktivitéit mat deem Numm waart, mat deem Output; dann leeft den Duerchlaf weider, bis e zur Rou kënnt |

Den `expect` vun all Schrëtt gëtt `allowed` un, ob de Schrëtt akzeptéiert gouf; fir e Refus `code` (`FORBIDDEN`) an, wou uginn, de `reason` vun der Decisioun; an, wou uginn, de `status` vum Duerchlaf nom Schrëtt. Den `expect` vum Testfall gëtt `started: false` fir en Duerchlaf un, deen et net däerf ginn, ouni Journal; soss `status`, an `decisions`: d'`data` vun all `authorization.decided`-Evenement, an der Reiefolleg, all als Deelmeng verglach, an exakt esou vill, wéi opgelëscht sinn. E ka och `visited` (d'Aktivitéiten, déi déi geskript Akteuren ausgefouert hunn), `data`, `journal`, `journal_contains`, `journal_excludes`, `journal_count`, `agent_card_reads` an `agent_requests` uginn, wéi an engem Ausféierungstestfall.

**Versiounstestfäll** (`versioning/*.json`, Stuf `versioning`) ginn all `workflows` un, méi Versioune vun engem Workflow (selwecht `id`, aner `version`), eventuell `journeys`, `actors` wéi an engem Ausféierungstestfall, wou `{"waits": true}` aus dem Akteur eng Persoun mécht, déi nach net geäntwert huet, sou datt den Token waart (5.6), an eng Startzäit (`start`) fir d'Auer vum Testfall. Déi meescht ginn `steps` un, déi an der Reiefolleg vun engem Host iwwer engem Späicher ausgefouert ginn:

| Schrëtt | Bedeitung |
|---|---|
| `{"register": "<version>"}` | Den Host registréiert déi Versioun. D'Parcoure vum Testfall gi mat der éischter registréiert |
| `{"start": {"input", "version"}, "as": "<name>"}` | Den Host start en Duerchlaf vum Workflow, op `version`, wann uginn, an den Testfall nennt en mat deem Numm |
| `{"publish": {...}, "as": "<name>"}` | Wéi an engem Parcours-Testfall; mat `as` gëtt den éischten Duerchlaf, deen d'Evenement gestart huet, mat deem Numm genannt |
| `{"complete": {"run", "node", "output"}}` | D'Persoun, op déi de genannten Duerchlaf beim Knuet mat deem Numm waart, äntwert mat `output` |
| `{"restart": true}` | En neien Host iwwer dat, wat den éischte behalen huet, mat all Versioun, déi bis dohin registréiert gouf. Mat `{"versions": [...]}` nëmme mat dëse Versiounen; `expect.refused` seet dann, datt en de Start refuséiere muss (25.1), an den Testfall geet mam Host weider, deen e virdru hat |
| `{"advance": "<duration>"}`, `{"tick": true}` | Wéi an engem Parcours-Testfall |
| `{"migrate": {"run", "plan", "dry_run"}}` | Den Host migréiert de genannten Duerchlaf, sou wéi de Plang et seet, oder mécht e Probelaf (25.3) |
| `{"check": {"to_version", "from_version", "plan"}}` | Den Host préift d'Duerchleef an d'Versioune vum Workflow (25.4) |

Den `expect` vun engem `start`- oder `publish`-Schrëtt kann d'`version` an de `status` vum Duerchlaf uginn. Den `expect` vun engem `migrate`-Schrëtt gëtt `refusals` un, d'Codë vun all Refus, an iergendenger Reiefolleg verglach (eng eidel Lëscht: keen), a ka `applied`, `dry_run`, `status` (vum Resultat), `tokens` (d'Tokens a Rou, all als `from`- an `to`-Knuetnimm, `wait` an `outcome`, genee an an der Reiefolleg), `data_changes` (genee esou vill Ännerungen, all mat deem, wat uginn ass, an der Reiefolleg), a `run_version` a `run_status`, d'Versioun an de Status vum Duerchlaf nom Schrëtt, uginn. Den `expect` vun engem `check`-Schrëtt gëtt `automatic` (iwwer all verglach Versioun), `positions` (all Positioun vun all verglach Versioun, an der Reiefolleg, all als `node`, `wait`, `class`, a wou uginn `to`, `outcome` a `candidates`, no Knuetnumm) a `runs` un, ob all genannten Duerchlaf `migratable` ass. Den `expect` vum Testfall gëtt `visited` un, d'Aktivitéitsnimm, déi d'Akteuren ausgefouert hunn, an der Reiefolleg, iwwer de ganzen Testfall, a `runs`: fir all genannten Duerchlaf seng `version` a säi `status` um Enn, `data` (eng Deelmeng vun den Donnéeë vun engem Token), `data_absent` (Pade, déi keen Token huet), a `journal`, `journal_contains`, `journal_excludes` a `journal_count` wéi an engem Ausféierungstestfall. E Runner MUSS och préiwen, datt all Journal ouni Lück vun 1 un nummeréiert ass an datt seng Evenementer validéieren.

En Testfall, deen amplaz vu Schrëtt e `state` ugëtt, gëtt den Zoustand vun engem Duerchlaf un, sou wéi en opgezeechent ass: seng `version`, säi `status` a seng `tokens`, all mat enger `id`, dem Numm vu sengem `node`, sengem `status`, sengen `data` an, fir en Token a Rou, `waits` (`kind`, a fir en Timer säin `due_at`). E Runner schreift den Zoustand an der Form, an där säi Motor en hält (10.3), préift de `migrate.plan` vum Testfall ouni Host dogéint a vergläicht `refusals`, `refused_tokens` (den Token, deen all Refus nennt, an der Reiefolleg), `tokens` an `timers`, d'Fällegkeetszäit, déi den Timer vun all Token hält.

Runners: `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`. Allebéid lafen d'Testfäll vum gemeinsame Späicher géint eng PostgreSQL, déi se starten, oder déi, déi `AWA_TEST_POSTGRES_URL` nennt, a mellen se als iwwersprongen, mam Grond, wann et keng gëtt.

## Annex B. Ännerunge géintiwwer 1.0

- D'Ausféierungssemantik, d'Sprooch vun de Konditiounsausdréck an d'Verifikatioun si elo normativ spezifizéiert.
- En Duerchlaf mat engem gescheiterten Token ass `failed` (Motore vun 1.0 hunn `completed` gemellt).
- D'Routing fält ni op déi éischt Kant zréck, wann et Konditioune gëtt an der keng wouer ass.
- D'Verifikatioun refuséiert am Zweiwel (fail closed).
- `verification` ass Deel vum Aktivitéitsschema; `judge_model_id` huet keen Hiersteller-Standardwäert.
- `awa_version` zum Workflow derbäigesat.
- Konformitéitsstufen an eng Konformitéitssuite agefouert.
- Ausféierungsjournal mat dräi Trace-Niveauen (Abschnitt 9).
- Neiversuchsrichtlinn (`retry`) fir Aktivitéiten, Dead Letters, Checkpoints, Erhuelung an Idempotenzschlësselen (Abschnitt 10).
- Resultatskontrakter: Outputschema, Postkonditiounen, Budgeten an Eskalatioun un eng Persoun (Abschnitt 11).
- Hiersteller-neutral Modellreferenze mat Fäegkeetsstufen (Abschnitt 12).
- Parallel Opdeelung, synchroniséierend Zesummeféierung, Start-, End- an Timer-Evenementer, Fail-fast-Annulatioun a Kompensatioun (Abschnitt 13).
- Méi bedingungslos Kante vun engem Knuet sinn elo eng parallel Opdeelung; Motore vun 1.0 sinn nëmmen der éischter gefollegt.
- `roles` sinn Deel vum Workflow-Dokument; d'Felder vun engem `output`, deen en Objet ass, ginn an d'Donnéeë vum Token zesummegefouert (5.2).
- Rezept an Nospillen als Artefakter definéiert, déi aus dem Journal ofgeleet ginn (Abschnitt 14).
- Wëssensschicht mat Austausch am Open Knowledge Format (Abschnitt 15).
- Modell-Router mat geuerdenten Ersatzléisunge pro Stuf; OpenAI-, Open-Source- an agebett Provider (12.4 bis 12.6).
- Decisiounsknuete kënne vun engem Modell bannent opgezielten Optiounen decidéiert ginn (Abschnitt 16).
- Ausféierbar Tools mat Bindungen, Berechtegungen an enger Opzeechnung vun all Opruff am Journal (Abschnitt 17).
- Decisiounstabelle komplett spezifizéiert: Grammatik vun den Entréeën, strikt Hit-Policies mat Konflikter, `priority` vun de Reegelen, Outputen, déi an d'Donnéeë vum Token zesummegefouert ginn, sou datt Decisiounen sech verkette loossen (5.5.1 bis 5.5.3).
- Extern Decisiounsengines als Plug-in-Punkt (5.5.4).
- `unique` an `any` schloe bei engem Konflikt elo feel; Motore vun 1.0 hunn déi éischt passend Reegel geholl.
- Geschäftsevenementer a CloudEvents-Form; Message- a Signal-Evenementer publizéieren se oder halen en Token, bis eent ukënnt, mat Korrelatioun an enger Timeout-Kant; Status vum Duerchlaf `waiting_event`; Konformitéitsstuf `events` (Abschnitt 18).
- Parcoure: Etappen, Ausléiser, Ziler an Ausgäng iwwer Geschäftsevenementer, mat Duerchleef iwwer `run_id` verbonnen (Abschnitt 19).
- Kontrafaktescht Nospille vun engem opgezeechenten Duerchlaf ënner engem geännerte Modell, Prompt, Kontrakt oder enger geännerter Reegel (Abschnitt 20).
- Parcoure deklaréieren Kontaktpunkten (Kanal, Technologie, wat als Geschäftsartefakter iwwerginn gëtt) an eng Schätzung vun der Stëmmung vum Sujet, bei där all Ännerung als gemooss oder ofgeleet markéiert ass; d'Parcoure vun engem Sujet ginn iwwer de Sujetsschlëssel an d'Geschäftsevenementer matenee verbonnen (19.7 bis 19.9).
- Konformitéitsstufen `model_decision`, `tools`, `journeys` a `replay`, all mat sproochonofhängegen Testfäll.
- En Host vu Parcoure hält säin Zoustand dauerhaft a stellt sech no engem Neistart erëm hier (19.10).
- Konformitéitsstufen `routing` (Abschnitt 12) a `knowledge` (Abschnitt 15), all mat sproochonofhängegen Testfäll.
- Eng Etapp kann hire Responsabelen (`owner`) nennen, deen `journey.stalled` matdréit; en Host hält säi gespäicherten Zoustand exklusiv (19.2, 19.10).
- Eng Etapp an e Kontaktpunkt kënnen hir `scene` beschreiwen, an e Kontaktpunkt kann e `moment_of_truth` sinn: informativ Eegeschafte fir d’Leit a fir d’Visualiséierungen; e Bild, dat e Modell doraus zeechent, gëtt als vun enger KI generéiert markéiert a bleift aus den Nowäisberichter eraus (19.2, 19.8, AEP 0005).
- Kennzuele vu Parcoure a Workflows, aus der Opzeechnung berechent, mat der Konformitéitsstuf `measures` (Abschnitt 21).
- Kontextbindunge ginn duerchgesat: Eng Aktivitéit kritt d'Kontexter, fir déi se zum Liese gebonnen ass, a keng aner, an e Schreiwe brauch eng Bindung, déi et erlaabt (Abschnitt 22, Stuf `contexts`). **E Workflow, deen e obligatoresche Kontext bënnt, an deen nach näischt geschriwwen huet, schléit elo mat `CONTEXT_MISSING` feel**, wou e virdru gelaf ass.
- Service-Level gi mat der Zäit verglach, déi d'Aarbecht dauert, a Warnungen a Verstéiss ginn an de Journal geschriwwen; `breach_action: fail` stoppt Aarbecht, op déi nach gewaart gëtt (Abschnitt 23, Stuf `service_levels`).
- Nowäisberichter, aus Journaler a Parcours-Opzeechnunge berechent, wou all Aussoe d'Opzeechnungen zitéiert, op deenen se berout, an d'Bestëmmunge vun der KI-Verordnung, vum NIST AI RMF an der ISO/IEC 42001 nennt, fir déi se déngen kann, ouni Konformitéit ze zertifizéieren (Abschnitt 32, Stuf `evidence`), mat Aussoen iwwer Leitplanken (an engem zwieleften Deel, `guardrails`, an ënnert de Refusen an der Opsiicht), iwwer Autorisatiounsdecisiounen, Principals a Fräigaben nom Véier-Aen-Prinzip, an iwwer Ënnerduerchleef, déi mat hirem Duerchlaf vun der Déift 0 behale ginn; Evaluatiounsdatasets, aus Journaler gebaut, an e Kandidat, dee géint si bewäert gëtt, a Schiet-Duerchleef nieft der Produktioun (Abschnitt 33, Stuf `evaluation`).
- Agebaut Executoren fir `mcp`-Bindungen, iwwer Standard-Input an -Output oder Streamable HTTP, a fir unär `grpc`-Opriff, déi un d'Berechtegunge vum Deployment gebonne sinn (17.7, 17.8). En Agent, deen iwwer A2A 1.0 erreecht gëtt, kann eng Aktivitéit ausféieren, ënner deemselwechte Kontrakt, där selwechter Verifikatioun an där selwechter Opzeechnung wéi all Akteur, an en Host kann e Workflow als A2A-Agent ubidden (Abschnitt 28, Stuf `a2a`).
- De Journal an d'Parcours-Opzeechnung als OpenTelemetry-Traces, mat Identifianten, déi vum Duerchlaf a vun der Parcours-Instanz ofgeleet ginn, de semantesche Konventioune fir generativ KI, engem OTLP-Export, deen ni en Duerchlaf ophält, de Standardvariabelen `OTEL_EXPORTER_OTLP_*`, a Kennzuelen als OpenTelemetry-Gauges; Konformitéitsstuf `telemetry` (Abschnitt 26).
- Méi Hoste kënnen ee Späicher deelen an all Aarbecht iwwerhuelen, mam Resultat vun engem eenzegen Host: e Späicherkontrakt aus Partitiounen, Halen, eemolegem Akzeptéieren a Versiounen, deen e PostgreSQL-Späicher erfëllt, mat der Konformitéitsstuf `shared_store` (Abschnitt 29). E Runtime-Verzeechnes gehéiert nach ëmmer zu all Moment engem eenzegen Host (19.10).
- Identitéit an Autorisatioun: Principals fir Persounen, Agenten an Applikatiounen, aus der authentifizéierter Ufro an aus dem Deployment; eng deklarativ Richtlinn am Deployment mat Virrang vum Refus (deny-overrides), Refus als Standard, Konditiounen iwwer de Principal an d'Donnéeë vum Duerchlaf, Funktiounstrennung a Fräigaben nom Véier-Aen-Prinzip; Duerchsetzung, wann en Duerchlaf ufänkt, ier en Agent eng Aktivitéit ausféiert oder en Agent iwwer A2A erreecht, bei Tool-Opriff a wann eng Persoun eng Aufgab ofschléisst; Refuse schloe mat `FORBIDDEN` feel; `principal` op Duerchlaf- an Aktivitéitsevenementer an d'Journal-Evenement `authorization.decided`; en externe Richtlinnemotor kann als Decideur agebonne ginn; Konformitéitsstuf `authorization` (Abschnitt 30).
- Ënnerworkflows: Eng Aktivitéit mat `is_expandable` an `expansion_workflow_id` gëtt vun engem Ënnerduerchlaf vun deem Workflow ausgefouert, mat Zouuerdnung vun Input an Output (`subworkflow`), hiert Resultat dem Kontrakt an der Verifikatioun vun der Aktivitéit ënnerworf, Neiversich, déi en neien Ënnerduerchlaf starten, Waarden, déi bis bei den Elterenduerchlaf reechen, Annulatioun, déi bis bei den Ënnerduerchlaf reecht, `subworkflow.*`-Journal-Evenementer, eng Déiftelimitt, Ënnerduerchleef, déi mat hirem Elterenduerchlaf an engem Runtime-Verzeechnes an an der Partitioun vum Elterenduerchlaf an engem gemeinsame Späicher behale ginn, an der Konformitéitsstuf `subworkflows` (Abschnitt 24). **Esou eng Aktivitéit gouf fréier vun hirem Akteur ausgefouert; elo leeft se de genannte Workflow a schléit mat `SUBWORKFLOW_NOT_FOUND` feel, wann deen Workflow dem Motor net ginn ass.**
- Austausch mat BPMN 2.0 an DMN 1.x, Import an Export ouni Verloscht iwwer den Extensiouns-Namespace `awa:` (`spec/xsd/awa-interchange.xsd`), wou dat, wat net importéiert gëtt, refuséiert a genannt gëtt; Export a CNCF Serverless Workflow 1.0 mat der Lëscht vun deem, wat sech net ofbilde léisst; Konformitéitsstuf `interchange` (Abschnitt 27).
- Duerchleef behalen d'Versioun vun hirem Workflow, op där se gestart sinn, während méi nei Versioune registréiert ginn, an engem Runtime-Verzeechnes grad wéi an engem gemeinsame Späicher (d'Migratioun 2 vum Späicher behält all Versioun); en Duerchlaf a Rou wiesselt nëmmen duerch en explizite Migratiounsplang op eng aner Versioun, deen am Ganze gepréift a mat genannte Grënn refuséiert gëtt, als eng eenzeg Ännerung applizéiert an als `run.migrated` opgezeechent gëtt; zwou Versioune gi Positioun fir Positioun verglach; Konformitéitsstuf `versioning` (Abschnitt 25).
- Leitplanken op dat, wat a KI-Agenten an Tools erageet an doraus erauskënnt: deklaréiert um Deployment, um Workflow, op enger Roll, op enger Aktivitéit oder op engem Tool, un de Kontrollpunkten `input`, `output` (virum Kontrakt an der Verifikatioun), `tool_call` an `tool_result`; deterministesch Kontrolle fir perséinlech Donnéeën, Sperrlëschten, Markéierunge fir Prompt-Injektioun, Gréisst, JSON Schema, erlaabt Wäerter an Themen, a Modell- oder extern Klassifikatoren; d'Aktiounen blockéieren, schwäerzen, mat Feedback nees probéieren, eskaléieren a warnen; d'Opzeechnung `guardrail.triggered`, mat Positiounen a Kategorien an ni mam fonnten Text; Integritéitsfeeler `invalid_guardrail`; Konformitéitsstuf `guardrails` (Abschnitt 31).
- En Ënnerduerchlaf, deen aus engem permanente Grond gescheitert ass, schléisst seng Opruff-Aktivitéit direkt of: D'Ursaach, de Code vum éischte Feeler um déifsten Niveau, gëtt als `error.cause` opgezeechent, an déi permanent Codë sinn an enger eenzeger Tabell opgelëscht (10.1, 24.3, AEP 0004).
