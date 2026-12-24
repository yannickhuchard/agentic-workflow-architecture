---
translation_of: docs/proposals/README.md
source_sha256: 10fa0f7b3796bc1533ba116119d83f923573a1e8c2e3a438e96607da6eeb6dba
---
# AWA Enhancement Proposals

Ein AWA Enhancement Proposal (AEP) beschreibt eine Änderung an der Spezifikation, den JSON Schemas oder der Konformitätssuite. Es hält das Problem, die Entscheidung und die Gründe fest, damit Implementierer und Prüfende jede Regel auch lange nach ihrer Abfassung verstehen. Entscheidungen folgen [`GOVERNANCE.md`](../../GOVERNANCE.md).

## Wann ein Vorschlag nötig ist

Schreiben Sie einen Vorschlag für jede Änderung an einem normativen Artefakt:

- einen neuen Abschnitt, eine neue Regel oder eine geänderte Regel in `docs/specification.md`;
- eine neue oder geänderte Eigenschaft in `spec/json-schema`;
- eine neue Konformitätsstufe oder eine Änderung am erwarteten Ergebnis eines Falls.

Korrekturen am Wortlaut, die die Bedeutung einer Regel erhalten, SDK-Funktionen, die die Spezifikation bereits abdeckt, Dokumentation und Beispiele gehen direkt in einen Pull Request.

## Lebenszyklus

| Status | Bedeutung |
|---|---|
| `draft` | Die Autorin oder der Autor schreibt den Vorschlag und freut sich über frühe Kommentare. |
| `review` | Der Vorschlag ist vollständig, und die Prüffrist nach [`GOVERNANCE.md`](../../GOVERNANCE.md#decision-making) läuft. |
| `accepted` | Der Projektinhaber hat den Vorschlag genehmigt. Die Änderung kann implementiert werden. |
| `implemented` | Der normative Text, die Schemas, die Konformitätsfälle und die Referenzimplementierung sind gemerged. |
| `final` | Eine zweite Implementierung besteht die Fälle, und die Änderung ist Teil einer veröffentlichten Version der Spezifikation. |
| `withdrawn` | Die Autorin oder der Autor hat den Vorschlag zurückgezogen. Die Datei bleibt als Aufzeichnung bestehen. |
| `superseded` | Ein späterer Vorschlag hat diesen ersetzt, und die Datei verweist darauf. |

## Einen Vorschlag schreiben

1. Kopieren Sie [`0000-template.md`](0000-template.md) nach `NNNN-short-title.md`, mit der nächsten freien Nummer.
2. Füllen Sie jeden Abschnitt der Vorlage aus. Der normative Text wird so geschrieben, wie er in der Spezifikation erscheinen wird.
3. Eröffnen Sie einen Pull Request mit dem Titel `AEP NNNN: Short title` und dem Status `review`.
4. Beantworten Sie die Prüfkommentare im Pull Request. Der Herausgeber der Spezifikation merged den Vorschlag, sobald er angenommen ist.

## Verzeichnis

| Nummer | Titel | Status | Spezifikation |
|---|---|---|---|
| 0001 | [Der AEP-Prozess](0001-aep-process.md) | `final` | Governance |
| 0002 | [Der Prüfpunkt der Leitplanke `tool_result`](0002-guardrail-stage-tool-result.md) | `implemented` | 31.3, 31.5, 17.3 |
| 0003 | [Der Start eines Kind-Durchlaufs gehört zu seiner Aufrufaktivität](0003-child-run-start-authorization.md) | `implemented` | 24.2, 30.4 |
| 0004 | [Ein Kind-Durchlauf, der aus einem dauerhaften Grund fehlgeschlagen ist, wird nicht erneut gestartet](0004-permanent-causes-of-child-failures.md) | `implemented` | 9.3, 10.1, 24.3 |
| 0005 | [Momente der Wahrheit und Szenen](0005-moments-of-truth-and-scenes.md) | `implemented` | 19.2, 19.8 |
