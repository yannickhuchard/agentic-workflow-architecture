---
translation_of: GOVERNANCE.md
source_sha256: b44ebef4aa194a646977610542bc1c129a5c174daec360ff8e4d4c4991c31a47
---
# Governance

Dieses Dokument beschreibt, wie das Projekt Agentic Workflow Architecture (AWA) Entscheidungen trifft, wie sich die Spezifikation ändert und wie eine Implementierung Konformität beansprucht. Es gilt für jeden Teil des Repositorys: die Spezifikation, die JSON Schemas, die Konformitätssuite und die SDKs.

## Grundsätze

Das Projekt folgt fünf Grundsätzen.

1. **Die Spezifikation ist maßgeblich.** `docs/specification.md` und die JSON Schemas in `spec/json-schema` sind normativ. Wenn ein SDK und die Spezifikation voneinander abweichen, wird das SDK korrigiert.
2. **Jede normative Regel ist prüfbar.** Eine Regel wird zusammen mit den Konformitätsfällen, die sie prüfen, in die Spezifikation aufgenommen, sofern sich die Regel ohne eine bestimmte Implementierung formulieren lässt.
3. **Zwei Implementierungen belegen eine Regel.** Eine Regel wird Teil einer veröffentlichten Version der Spezifikation, sobald zwei unabhängige Implementierungen ihre Fälle bestehen. Derzeit übernehmen das TypeScript-Referenz-SDK und das Python-SDK diese Rolle.
4. **Entscheidungen fallen öffentlich.** Vorschläge, Diskussionen und Entscheidungen werden im Repository, in Issues und in Pull Requests festgehalten.
5. **Herstellerneutralität.** Die Spezifikation benennt Fähigkeiten und Protokolle. Modellanbieter, Produkte und Hersteller erscheinen nur als Beispiele für eine offene Schnittstelle.

## Rollen

| Rolle | Aufgaben | Wie jemand die Rolle übernimmt |
|---|---|---|
| **Mitwirkende** | Alle, die ein Issue, einen Vorschlag oder einen Pull Request eröffnen. | Durch Mitwirkung. |
| **Maintainer** | Prüft und merged Pull Requests, sichtet Issues, hält die SDKs, die Konformitätssuite und die Dokumentation konsistent und bereitet Releases vor. | Nach anhaltenden Beiträgen von einem Maintainer vorgeschlagen und von den Maintainern angenommen. |
| **Herausgeber der Spezifikation** | Verantwortet den Text von `docs/specification.md`, hält dessen Terminologie und Nummerierung konsistent und entscheidet, wann ein Vorschlag abstimmungsreif ist. | Von den Maintainern aus dem Kreis der Maintainer ernannt. |
| **Implementierer** | Baut eine Implementierung von AWA innerhalb oder außerhalb dieses Repositorys und meldet deren Konformität. | Durch Veröffentlichung einer Implementierung und ihres Konformitätsberichts. |

Die aktuellen Maintainer und Herausgeber der Spezifikation sind in [`MAINTAINERS.md`](MAINTAINERS.md) aufgeführt.

## Entscheidungsfindung

Das Projekt entscheidet im **Lazy Consensus**. Ein Vorschlag oder ein Pull Request ist angenommen, wenn ein Maintainer ihn genehmigt und innerhalb der Prüffrist kein Maintainer widerspricht.

| Art der Änderung | Prüffrist | Genehmigungen |
|---|---|---|
| Eine Korrektur an einem SDK, an der Dokumentation oder an einem Beispiel | Keine über die Prüfung hinaus | Ein Maintainer |
| Eine neue SDK-Funktion, die die Spezifikation unverändert lässt | Drei Arbeitstage | Ein Maintainer |
| Eine Änderung an der Spezifikation, den JSON Schemas oder der Konformitätssuite | Sieben Tage, über einen AWA Enhancement Proposal | Zwei Maintainer, darunter ein Herausgeber der Spezifikation |
| Eine Änderung an diesem Governance-Dokument | Vierzehn Tage | Eine Zweidrittelmehrheit der Maintainer |

Widerspricht ein Maintainer, wird die Diskussion fortgesetzt, bis der Einwand ausgeräumt ist. Bleibt ein Konsens außer Reichweite, stimmen die Maintainer ab, und die einfache Mehrheit entscheidet. In Fragen der Spezifikation gibt ein Herausgeber der Spezifikation bei Stimmengleichheit den Ausschlag.

Solange das Projekt weniger als drei Maintainer hat, erteilt der Projektinhaber jede Genehmigung der Tabelle, und jede Prüffrist gilt in voller Länge, damit die Community Stellung nehmen kann.

