---
translation_of: docs/interchange.md
source_sha256: 3999dc7bbf695cb1ec2cbac184fd1a380cd30da72d383dda703d571659f4ca4a
---
# AWA an d'Formater, déi Organisatiounen haut scho benotzen

Dës Notiz ass informativ. Déi normativ Reegele fir BPMN, DMN a Serverless Workflow ze liesen an ze schreiwen, stinn am Abschnitt 27 vun der [Spezifikatioun](specification.md); dës Notiz vergläicht AWA mat dëse Formater a mat de Frameworken, mat deenen een Agente baut, fir datt Dir gesitt, wat iwwerdroe gëtt, wat net, a wéi en Tool fir wéi eng Aufgab passt.

Déi kuerz Versioun:

| | Vun AWA ofgebilt | Wouranner et am beschte ass | Wat AWA derbäibréngt |
|---|---|---|---|
| BPMN 2.0 | Import an Export, ouni Verloscht vun AWA aus | Prozessmodelléierung, déi Business an IT deelen, mat enger Standardnotatioun a reife Modelléierungstools | Akteuren, déi KI-Agente sinn, Resultatskontrakter, Verifikatioun, Tools, Modell-Routing, Wëssen, e spezifizéierte Journal vun der Ausféierung |
| DMN 1.x | Import an Export vun Decisiounstabellen | Reegelen, déi dem Business gehéieren, an Tabelle mat enger standardiséierter Ausdréckssprooch (FEEL) | Decisiounen, déi e Modell ofschléisse kann, wa keng Regel zoutrëfft, bannent opgezielten Optiounen |
| CNCF Serverless Workflow 1.0 | Export, mat enger Lëscht vun deem, wat net ofgebilt gëtt | Service-Orchestratioun op all konformer Runtime lafen ze loossen | Aarbecht vu Mënschen a KI als vollwäerteg Aktivitéiten, Kontrakter, Wëssen, Parcoursen |
| Arazzo 1.0 | Net ofgebilt | Sequenze vun API-Opruffer géint OpenAPI-Dokumenter beschreiwen | Alles iwwer d'Opruffe vun APIen eraus: Leit, Agenten, Decisiounen, Waarden, Kompensatioun |
| Agent-Frameworken (LangGraph, CrewAI, d'Agent-SDKe vun de Fournisseuren) | Net ofgebilt | Den Agent selwer am Code schreiwen: seng Schleef, säi Gedächtnis, seng Tools | Eng deklarativ, portabel Beschreiwung vun der Aarbecht ronderëm den Agent, an eng Opzeechnung dovun |

## BPMN 2.0

**Wat ofgebilt gëtt.** E BPMN-Prozess ass en AWA-Workflow. Lanes si Rollen; User-, manuell an einfach Tasks si mënschlech Aktivitéiten; Service- a Script-Tasks sinn Applikatiounsaktivitéiten; en Attribut `awa:actorType` markéiert d'Task vun engem KI-Agent oder vun engem Roboter. Exklusiv Gateways ginn zum Routing vun AWA (déi éischt wouer Konditioun, duerno de Standard); parallel Gateways gi Verzweigungen an `join: "all"`; inklusiv Gateways gi mat Guards a Merges kodéiert, sou datt de Join genee op d'Zweige waart, déi geholl goufen; en eventbaséierte Gateway virun engem Message an engem Timer gëtt e Waarde mat Timeout. Start-, End-, Message-, Signal-, Timer- a Feeler-Evenementer, Send- a Receive-Tasks, Call-Aktivitéiten, agebett Subprozesser, Datenobjeten a Kompensatiounshandler hunn all hir Plaz (27.3 bis 27.6).

**Vun AWA op BPMN geet näischt verluer.** Dat, fir wat BPMN keen Element huet (Resultatskontrakter, Verifikatiounsrichtlinnen, Retry, Tools, Kontexter an hir Bindungen, Modellreferenzen, Service-Levelen, Wëssen), reest an de `extensionElements` vu BPMN, am Nummraum `awa:`, publizéiert als [`spec/xsd/awa-interchange.xsd`](../spec/xsd/awa-interchange.xsd). En Exportateur schreift do nëmmen dat, wat d'BPMN-Elementer net scho soen, an all Export gëtt gepréift, andeems e nees ageliest gëtt. All Workflow ënner `examples/` mécht den Hin- an Zréckwee an deenen zwee SDKen.

**Wat BPMN huet an AWA net.** Grenz-Evenementer fir Feeler an Eskalatioun (alternativ Weeër, wann eng Aktivitéit feelschléit oder eskaléiert muss ginn), net-ënnerbriechend Evenementer, Event-Subprozesser, Transaktiounen an Annulatioun, Terminate-End-Evenementer, komplex Gateways, Schleefen a Multi-Instanz-Aktivitéiten, Timer op en Datum oder an engem Zyklus, an d'Semantik vun der Zesummenaarbecht tëscht Pools (Message-Flows, Choreographien, Conversatiounen). Dës gi beim Import mam Grond refuséiert (27.8), well et méi schlëmm wier, se als eppes z'importéieren, dat sech anescht behëlt, wéi se guer net z'importéieren. Fir e puer dovun huet AWA eng Manéier, eppes Ähnleches ze soen: eng Konditioun um Resultat vun der Aktivitéit amplaz vun engem Feeler-Grenzevenement, e Resultatskontrakt, deen un eng Persoun eskaléiert, amplaz vun engem Eskalatiounsevenement, eng Kant zréck mat enger Konditioun amplaz vun enger Schleef.

**Wat AWA huet a BPMN net.** BPMN seet, *wien* eng Task ausféiert a *wéi eng Aart* Task et ass; et seet net, wat vum Resultat wouer muss sinn. D'Resultatskontrakter an d'Verifikatioun vun AWA schléissen am Feelerfall zou (fail closed), sou datt d'Äntwert vun engem Agent, déi se net erfëllt, d'Aarbecht ni weiderbréngt. AWA routt Modellopruffer no Fäegkeetsstuf mat Fallbacks, féiert Tools iwwer ee Runner aus, deen all Opruff opzeechent, destilléiert dat, wat Duerchleef léieren, zu iwwerpréiftem Wëssen, a spezifizéiert de Journal, deen e Motor schreift, wat Duerchleef nospillbar a vergläichbar iwwer Motoren ewech mécht. D'Ausféierungssemantik vu BPMN ass déi vun all Motor; déi vun AWA ass spezifizéiert a vun enger Konformitéitssuite getest.

## DMN 1.x

**Wat ofgebilt gëtt.** Eng DMN-Decisiounstabell ass eng AWA-Decisiounstabell: d'Hit-Policyen `UNIQUE`, `FIRST`, `PRIORITY`, `ANY`, `COLLECT` an `RULE ORDER`; Inputen, Outputen an hir Typen; Reegelen. FEEL-Unary-Tester ginn an d'Entrée-Sprooch vun AWA iwwersat: Vergläicher, Beräicher, Lëschten, Negatioun, `null`, Datumer, an `contains`, `starts with`, `ends with` an `matches` (27.10).

**Wat DMN huet an AWA net.** Déi komplett FEEL-Sprooch (Arithmetik, Funktiounen, Kontexter, Quantoren), Decision Requirement Graphs, déi Decisiounen matenee verbannen, Business Knowledge Models an Decision Services, Decisiounen als literal Ausdréck, `OUTPUT ORDER` an Aggregatioune vu `COLLECT`. Eng Tabell, deenen hir Entréeën FEEL benotzen, dat AWA net ausdrécke kann, gëtt refuséiert, mat engem Zitat vum Ausdrock. Eng Organisatioun, déi hir Reegelen an engem DMN-Motor hält, kann se do loossen an de Motor als externe Decisiounsmotor un AWA uschléissen (5.5.4).

**Wat AWA huet an DMN net.** Eng Decisioun ka vun engem Modell ofgeschloss ginn, wa keng Regel zoutrëfft, andeems en ënner opgezielten Optiounen mat enger uginner Konfidenz wielt (Abschnitt 16), an all Decisioun gëtt mat der Regel oder der Optioun, déi se entscheet huet, am Journal festgehalen. D'Entrée-Sprooch vun AWA ass mat Absicht méi kleng wéi FEEL: All Motor evaluéiert se op déi selwecht Manéier.

## CNCF Serverless Workflow 1.0

**Wat ofgebilt gëtt.** Den Export schreift all Aktivitéit als Ufro-Evenement an e Waarden op hiren Ofschloss, sou datt deen, dee se ausféiert (eng Persoun, en Agent, e Roboter, e Service), äntwere kann; bedéngt Kante ginn e `switch` an jq; parallel Verzweigungen e `fork`; Timer `wait`; en Evenement publizéieren `emit`; waarden `listen` mat Korrelatioun an engem Timeout; Retry-Richtlinnen `try` mat exponentiellem Backoff; Decisiounstabelle mam éischten Treffer e `switch` mat engem Fall pro Regel (27.11).

**Wat Serverless Workflow huet an AWA net.** Konkret Opruffer un HTTP, OpenAPI, AsyncAPI, gRPC a Container als Tasks vum Workflow, Datentransformatioun mat jq bei all Schrëtt, Authentifikatiounsrichtlinnen an eng wuessend Zuel vu Runtimen. AWA rifft Interfacen iwwer d'Tools vun engem Agent an iwwer en Applikatiounsakteur op, an net als Schrëtt vum Workflow.

**Wat net ofgebilt gëtt, an den Export opzielt.** Rollen, Resultatskontrakter, Verifikatioun, Tools, Wëssen, Kontexter, Service-Levelen, Kompensatioun, Decisioune vun engem Modell, extern Decisiounsmotoren, Decisiounstabellen, déi net mam éischten Treffer schaffen (an hir Outputen), an de Wee, deen e Waarden no engem Timeout hëlt. Serverless Workflow ass a Bléck strukturéiert, dofir gi parallel Zweige refuséiert, déi sech virun hirem Join treffen.

## Arazzo 1.0

Arazzo, vun der OpenAPI Initiative, beschreift Sequenze vun Opruffer un APIen, déi duerch OpenAPI-Dokumenter beschriwwe sinn: All Schrëtt nennt eng Operatioun, hir Parameteren, Erfollegskritären, Outputen, a wat bei Erfolleg oder Feeler ze maachen ass (op e Schrëtt goen, nach eng Kéier probéieren, ophalen).

**Iwwerlappung.** En Arazzo-Workflow ass no un enger Kette vun AWA-Applikatiounsaktivitéiten, deenen hir Tools un OpenAPI-Operatiounen gebonne sinn, mat Erfollegskritäre wéi AWA-Postkonditiounen an `onFailure: retry` wéi eng AWA-Retry-Richtlinn. D'Tool-Bindunge vun AWA nennen d'Interface, déi se opruffen, a kënnen op hiert OpenAPI-Dokument weisen.

**Ënnerscheeder.** Arazzo geet nëmmen ëm APIen: Et huet keng Leit, keng Agenten, keng Decisiounen iwwer Geschäftsreegelen, kee Waarden op Geschäftsevenementer, keng Kompensatioun a keng Parcoursen, an et spezifizéiert kee Journal. AWA beschreift keng Sequenze vun API-Opruffer um Niveau vun Ufroparameteren a Runtime-Ausdréck; dës Aarbecht mécht en Agent oder en Applikatiounsakteur. Déi zwee ergänzen sech: En Arazzo-Dokument ka beschreiwen, wéi eng Applikatiounsaktivitéit duerchgefouert gëtt. Et gëtt keng Ofbildung.

## Agent-Frameworken

LangGraph, CrewAI an d'Agent-SDKen, déi Modellfournisseure publizéieren (zum Beispill den OpenAI Agents SDK an d'Agent Development Kit vu Google), si Bibliothéike fir Agenten am Code ze schreiwen.

