---
translation_of: docs/proposals/0004-permanent-causes-of-child-failures.md
source_sha256: 244018bdc5bb1081643184feab1508179538253c5b1644428f626af62338221c
---
# AEP 0004: En Ënnerduerchlaf, deen aus engem permanente Grond feelgeschloen ass, gëtt net nach eng Kéier gestart

| Feld | Wäert |
|---|---|
| Status | `implemented` |
| Auteur | Yannick HUCHARD |
| Erstallt | 27.11.2026 |
| Versioun vun der Spezifikatioun | 1.1 |
| Abschnitter | 9.3, 10.1, 24.3 |
| Konformitéitsstuf | `subworkflows` |

## Decisioun

| | |
|---|---|
| **Decisioun** | De Feeler vun engem Ënnerduerchlaf dréit seng **Ursaach**: de Code vum éischte Feeler um déifsten Niveau. Wann d'Ursaach e permanente Code ass, oder e Code, deen d'Lëscht `non_retryable_errors` vun der Opruff-Aktivitéit nennt, schléit d'Opruff-Aktivitéit direkt feel a start keen aneren Ënnerduerchlaf. |
| **Gewielt, well** | E Refus vun der Richtlinn, eng Blockéierung duerch eng Leitplank oder e feelende Workflow widderhuelen sech bei all Versuch identesch. En nach eng Kéier ze probéieren, verschwent Duerchleef a fëllt d'Opzeechnung mat Kopie vum selwechte Refus. |
| **Käschten** | Eng Opruff-Aktivitéit, deenen hiren Ënnerduerchlaf refuséiert gouf, schléit méi fréi feel wéi virdrun. D'Journaler kréien d'Feld `error.cause`, dat Lieser, déi onbekannt Felder ignoréieren, op der Säit loossen. |
| **Alternativen** | All `SUBWORKFLOW_FAILED` weider nach eng Kéier probéieren; der Opruff-Aktivitéit de Code vum Ënnerduerchlaf selwer ginn; all Workflow d'Ursaachen opzielen loossen, bei deenen opgehale gëtt. |

## Problem

Bis zu dësem Virschlag ass eng Opruff-Aktivitéit mat `SUBWORKFLOW_FAILED` feelgeschloen, egal wat hiren Ënnerduerchlaf zum Feeler bruecht huet, an `SUBWORKFLOW_FAILED` gouf no der Neiversuchsrichtlinn vun der Aktivitéit nach eng Kéier probéiert. En Ënnerduerchlaf, deen d'Richtlinn refuséiert (`FORBIDDEN`) oder eng Leitplank blockéiert huet (`GUARDRAIL_BLOCKED`), gouf dofir nees gestart, nees refuséiert an nees gestart, bis d'Versich opgebraucht waren:

```mermaid
sequenceDiagram
    participant P as Call activity "Payment"
    participant C1 as Child run 1
    participant C2 as Child run 2
    participant C3 as Child run 3
    P->>C1: attempt 1
    C1-->>P: FORBIDDEN
    P->>C2: attempt 2
    C2-->>P: FORBIDDEN
    P->>C3: attempt 3
    C3-->>P: FORBIDDEN
    Note over P: Three child runs, three identical refusals,<br/>three statements in the evidence report
```

## Virschlag

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

1. **D'Ursaach.** D'Ursaach vum Feeler vun engem Ënnerduerchlaf ass de Code vu sengem éischte Feeler. Wann dee Feeler selwer e `SUBWORKFLOW_FAILED` ass, ass d'Ursaach déi Ursaach, déi en dréit. D'Ursaach ass dofir ëmmer de Code vum éischte Feeler um déifsten Niveau: E `GUARDRAIL_BLOCKED` vun engem Ënnerënnerduerchlaf kënnt als `GUARDRAIL_BLOCKED` bis bei d'Wuerzel.
2. **D'Opzeechnung.** De Motor zeechent d'Ursaach als `error.cause` an `subworkflow.failed` op (wa se vun `error.code` ofwäicht), am `activity.failed` vun der Opruff-Aktivitéit an am `token.failed`. De Code bleift `SUBWORKFLOW_FAILED`, sou datt all Lieser, deen drop gefiltert huet, weider funktionéiert.
3. **D'Reegel.** Eng Ursaach, déi e permanente Code ass (d'Tabell vum 10.1), oder e Code, deen d'Lëscht `non_retryable_errors` vun der Opruff-Aktivitéit nennt, mécht de Versuch net widderhuelbar. All aner Ursaach gëtt wéi virdrun nach eng Kéier probéiert.
4. **D'permanent Coden un enger Plaz.** Den Abschnitt 10.1 lëscht elo all Code op, deen de Motor ni nach eng Kéier probéiert, mam Abschnitt, deen en definéiert, amplaz all Reegel an hirem eegenen Abschnitt ze loossen.

## Normativen Text

Den Text steet an der Spezifikatioun: d'Tabell vun de permanente Coden am 10.1, de Paragraf „Failed“ vum 24.3 mat der Figur 24-2, an d'Feld `error.cause` vun `activity.failed` am 9.3.

## Konformitéitstestfäll

