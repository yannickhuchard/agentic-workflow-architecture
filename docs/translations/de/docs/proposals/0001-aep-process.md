---
translation_of: docs/proposals/0001-aep-process.md
source_sha256: 0c73531433852fd3d6e540f3b1e73574d6d0d268378e2c5aadaad8a3423ac4b2
---
# AEP 0001: Der AEP-Prozess

| Feld | Wert |
|---|---|
| Status | `final` |
| Autor | Yannick HUCHARD |
| Erstellt | 2026-11-26 |
| Version der Spezifikation | Alle Versionen ab 1.1 |
| Abschnitte | Governance |
| Konformitätsstufe | Keine |

## Problem

AWA 1.1 ist aus Version 1.0 durch zehn neue Abschnitte (24 bis 33) hervorgegangen. Jeder Abschnitt wurde mit seinen Konformitätsfällen entworfen und in zwei SDKs implementiert. Eine Organisation, die AWA als Standard bewertet, fragt, wie solche Änderungen vorgeschlagen, geprüft und angenommen werden und wo die Gründe für jede Regel festgehalten sind.

## Vorschlag

Jede normative Änderung folgt einem schriftlichen Vorschlag, der in `docs/proposals` abgelegt, in einem Pull Request geprüft und nach [`GOVERNANCE.md`](../../GOVERNANCE.md) entschieden wird. Der Vorschlag durchläuft die Status `draft`, `review`, `accepted`, `implemented` und `final`. Eine Änderung wird endgültig, wenn zwei unabhängige Implementierungen ihre Konformitätsfälle bestehen.

## Normativer Text

Dieser Vorschlag ändert die Governance des Projekts und lässt den Text der Spezifikation unverändert.

## Auswirkung auf bestehende Dokumente

Jedes bestehende Dokument behält seine Bedeutung. Die Abschnitte 1 bis 33 der Spezifikation 1.1 bilden die Ausgangsbasis, von der spätere Vorschläge ausgehen.

## Erwogene Alternativen

- **Entscheidungen allein in Issues.** Issues halten Diskussionen gut fest, sind aber später schwerer zu finden. Eine Datei pro Vorschlag hält die Entscheidung und ihre Gründe neben der Spezifikation.
- **Ein eigenes Repository für Vorschläge.** Ein eigenes Repository trennt jeden Vorschlag von den Konformitätsfällen und dem Code, die ihn umsetzen. Ein einziges Repository hält sie im selben Pull Request zusammen.

## Nicht im Umfang

Der Übergang des Projekts zu einer Stiftung, den [`ROADMAP.md`](../../ROADMAP.md) beschreibt.