## Änderung der Spezifikation

Jede normative Änderung folgt dem in [`docs/proposals/README.md`](docs/proposals/README.md) beschriebenen Prozess der AWA Enhancement Proposals (AEP).

1. **Vorschlag.** Die Autorin oder der Autor eröffnet einen Pull Request, der einen Vorschlag unter `docs/proposals` hinzufügt, und verwendet dabei die Vorlage. Der Vorschlag nennt das Problem, den normativen Text, die Konformitätsfälle und die Auswirkung auf bestehende Dokumente.
2. **Prüfung.** Der Vorschlag bleibt während der Prüffrist offen. Der Herausgeber der Spezifikation prüft, ob jede Regel prüfbar und mit dem Rest der Spezifikation konsistent ist.
3. **Annahme.** Nach der Genehmigung wird der Status des Vorschlags `accepted`.
4. **Implementierung.** Der normative Text, die JSON Schemas und die Konformitätsfälle kommen in einem einzigen Pull Request hinzu, zusammen mit der Referenzimplementierung. Der Status wird `implemented`.
5. **Release.** Die Änderung erscheint in der nächsten Version der Spezifikation, sobald eine zweite Implementierung ihre Fälle besteht. Der Status wird `final`.

### Versionen der Spezifikation

Die Spezifikation trägt eine Version der Form `major.minor`, unabhängig von den Versionen der SDKs (Abschnitt 2.3 der Spezifikation).

- Eine **Minor**-Version fügt Fähigkeiten hinzu. Jedes Dokument, das unter der vorherigen Minor-Version gültig war, bleibt gültig und behält seine Bedeutung.
- Eine **Major**-Version kann die Bedeutung bestehender Dokumente ändern. Anhang B der Spezifikation führt jede solche Änderung auf, und die Release Notes nennen die Migrationsschritte.
- Eine Version im **Entwurf** kann sich ändern. Eine **veröffentlichte** Version ist festgeschrieben; Korrekturen daran werden als Errata in den Release Notes veröffentlicht.

## Konformitätsansprüche

Eine Implementierung beansprucht eine Konformitätsstufe, wenn sie jeden Fall dieser Stufe in `spec/conformance` besteht, ohne einen Fall zu überspringen. Ein Anspruch nennt drei Dinge:

1. die Version der Spezifikation, zum Beispiel `1.1`;
2. die beanspruchten Stufen, zum Beispiel `core`, `decision`, `verified`;
3. den Commit der Konformitätssuite, den die Implementierung ausgeführt hat.

Ein Implementierer veröffentlicht den Anspruch zusammen mit der Ausgabe des Test-Runners, sodass jede und jeder ihn nachvollziehen kann. Die Tabelle der Implementierungen in der Spezifikation (Abschnitt 2.2) führt die Implementierungen auf, deren Ansprüche die Maintainer nachvollzogen haben. Ein Implementierer beantragt die Aufnahme, indem er ein Issue mit der Konformitätsvorlage eröffnet.

Die Formulierung **„AWA-konform auf Stufe X“** bezeichnet eine Implementierung mit einem nachvollziehbaren Anspruch auf Stufe X. Ein Zertifizierungsprogramm, das nach diesen Regeln ein Zeichen vergibt, ist Teil der Roadmap in [`ROADMAP.md`](ROADMAP.md).

## Geistiges Eigentum

Der Code, die Spezifikation und die Konformitätssuite stehen unter der Apache License 2.0 ([`LICENSE`](LICENSE)). Nach Abschnitt 5 dieser Lizenz wird jeder Beitrag unter derselben Lizenz eingebracht. Abschnitt 3 der Lizenz gewährt von jeder und jedem Mitwirkenden eine Patentlizenz für die eigenen Beiträge.

## Weg zu einer Stiftung

Das Projekt beabsichtigt, zu einer neutralen Stiftung zu wechseln, sobald es eine unabhängige dritte Implementierung und Maintainer aus mehreren Organisationen hat. Die Schritte sind in [`ROADMAP.md`](ROADMAP.md) aufgeführt. Dieses Governance-Dokument ist so geschrieben, dass es mit wenigen Änderungen in die Satzung einer Stiftung übernommen werden kann.

## Verhaltenskodex und Sicherheit

Alle Beteiligten befolgen den [Verhaltenskodex](CODE_OF_CONDUCT.md). Sicherheitsprobleme folgen dem Prozess in [`SECURITY.md`](SECURITY.md).
