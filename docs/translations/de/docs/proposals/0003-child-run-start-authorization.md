---
translation_of: docs/proposals/0003-child-run-start-authorization.md
source_sha256: 8eede848737e5ee0464f53d0dcf7b537b77b070e490a2b3739b5a4a05c986500
---
# AEP 0003: Der Start eines Kind-Durchlaufs gehört zu seiner Aufrufaktivität

| Feld | Wert |
|---|---|
| Status | `implemented` |
| Autor | Yannick HUCHARD |
| Erstellt | 2026-11-27 |
| Version der Spezifikation | 1.1 |
| Abschnitte | 24.2, 30.4, 30.6 |
| Konformitätsstufe | `subworkflows`, `authorization` |

## Entscheidung

| | |
|---|---|
| **Entscheidung** | Unter einer Richtlinie gehört der Start eines Kind-Durchlaufs zur Ausführung seiner Aufrufaktivität. Über die Aufrufaktivität wird als `perform_activity` entschieden; über den Kind-Durchlauf wird nicht als `start_run` entschieden. Über jede Aktivität im Kind wird wie in jedem Durchlauf entschieden. |
| **Gewählt, weil** | Eine Entscheidung regelt einen Schritt. Wer eine Richtlinie verfasst, gewährt jeden Workflow einmal, und ein Aufruf eines Sub-Workflows funktioniert weiter, wenn die Richtlinie die Aufrufaktivität gewährt. |
| **Kosten** | Eine Richtlinie kann nicht verbieten, dass ein Workflow über einen Aufruf gestartet wird, während sie die Aufrufaktivität erlaubt. Der Abschnitt „Weiterentwicklung“ unten zeigt, wie diese Kontrolle später hinzukommen kann. |
| **Alternativen** | Für jeden Kind-Durchlauf `start_run` entscheiden, als der Principal, der die Wurzel gestartet hat, oder als der Host. |

## Problem

Wenn der Workflow „Claim“ den Workflow „Approval“ aufruft, startet die Engine einen Kind-Durchlauf. Abschnitt 30 entscheidet, wer einen Durchlauf starten darf (`start_run`) und wer eine Aktivität ausführen darf (`perform_activity`). Ein Kind-Durchlauf steht auf beiden Seiten: Er ist ein Durchlauf, und er ist die Art, wie der Eltern-Durchlauf eine seiner Aktivitäten ausführt. Die Spezifikation muss sagen, welche Entscheidung gilt.

Die Integrationsprüfung von Version 1.1 deckte die Kosten der zweiten Lesart auf. Die erste Implementierung entschied `start_run` für jeden Kind-Durchlauf: Eine Richtlinie, die Personen erlaubte, „Claim“ zu starten, lehnte jedes Kind „Approval“ mit `FORBIDDEN` ab, und jede Schadensmeldung schlug fehl.

## Vorschlag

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

- Über die Aufrufaktivität des Eltern-Durchlaufs wird als `perform_activity` entschieden, wie über jede Aktivität.
- Der Kind-Durchlauf startet ohne eine Entscheidung über `start_run`.
- Das `run.started` des Kindes nennt als `principal` denjenigen, der den Durchlauf der Tiefe 0 gestartet hat, sodass die Aufzeichnung sagt, in wessen Auftrag das Kind läuft.
- Über jede Aktivität des Kindes wird wie in jedem Durchlauf entschieden, und über die Antwort einer Person auf eine Aufgabe des Kindes wird im Kind entschieden, für diese Person.
- Die Regeln der Funktionstrennung und des Vier-Augen-Prinzips behandeln den Durchlauf der Tiefe 0 und alle seine Kind-Durchläufe als eine Aufzeichnung (30.6): Die Person, die im Eltern-Durchlauf eingereicht hat, kann im Kind nicht genehmigen.

Abbildung 24-1 der Spezifikation zeigt denselben Ablauf.

## Warum das sicher ist

Der Entwurf schafft keinen Weg an der Richtlinie vorbei:

1. Jemand muss den Wurzel-Durchlauf starten dürfen (`start_run`).
2. Die Aufrufaktivität muss erlaubt sein (`perform_activity`).
3. Über jede Aktivität im Kind wird entschieden, mit denselben Principals und denselben Regeln.
4. Die Funktionstrennung umfasst Eltern-Durchlauf und Kind, sodass die Aufteilung einer Entscheidung auf einen Sub-Workflow ihr nicht entgeht.

## Auswirkung auf bestehende Dokumente

Jedes bestehende Dokument behält seine Bedeutung. Eine für Version 1.1 geschriebene Richtlinie braucht keine Regel für die Workflows, die nur aufgerufen werden.

## Erwogene Alternativen

- **Für jeden Kind-Durchlauf `start_run` entscheiden, als die Person, die die Wurzel gestartet hat.** Jede Richtlinie führt dann jeden aufgerufenen Workflow auf, und eine Richtlinie, die einen vergisst, bricht jeden Durchlauf, der ihn aufruft. Die zusätzliche Kontrolle wird selten gebraucht, da über die Aufrufaktivität bereits entschieden wird.
- **Für jeden Kind-Durchlauf `start_run` entscheiden, als der Host.** Der Host würde für die Person auftreten, was verbirgt, wer gehandelt hat. Die Integrationsprüfung hat diese Lesart aus diesem Grund verworfen.

## Weiterentwicklung

Ein Einsatz, der steuern muss, welche Workflows aufgerufen werden dürfen, kann in einer späteren Version eine optionale Einstellung erhalten, zum Beispiel `authorization.decide_child_starts: true`, unter der über jeden Kind-Durchlauf als `start_run` für die Person entschieden wird, die die Wurzel gestartet hat. Diese Änderung käme als eigener Vorschlag, mit ihren Konformitätsfällen, und die Voreinstellung bliebe so, wie dieser Vorschlag sie festlegt.

## Hinweise zur Implementierung

Beide SDKs folgen dieser Regel (`sdk/typescript/src/runtime/workflow_engine.ts`, `sdk/python/awa/runtime/workflow_engine.py`), und `tests/seams.test.ts` sowie `tests/test_seams.py` enthalten die Tests, die sie festgeschrieben haben.
