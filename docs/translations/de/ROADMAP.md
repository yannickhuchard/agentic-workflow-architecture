---
translation_of: ROADMAP.md
source_sha256: f31fc407b10d20328740ee2929f7275f21d2421395d250ded37b5ed0a289b608
---
# Roadmap

Diese Roadmap beschreibt die Schritte, die AWA von einer Spezifikation mit zwei Implementierungen zu einem internationalen Standard für agentische Workflows führen. Jeder Schritt nennt, was er liefert und woran das Projekt erkennt, dass er abgeschlossen ist.

**Stand am 2026-11-26.** Schritt 1 wartet auf die Zugangsdaten für die Veröffentlichung und auf den Tag `v2.0.0`. Für Schritt 2 liegen die Governance-Dateien und der Vorschlagsprozess auf `main`, und Maintainer aus anderen Organisationen sind willkommen. Für Schritt 3 liegen der erweiterte Nachweisbericht, der Compliance-Leitfaden und das durchgearbeitete Beispiel vor. Die Schritte 4 bis 7 folgen.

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
| Maintainer aus mehreren Organisationen | [`MAINTAINERS.md`](MAINTAINERS.md) Maintainer aus mindestens drei Organisationen aufführt |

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

Werkzeuge und Frameworks lesen, schreiben und führen AWA-Dokumente aus.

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
| Ein Zertifizierungsprogramm | Die Maintainer das Zeichen „AWA conformant“ nach den Regeln von [`GOVERNANCE.md`](GOVERNANCE.md#conformance-claims) vergeben |

## 7. Ein neutrales Zuhause

Das Projekt wechselt zu einer Stiftung, die offene Standards beherbergt, und die Spezifikation folgt dem Standardisierungsverfahren dieser Stiftung.

| Ergebnis | Abgeschlossen, wenn |
|---|---|
| Eine Stiftung | Eine Stiftung das Projekt aufnimmt und die Governance in ihre Satzung übergeht |
| Ein Standardisierungsverfahren | Die Spezifikation in das Verfahren der Stiftung hin zu einem anerkannten Standard eintritt |