| Testfall | Wat e weist |
|---|---|
| `subworkflow-permanent-cause-is-not-retried` | En Ënnerduerchlaf, mat `FORBIDDEN` refuséiert: een Ënnerduerchlaf, d'Opruff-Aktivitéit schléit mat der Ursaach `FORBIDDEN` feel, keen Neiversuch |
| `subworkflow-cause-named-by-the-retry-policy-is-not-retried` | En Ënnerduerchlaf, dee mat engem fachleche Code feelschléit, deen d'Opruff-Aktivitéit an `non_retryable_errors` nennt: keen Neiversuch |
| `subworkflow-transient-cause-is-retried-with-its-cause` | En Ënnerduerchlaf, deen an en Timeout leeft: wéi virdrun nach eng Kéier probéiert, mat der Ursaach `TIMEOUT` an der Opzeechnung |
| `subworkflow-cause-comes-from-the-deepest-run` | En Ënnerënnerduerchlaf, vun enger Leitplank blockéiert: weder d'Opruff-Aktivitéit vum Ënnerduerchlaf nach déi vun der Wuerzel gëtt nach eng Kéier probéiert, a béid nennen `GUARDRAIL_BLOCKED` |

Béid SDKen bestinn déi véier Testfäll. Ouni d'Reegel schloen déi dräi Testfäll vun de permanenten Ursaachen an deenen zwee SDKen feel.

## Wierkung op bestoend Dokumenter

All Dokument bleift gëlteg. Ee Verhale ännert sech: Eng Opruff-Aktivitéit, deenen hiren Ënnerduerchlaf aus engem permanente Grond feelgeschloen ass, schléit beim éischte Versuch feel amplaz nom leschten. D'Spezifikatioun ass am Entworf an den SDK 2.0.0 ass nach net publizéiert, dofir kënnt d'Ännerung direkt an d'Versioun 1.1, opgelëscht am Annex B an an de Release Notes.

## Erwunn Alternativen

- **All `SUBWORKFLOW_FAILED` weider nach eng Kéier probéieren.** Dat ass de Problem, deen de Virschlag léist.
- **Der Opruff-Aktivitéit de Code vum Ënnerduerchlaf selwer ginn.** Den Elterenduerchlaf géif mat `FORBIDDEN` amplaz `SUBWORKFLOW_FAILED` feelschloen. Lieser kéinten dann e Refus vum Elterenduerchlaf net méi vun engem Refus a sengem Ënnerduerchlaf ënnerscheeden, an all Lieser, deen op `SUBWORKFLOW_FAILED` gefiltert huet, géif sech änneren. D'Ursaach gëtt déi selwecht Informatioun a behält de Code.
- **All Workflow d'Ursaachen opzielen loossen, bei deenen opgehale gëtt.** D'permanent Code si vun hirer Natur aus permanent, also géif all Workflow déi selwecht Lëscht widderhuelen. De Virschlag leet se eemol fest a behält `non_retryable_errors` fir d'Coden, déi e Workflow derbäisetzt.

## Strategie fir d'Evolutioun

De Virschlag ass den éischte Schrëtt vun engem Plang, deen d'Neiversich fir all Aart vun Akteur viraussiichtbar mécht.

| Schrëtt | Versioun | Wat sech ännert | Kompatibilitéit |
|---|---|---|---|
| **1. Permanent Ursaachen** (dëse Virschlag) | 1.1 | D'Ursaach geet vun den Ënnerduerchleef no uewen; d'permanent Coden sinn eemol am 10.1 opgelëscht; eng permanent Ursaach gëtt net nach eng Kéier probéiert | Dokumenter onverännert; eng permanent refuséiert Opruff-Aktivitéit schléit méi fréi feel; d'Journaler kréien `error.cause` |
| **2. Feelerklassen** | 1.2 | All Code vun der Spezifikatioun gehéiert zu enger Klass: `transient` (en Timeout, e Service, deen net erreechbar ass), `permanent` (d'Tabell vum 10.1) oder `judged` (e refuséiert Resultat). Tools, A2A-Agenten, MCP- a gRPC-Executeure mellen d'Klass vun hire Feeler, an eng Neiversuchsrichtlinn kann d'Klassen nennen, déi se nach eng Kéier probéiert | Eng Minor-Versioun: D'Klasse beschreiwen déi aktuell Reegelen, an eng Richtlinn, déi keng Klass nennt, behëlt sech wéi haut |
| **3. E Versuchsbudget iwwer d'Niveauen ewech** | 1.2 oder 1.3 | En Duerchlaf vun der Déift 0 kann e Gesamtbudget u Versich fir sech a seng Ënnerduerchleef droen, sou datt verschachtelt Neiversuchsrichtlinnen sech net multiplizéieren (dräi Versich op all eenzelen vun dräi Niveauen si 27 Versich haut) | En neit optionellt Feld; ouni et behält all Niveau seng eege Richtlinn |
| **4. Circuit Breaking** | Méi spéit | En Host hält op, en Tool oder en Agent opzeruffen, deen ëmmer erëm aus engem transiente Grond feelschléit, fir eng deklaréiert Zäit, an zeechent op, datt en dat gemaach huet | Eng nei optional Astellung fir den Deployment |

All spéidere Schrëtt ass en eegene Virschlag, mat senge Konformitéitstestfäll an zwou Implementatiounen, no [`GOVERNANCE.md`](../../GOVERNANCE.md).

## Notizen zur Implementatioun

- TypeScript: `sdk/typescript/src/runtime/subworkflow.ts` berechent d'Ursaach, an `sdk/typescript/src/runtime/workflow_engine.ts` exportéiert `PERMANENT_ERRORS` a wennt d'Reegel un.
- Python: `sdk/python/awa/runtime/subworkflow.py` an `sdk/python/awa/runtime/workflow_engine.py`, mat där selwechter Lëscht.
- D'Ursaach gëtt an den Donnéeë vum feelgeschloenen Token als `_error_cause` gehalen, sou datt e Grousselterenduerchlaf se aus dem feelgeschloenen Token vu sengem Ënnerduerchlaf liest.