| | LangGraph | CrewAI | Agent-SDKe vun de Fournisseuren | AWA |
|---|---|---|---|---|
| Aarbechtseenheet | En Node: eng Funktioun iwwer e gedeelten Zoustand | Eng Task, déi engem Agent mat enger Roll zougedeelt ass | En Duerchlaf vun engem Agent, mat Iwwergaben un anerer | Eng Aktivitéit, déi eng Persoun, e KI-Agent, e Roboter oder eng Applikatioun ausféiert |
| Kontrollfloss | E Graf mat bedéngte Kanten, Zyklen, Checkpoints, Ënnerbriechunge fir eng Persoun | Sequentiell oder hierarchesch Prozesser; Flows mat Routeren | D'Schleef vum Agent; Iwwergaben; Leitplanken | E spezifizéierte Graf: Routing, Decisiounen, parallel Joins, Evenementer, Timer, Kompensatioun |
| Persounen an der Schleef | Ënnerbriechen a weiderfueren | Eng Task, déi fir e mënschlechen Input markéiert ass | Fräigabe vun Tools | Vollwäerteg mënschlech Aktivitéiten, Aufgaben, déi waarden, Eskalatioun aus engem Kontrakt |
| Garantien um Resultat | Dat, wat de Code préift | Erwaarten Output, Leitplanke-Funktiounen | Output-Typen, Leitplanken | Resultatskontrakter a Verifikatioun, déi am Feelerfall zouschléissen |
| Opzeechnung | Checkpoints vum Zoustand; Traces iwwer e separate Service | Logs an Traces | Traces | E spezifizéierte Journal vun der Ausféierung, Nospillen a kontrafaktescht Nospillen |
| Portabilitéit | Code an enger Sprooch an enger Bibliothéik | Code an enger Bibliothéik | Code géint d'API vun engem Fournisseur | E JSON-Dokument, zwee SDKen, déi un eng Konformitéitssuite gebonne sinn |

