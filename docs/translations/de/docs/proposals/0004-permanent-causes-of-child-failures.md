---
translation_of: docs/proposals/0004-permanent-causes-of-child-failures.md
source_sha256: 244018bdc5bb1081643184feab1508179538253c5b1644428f626af62338221c
---
# AEP 0004: Ein Kind-Durchlauf, der aus einem dauerhaften Grund fehlgeschlagen ist, wird nicht erneut gestartet

| Feld | Wert |
|---|---|
| Status | `implemented` |
| Autor | Yannick HUCHARD |
| Erstellt | 2026-11-27 |
| Version der Spezifikation | 1.1 |
| Abschnitte | 9.3, 10.1, 24.3 |
| Konformitätsstufe | `subworkflows` |

## Entscheidung

| | |
|---|---|
| **Entscheidung** | Das Fehlschlagen eines Kind-Durchlaufs trägt seine **Ursache**: den Code des ersten Fehlers auf der tiefsten Ebene. Ist die Ursache ein dauerhafter Code oder ein Code, den `non_retryable_errors` der Aufrufaktivität aufführt, schlägt die Aufrufaktivität sofort fehl und startet keinen weiteren Kind-Durchlauf. |
| **Gewählt, weil** | Eine Ablehnung durch die Richtlinie, eine Blockade durch eine Leitplanke oder ein fehlender Workflow wiederholt sich bei jedem Versuch identisch. Ein erneuter Versuch verschwendet Durchläufe und füllt die Aufzeichnung mit Kopien derselben Ablehnung. |
| **Kosten** | Eine Aufrufaktivität, deren Kind abgelehnt wurde, schlägt früher fehl als zuvor. Journale erhalten das Feld `error.cause`, das Leser, die unbekannte Felder ignorieren, beiseitelassen. |
| **Alternativen** | Jedes `SUBWORKFLOW_FAILED` weiterhin wiederholen; der Aufrufaktivität den eigenen Code des Kindes geben; jeden Workflow die Ursachen aufführen lassen, bei denen abgebrochen wird. |

## Problem

Bis zu diesem Vorschlag schlug eine Aufrufaktivität mit `SUBWORKFLOW_FAILED` fehl, gleich was ihren Kind-Durchlauf scheitern ließ, und `SUBWORKFLOW_FAILED` wurde gemäß der Wiederholungsrichtlinie der Aktivität erneut versucht. Ein Kind, das von der Richtlinie abgelehnt (`FORBIDDEN`) oder von einer Leitplanke blockiert (`GUARDRAIL_BLOCKED`) wurde, wurde daher erneut gestartet, erneut abgelehnt und wieder gestartet, bis die Versuche aufgebraucht waren:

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

## Vorschlag

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

1. **Die Ursache.** Die Ursache für das Fehlschlagen eines Kind-Durchlaufs ist der Code seines ersten Fehlers. Ist dieser Fehler selbst ein `SUBWORKFLOW_FAILED`, ist die Ursache diejenige, die er trägt. Die Ursache ist daher immer der Code des ersten Fehlers auf der tiefsten Ebene: Ein `GUARDRAIL_BLOCKED` eines Enkels erreicht die Wurzel als `GUARDRAIL_BLOCKED`.
2. **Die Aufzeichnung.** Die Engine zeichnet die Ursache als `error.cause` in `subworkflow.failed` auf (wenn sie sich von `error.code` unterscheidet), im `activity.failed` der Aufrufaktivität und in `token.failed`. Der Code bleibt `SUBWORKFLOW_FAILED`, sodass jeder Leser, der darauf abgeglichen hat, weiter funktioniert.
3. **Die Regel.** Eine Ursache, die ein dauerhafter Code ist (die Tabelle in 10.1), oder ein Code, den `non_retryable_errors` der Aufrufaktivität aufführt, macht den Versuch nicht wiederholbar. Jede andere Ursache wird wie bisher erneut versucht.
4. **Die dauerhaften Codes an einer Stelle.** Abschnitt 10.1 führt nun jeden Code auf, den die Engine nie erneut versucht, mit dem Abschnitt, der ihn definiert, statt jede Regel in ihrem eigenen Abschnitt zu belassen.

## Normativer Text

Der Text steht in der Spezifikation: die Tabelle der dauerhaften Codes in 10.1, der Absatz „Failed“ von 24.3 mit Abbildung 24-2 und das Feld `error.cause` von `activity.failed` in 9.3.

## Konformitätsfälle

| Fall | Was er zeigt |
|---|---|
| `subworkflow-permanent-cause-is-not-retried` | Ein mit `FORBIDDEN` abgelehntes Kind: ein Kind-Durchlauf, die Aufrufaktivität schlägt mit der Ursache `FORBIDDEN` fehl, kein erneuter Versuch |
| `subworkflow-cause-named-by-the-retry-policy-is-not-retried` | Ein Kind, das mit einem fachlichen Code fehlschlägt, den die Aufrufaktivität in `non_retryable_errors` aufführt: kein erneuter Versuch |
| `subworkflow-transient-cause-is-retried-with-its-cause` | Ein Kind, das in eine Zeitüberschreitung läuft: wird wie bisher erneut versucht, mit der Ursache `TIMEOUT` in der Aufzeichnung |
| `subworkflow-cause-comes-from-the-deepest-run` | Ein von einer Leitplanke blockierter Enkel: Weder die Aufrufaktivität des Kindes noch die der Wurzel wird erneut versucht, und beide nennen `GUARDRAIL_BLOCKED` |

