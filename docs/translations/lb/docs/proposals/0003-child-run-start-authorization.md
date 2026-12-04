---
translation_of: docs/proposals/0003-child-run-start-authorization.md
source_sha256: 8eede848737e5ee0464f53d0dcf7b537b77b070e490a2b3739b5a4a05c986500
---
# AEP 0003: En Ënnerduerchlaf ze starten ass Deel vu senger Opruff-Aktivitéit

| Feld | Wäert |
|---|---|
| Status | `implemented` |
| Auteur | Yannick HUCHARD |
| Erstallt | 27.11.2026 |
| Versioun vun der Spezifikatioun | 1.1 |
| Abschnitter | 24.2, 30.4, 30.6 |
| Konformitéitsstuf | `subworkflows`, `authorization` |

## Decisioun

| | |
|---|---|
| **Decisioun** | Ënnert enger Richtlinn ass de Start vun engem Ënnerduerchlaf Deel vun der Ausféierung vu senger Opruff-Aktivitéit. Iwwer d'Opruff-Aktivitéit gëtt als `perform_activity` entscheet; iwwer den Ënnerduerchlaf gëtt net als `start_run` entscheet. Iwwer all Aktivitéit am Ënnerduerchlaf gëtt entscheet wéi an all anere Duerchlaf. |
| **Gewielt, well** | Eng Entscheedung regéiert ee Schrëtt. Den Auteur vun enger Richtlinn erlaabt all Workflow eemol, an en Opruff vun engem Sub-Workflow funktionéiert weider, wann d'Richtlinn d'Opruff-Aktivitéit erlaabt. |
| **Käschten** | Eng Richtlinn ka net verbidden, datt ee Workflow iwwer en Opruff gestart gëtt, a gläichzäiteg d'Opruff-Aktivitéit erlaben. Den Abschnitt „Evolutioun“ hei ënnendrënner weist de Wee, fir dës Kontroll méi spéit derbäizesetzen. |
| **Alternativen** | Fir all Ënnerduerchlaf iwwer `start_run` entscheeden, als de Principal, deen d'Wuerzel gestart huet, oder als den Host. |

## Problem

Wann de Workflow „Claim“ de Workflow „Approval“ opruff, start de Motor en Ënnerduerchlaf. Den Abschnitt 30 entscheet, wien en Duerchlaf starte kann (`start_run`) a wien eng Aktivitéit ausféiere kann (`perform_activity`). En Ënnerduerchlaf läit op béidem: Et ass en Duerchlaf, an et ass dee Wee, wéi den Eltereduerchlaf eng vu sengen Aktivitéiten ausféiert. D'Spezifikatioun muss soen, wéi eng Entscheedung gëllt.

D'Integratiounsiwwerpréiwung vun der Versioun 1.1 huet d'Käschte vun der zweeter Lieswies fonnt. Déi éischt Implementatioun huet fir all Ënnerduerchlaf iwwer `start_run` entscheet: Eng Richtlinn, déi Leit erlaabt huet, „Claim“ ze starten, huet all Ënnerduerchlaf „Approval“ mat `FORBIDDEN` refuséiert, an all Schuedmeldung ass feelgeschloen.

## Virschlag

```mermaid
flowchart LR
    subgraph Parent["Parent run: Claim"]
        S["Ana starts the run"] -->|"start_run, decided"| A1["Register claim"]
        A1 --> CA["Approve: the call activity"]
    end
    CA -->|"perform_activity, decided"| Start["Child run starts<br/>(no start_run decision)"]
    subgraph Child["Child run: Approval"]
        Start --> R["Review"]
        R -->|"complete_task and approve, decided"| Rec["Record decision"]
    end
    Rec --> Out["The outcome returns to Approve"]
```

- Iwwer d'Opruff-Aktivitéit vum Eltereduerchlaf gëtt als `perform_activity` entscheet, wéi iwwer all Aktivitéit.
- Den Ënnerduerchlaf start ouni eng Entscheedung `start_run`.
- Den `run.started` vum Ënnerduerchlaf nennt als `principal` deen, deen den Duerchlaf vun der Déift 0 gestart huet, sou datt d'Opzeechnung seet, an wiessen Optrag den Ënnerduerchlaf leeft.
- Iwwer all Aktivitéit vum Ënnerduerchlaf gëtt entscheet wéi an all Duerchlaf, an iwwer d'Äntwert vun enger Persoun op eng Aufgab vum Ënnerduerchlaf gëtt am Ënnerduerchlaf entscheet, fir dës Persoun.
- D'Reegele vun der Funktiounstrennung an dem Véier-Aen-Prinzip behandelen den Duerchlaf vun der Déift 0 an all seng Ënnerduerchleef als eng eenzeg Opzeechnung (30.6): Déi Persoun, déi am Eltereduerchlaf agereecht huet, kann am Ënnerduerchlaf net approuvéieren.

D'Figur 24-1 vun der Spezifikatioun weist déi selwecht Sequenz.

## Firwat dat sécher ass

Den Entworf setzt kee Wee laanscht d'Richtlinn derbäi:

1. Iergendeen muss den Duerchlaf vun der Wuerzel starten dierfen (`start_run`).
2. D'Opruff-Aktivitéit muss erlaabt sinn (`perform_activity`).
3. Iwwer all Aktivitéit am Ënnerduerchlaf gëtt entscheet, mat deene selwechte Principalen an deene selwechte Reegelen.
4. D'Funktiounstrennung erstreckt sech iwwer den Eltereduerchlaf an den Ënnerduerchlaf, sou datt een hir net entgeet, wann een eng Entscheedung an e Sub-Workflow ausgliddert.

## Wierkung op bestoend Dokumenter

All bestoend Dokument behält seng Bedeitung. Eng Richtlinn, déi fir d'Versioun 1.1 geschriwwe gouf, brauch keng Regel fir d'Workflows, déi nëmmen opgeruff ginn.

## Erwunn Alternativen

- **Fir all Ënnerduerchlaf iwwer `start_run` entscheeden, als deen, deen d'Wuerzel gestart huet.** All Richtlinn muss dann all opgeruffe Workflow opzielen, an eng Richtlinn, déi ee vergësst, mécht all Duerchlaf futti, deen en opruff. D'Kontroll, déi dat bäibréngt, gëtt selte gebraucht, well iwwer d'Opruff-Aktivitéit schonn entscheet gëtt.
- **Fir all Ënnerduerchlaf iwwer `start_run` entscheeden, als den Host.** Den Host géif sech fir d'Persoun ausginn, wat verstoppt, wien gehandelt huet. D'Integratiounsiwwerpréiwung huet dës Lieswies aus deem Grond verworf.

## Evolutioun

En Asaz, dee kontrolléiere muss, wéi eng Workflows opgeruff dierfe ginn, kann an enger spéiderer Versioun eng Astellung op fräiwëlleger Basis kréien, zum Beispill `authorization.decide_child_starts: true`, ënnert där iwwer all Ënnerduerchlaf als `start_run` fir deen entscheet gëtt, deen d'Wuerzel gestart huet. Dës Ännerung kéim als eegene Virschlag, mat hiren eegene Konformitéitstestfäll, an de Standard bliff esou, wéi dëse Virschlag e festleet.

## Notizen zur Implementatioun

Béid SDKen halen sech un dës Regel (`sdk/typescript/src/runtime/workflow_engine.ts`, `sdk/python/awa/runtime/workflow_engine.py`), an `tests/seams.test.ts` an `tests/test_seams.py` enthalen d'Tester, déi se fixéiert hunn.