**Wat d'Frameworken hunn an AWA net.** D'Bannenliewe vun engem Agent: säi Prompting, säi Gedächtnis, seng Planungsschleef, Streaming, déi fein Kontroll, déi e Programméierer iwwer all Schrëtt huet, a grouss Ökosysteme vun Integratiounen. AWA léisst d'Strategie mat Absicht fräi („fixt Resultat, fräi Strategie“) a schreift net vir, wéi en Agent denkt.

**Wat AWA huet an d'Frameworken net.** En deklarativt Dokument, dat Leit, déi kee Code schreiwen, liesen an änneren kënnen; datselwecht Dokument, vu verschiddene Motore mat deene selwechte Resultater ausgefouert; Aarbecht, déi tëscht Leit, Agenten, Roboteren a Systemer als Gläichberechtegt gedeelt gëtt; Kontrakter um Resultat amplaz op de Schrëtt; an eng Opzeechnung, déi Deel vum Standard ass. En Agent, dee mat engem vun dëse Frameworke gebaut gouf, kann den Akteur hannert enger AWA-Aktivitéit `ai_agent` sinn.

Et gëtt keng Ofbildung: Dat si Programmer, keng Dokumenter, an eng Iwwersetzung wier e Code-Generator fir all Framework amplaz vun engem Austauschformat.

## D'Befeeler benotzen

```bash
awa export bpmn claims-settlement.awa.json          # claims-settlement.bpmn and claims-settlement.dmn
awa import bpmn claims-settlement.bpmn              # reads claims-settlement.dmn beside it
awa import bpmn process.bpmn --dmn rules.dmn -o process.awa.json
awa import dmn rules.dmn                            # rules.decisions.json: AWA decision nodes
awa export dmn order-processing.awa.json
awa export serverless-workflow policy-renewal.awa.json   # policy-renewal.sw.yaml, and what does not map
```

Den TypeScript-SDK liest a schreift mat `bpmn-moddle`, `dmn-moddle` an `@serverlessworkflow/sdk`, déi optional sinn: Installéiert se do, wou Dir dës Befeeler benotzt. De Python-SDK benotzt nëmmen d'Standardbibliothéik.