Beide SDKs bestehen die vier Fälle. Ohne die Regel schlagen die drei Fälle dauerhafter Ursachen in beiden SDKs fehl.

## Auswirkung auf bestehende Dokumente

Jedes Dokument bleibt gültig. Ein Verhalten ändert sich: Eine Aufrufaktivität, deren Kind aus einem dauerhaften Grund fehlgeschlagen ist, schlägt beim ersten Versuch fehl statt nach dem letzten. Die Spezifikation ist im Entwurf und SDK 2.0.0 ist noch nicht veröffentlicht, daher geht die Änderung direkt in Version 1.1 ein, aufgeführt in Anhang B und in den Release Notes.

## Erwogene Alternativen

- **Jedes `SUBWORKFLOW_FAILED` weiterhin wiederholen.** Das ist das Problem, das der Vorschlag löst.
- **Der Aufrufaktivität den eigenen Code des Kindes geben.** Der Eltern-Durchlauf würde mit `FORBIDDEN` statt mit `SUBWORKFLOW_FAILED` fehlschlagen. Leser könnten dann eine Ablehnung des Eltern-Durchlaufs nicht mehr von einer Ablehnung in seinem Kind unterscheiden, und jeder Leser, der auf `SUBWORKFLOW_FAILED` abgeglichen hat, müsste sich ändern. Die Ursache liefert dieselbe Information und behält den Code.
- **Jeden Workflow die Ursachen aufführen lassen, bei denen abgebrochen wird.** Die dauerhaften Codes sind ihrem Wesen nach dauerhaft, also würde jeder Workflow dieselbe Liste wiederholen. Der Vorschlag legt sie einmal fest und behält `non_retryable_errors` für die Codes, die ein Workflow hinzufügt.

## Strategie der Weiterentwicklung

Der Vorschlag ist der erste Schritt eines Plans, der erneute Versuche über jede Art von Akteur hinweg vorhersehbar macht.

| Schritt | Version | Was sich ändert | Kompatibilität |
|---|---|---|---|
| **1. Dauerhafte Ursachen** (dieser Vorschlag) | 1.1 | Die Ursache wandert aus Kind-Durchläufen nach oben; die dauerhaften Codes werden einmal in 10.1 aufgeführt; eine dauerhafte Ursache wird nicht erneut versucht | Dokumente unverändert; eine dauerhaft abgelehnte Aufrufaktivität schlägt früher fehl; Journale erhalten `error.cause` |
| **2. Fehlerklassen** | 1.2 | Jeder Code der Spezifikation gehört zu einer Klasse: `transient` (eine Zeitüberschreitung, ein nicht verfügbarer Dienst), `permanent` (die Tabelle in 10.1) oder `judged` (ein abgelehntes Ergebnis). Werkzeuge, A2A-Agenten, MCP- und gRPC-Executors melden die Klasse ihrer Fehler, und eine Wiederholungsrichtlinie kann die Klassen nennen, die sie erneut versucht | Eine Minor-Version: Die Klassen beschreiben die aktuellen Regeln, und eine Richtlinie, die keine Klasse nennt, verhält sich wie heute |
| **3. Ein ebenenübergreifendes Budget für Versuche** | 1.2 oder 1.3 | Ein Durchlauf der Tiefe 0 kann ein Gesamtbudget an Versuchen für sich und seine Kinder tragen, sodass sich verschachtelte Wiederholungsrichtlinien nicht vervielfachen (drei Versuche auf jeder von drei Ebenen ergeben heute 27 Versuche) | Ein neues optionales Feld; ohne es behält jede Ebene ihre eigene Richtlinie |
| **4. Circuit Breaking** | Später | Ein Host hört für eine deklarierte Zeit auf, ein Werkzeug oder einen Agenten aufzurufen, der immer wieder aus einem vorübergehenden Grund fehlschlägt, und zeichnet auf, dass er dies getan hat | Eine neue optionale Einstellung des Einsatzes |

Jeder spätere Schritt ist ein eigener Vorschlag, mit seinen Konformitätsfällen und zwei Implementierungen, nach [`GOVERNANCE.md`](../../GOVERNANCE.md).

## Hinweise zur Implementierung

- TypeScript: `sdk/typescript/src/runtime/subworkflow.ts` berechnet die Ursache, und `sdk/typescript/src/runtime/workflow_engine.ts` exportiert `PERMANENT_ERRORS` und wendet die Regel an.
- Python: `sdk/python/awa/runtime/subworkflow.py` und `sdk/python/awa/runtime/workflow_engine.py`, mit derselben Menge.
- Die Ursache wird in den Daten des fehlgeschlagenen Tokens als `_error_cause` gehalten, sodass ein Großeltern-Durchlauf sie aus dem fehlgeschlagenen Token seines Kindes liest.
