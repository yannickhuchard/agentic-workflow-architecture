---
translation_of: ROADMAP.md
source_sha256: 0fddaea7a10156b061d85271c41bc0a088c7ecc5e9d6c4c15543f819b3770e3e
---
# Roadmap

Diese Roadmap beschreibt die Schritte, die AWA von einer Spezifikation mit zwei Implementierungen zu einem internationalen Standard für agentische Workflows führen. Jeder Schritt nennt, was er liefert und woran das Projekt erkennt, dass er abgeschlossen ist.

**Stand am 2026-12-31.** Schritt 1 ist abgeschlossen: Das TypeScript-SDK ist auf npm und das Python-SDK auf PyPI in Version 2.0.0 verfügbar, und Spezifikation 1.1 ist veröffentlicht. Für Schritt 2 liegen die Governance-Dateien und der Vorschlagsprozess auf `main`, und das Projekt wird von seinem Inhaber geleitet. Für Schritt 3 liegen der erweiterte Nachweisbericht, der Compliance-Leitfaden und das durchgearbeitete Beispiel vor. Die Schritte 4 bis 6 folgen. Schritt 7 ist eine Option, kein Plan.

## 1. Version 2.0.0 veröffentlichen

Die SDKs in Version 2.0.0 implementieren Spezifikation 1.1 vollständig.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Das npm-Paket `agentic-workflow-architecture` 2.0.0 | Sich das Paket mit `npm install agentic-workflow-architecture` installieren lässt |
| Die PyPI-Distribution `agentic-workflow-architecture` 2.0.0 | Sich die Distribution mit `pip install agentic-workflow-architecture` installieren lässt |
| Das GitHub-Release `v2.0.0` | Das Release beide Pakete und die Release Notes enthält |
| Spezifikation 1.1 als veröffentlicht gekennzeichnet | Der Kopf von `docs/specification.md` „Version 1.1“ lautet |

[`RELEASING.md`](RELEASING.md) beschreibt die Schritte eines Releases.

## 2. Offene Governance

Das Projekt arbeitet nach schriftlichen Regeln, denen jede und jeder folgen kann.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| [`GOVERNANCE.md`](GOVERNANCE.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md) | Die Dateien auf `main` liegen |
| Der Prozess der AWA Enhancement Proposals | Jede normative Änderung nach 1.1 als Vorschlag in [`docs/proposals`](docs/proposals) beginnt |
| Ein verantwortlicher Inhaber | [`GOVERNANCE.md`](GOVERNANCE.md) festhält, dass der Projektinhaber das Projekt leitet und seine Änderungen genehmigt, und [`MAINTAINERS.md`](MAINTAINERS.md) den Inhaber nennt |

## 3. Nachweise für regulierte Einsätze

Organisationen, die KI-Systeme unter der Verordnung (EU) 2024/1689 (KI-Verordnung), dem NIST AI RMF oder ISO/IEC 42001 einsetzen, nutzen die Aufzeichnungen von AWA als Nachweis für ihre eigene Compliance-Arbeit.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Ein Nachweisbericht, der Leitplanken, Autorisierungsentscheidungen und Kind-Durchläufe abdeckt | Die Stufe `evidence` für jedes davon Fälle enthält |
| Ein Compliance-Leitfaden | [`docs/compliance/eu-ai-act.md`](docs/compliance/eu-ai-act.md) jede Pflicht den Aufzeichnungen und den Berichtsteilen zuordnet, die ihr dienen, mit einem durchgearbeiteten Beispiel |
| Ein Referenzeinsatz für einen regulierten Prozess | Ein Beispiel-Workflow mit einer Richtlinie, Leitplanken und einem Nachweisbericht läuft und seine Ergebnisse im Repository veröffentlicht sind |

## 4. Eine dritte Implementierung

Eine außerhalb dieses Repositorys geschriebene Implementierung besteht die Konformitätssuite. Das belegt, dass die Spezifikation und ihre Fälle genügen, um AWA zu bauen.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Ein Leitfaden für Implementierer | `spec/conformance/README.md` neue Implementierer von einem leeren Projekt bis zur Stufe `core` führt |
| Eine dritte Implementierung | Eine unabhängige Implementierung einen nachvollziehbaren Anspruch auf den Stufen `core`, `decision` und `verified` oder höher veröffentlicht |

## 5. Ökosystem

Tools und Frameworks lesen, schreiben und führen AWA-Dokumente aus.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Schema-Erkennung in Editoren | Die AWA-Schemas im SchemaStore-Katalog aufgeführt sind, sodass Editoren `*.awa.json`-Dateien schon während der Eingabe validieren |
| Stabile Schema-Kennungen | Die Domain in der `$id` jedes Schemas die Schemas ausliefert |
| Brücken zu Agenten-Frameworks | Mindestens ein Agenten-Framework AWA-Aktivitäten ausführt oder seine Graphen als AWA-Dokumente exportiert |
| Eine Website | Eine öffentliche Website die Spezifikation, die Leitfäden, den Playground und die Liste der Implementierungen präsentiert |

## 6. Zertifizierung

Implementierer und Hersteller weisen Konformität mit einem anerkannten Zeichen aus.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Ein Format für Konformitätsberichte | Eine Implementierung ihren Anspruch als maschinenlesbaren Bericht veröffentlicht, den jede und jeder nachvollziehen kann |
| Ein Zertifizierungsprogramm | Der Projektinhaber das Zeichen „AWA conformant“ nach den Regeln von [`GOVERNANCE.md`](GOVERNANCE.md#conformance-claims) vergeben |

## 7. Eine Stiftung, nur wenn die Einführung es verlangt

Das Projekt bleibt von seinem Inhaber geleitet. Es würde nur dann zu einer Stiftung wechseln, die offene Standards beherbergt, wenn ein großer Anwender dies zur Bedingung seiner Einführung machte, und zu Bedingungen, die die Richtung der Spezifikation bei ihrem Inhaber lassen.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Eine Entscheidung | Der Projektinhaber auf Anfrage eines Anwenders entscheidet, ob das Projekt wechselt und zu welcher Stiftung |
