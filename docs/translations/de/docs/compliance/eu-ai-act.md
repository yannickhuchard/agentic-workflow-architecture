---
translation_of: docs/compliance/eu-ai-act.md
source_sha256: ba8b061e6c2936a59f6be91ff10b70b5568575d663c0dd6666067511a857efc3
---
# AWA-Nachweise für die KI-Verordnung nutzen

Dieser Leitfaden zeigt, wie eine Organisation, die KI-gestützte Prozesse auf AWA betreibt, die Aufzeichnungen dieser Prozesse als Nachweis für ihre Pflichten aus der Verordnung (EU) 2024/1689 (KI-Verordnung) nutzt. Er ordnet dieselben Nachweise außerdem dem NIST AI Risk Management Framework 1.0 und ISO/IEC 42001:2023 zu.

AWA erzeugt Nachweise. Die Organisation entscheidet gemeinsam mit ihren Rechts- und Compliance-Beratern, ob ihr System in den Anwendungsbereich fällt, zu welcher Risikoklasse es gehört und ob die Nachweise jede Pflicht erfüllen. Der Nachweisbericht sagt dies in seiner ersten Zeile, und Abschnitt 32 der Spezifikation definiert ihn.

## Für wen dieser Leitfaden gedacht ist

- **Betreiber** von Hochrisiko-KI-Systemen, die den Betrieb des Systems überwachen, die menschliche Aufsicht zuweisen und seine Protokolle aufbewahren (Artikel 26).
- **Anbieter** von KI-Systemen, die als AWA-Workflows gebaut sind und Aufzeichnung, menschliche Aufsicht, Genauigkeit und Robustheit in das System einplanen (Artikel 12 bis 15) und es nach dem Inverkehrbringen beobachten (Artikel 72).
- **Prüferinnen, Prüfer und Compliance-Beauftragte**, die den Nachweisbericht lesen und jede Aussage auf die Aufzeichnungen zurückführen, auf denen sie beruht.

Die Geltungsbeginne der einzelnen Pflichten legen Artikel 113 der Verordnung und etwaige spätere Änderungen fest. Prüfen Sie die für Ihr System geltenden Daten.

## Wie AWA Nachweise erzeugt

AWA erzeugt Nachweise in drei Schritten.

1. **Der Workflow deklariert die Maßnahmen.** Ein Workflow-Dokument und seine Einsatzdatei legen fest, wer jeden Schritt ausführt, was jeder Schritt erreichen muss, welche Prüfungen für jedes Ergebnis gelten, wo eine Person entscheidet, welche Leitplanken Eingaben und Ausgaben untersuchen und wer was tun darf.
2. **Die Engine zeichnet auf, was geschehen ist.** Jeder Durchlauf schreibt ein Journal, an das nur angehängt wird (Abschnitt 9 der Spezifikation): jede Aktivität, jede Prüfung und ihr Ergebnis, jedes Modell und die Entscheidung, die es getroffen hat, jede Entscheidung einer Person und wer sie getroffen hat, jede Ablehnung, jede Leitplanke, die eingegriffen hat, und jeden Werkzeugaufruf.
3. **Der Nachweisbericht sagt, was die Aufzeichnungen zeigen.** `awa evidence` berechnet einen Bericht aus den Journalen (Abschnitt 32 der Spezifikation). Jede Aussage zitiert die Journaleinträge, auf denen sie beruht, und jeder Teil des Berichts nennt die Vorschriften, denen er dienen kann.

Da der Bericht aus dem Journal berechnet wird, erhalten zwei Personen, die ihn auf denselben Aufzeichnungen ausführen, denselben Bericht. Beide SDKs erzeugen aus denselben Journalen identische Berichte.

## Pflichten und die Nachweise, die ihnen dienen

Die Tabelle führt die Vorschriften auf, denen die Aufzeichnungen von AWA dienen, was AWA jeweils aufzeichnet und den Teil des Nachweisberichts, der es aussagt. Die Zuordnung ist informativ, wie Abschnitt 32.4 der Spezifikation erläutert.

| Vorschrift | Was sie verlangt | Was AWA aufzeichnet und tut | Berichtsteil |
|---|---|---|---|
| **Art. 12 Abs. 1** Aufzeichnungspflichten | Automatische Aufzeichnung von Ereignissen über die Lebensdauer des Systems | Das Journal jedes Durchlaufs, mit jedem Ereignis ab 1 nummeriert und ohne Lücken; Aufzeichnungen der Customer Journey für Prozesse, die sich über mehrere Durchläufe erstrecken | `operation`, `data`, `retention` |
| **Art. 12 Abs. 2** Protokollierung für Risiken, Beobachtung nach dem Inverkehrbringen und Betrieb | Protokolle, die Risikosituationen erkennbar machen, die Beobachtung nach dem Inverkehrbringen und die Überwachung durch den Betreiber unterstützen | Ablehnungen, Fehlschläge, erneute Versuche, Dead Letters, Eingriffe von Leitplanken, Warnungen und Verletzungen von Service-Levels, Werkzeugaufrufe nach Ziel | `refusals`, `failures`, `service_levels`, `tools`, `guardrails` |
| **Art. 12 Abs. 3 Buchst. d** Identifizierung der Personen, die Ergebnisse überprüfen (Systeme nach Anhang III Nummer 1 Buchstabe a) | Die Identität jeder an der Überprüfung von Ergebnissen beteiligten Person | Der Principal jeder Person, die eine Aufgabe abschließt oder genehmigt, mit jeder Genehmigung nach einer Regel des Vier-Augen-Prinzips | `oversight` |
| **Art. 13 Abs. 3 Buchst. b** Merkmale und Leistung | Informationen über die Genauigkeit und die Leistung des Systems | Jedes verwendete Modell, pro Aktivität, mit den Entscheidungen, die es getroffen hat; jede Vertragsprüfung und jedes Ergebnis einer Verifikation | `models`, `outcomes` |
| **Art. 13 Abs. 3 Buchst. d** Maßnahmen der menschlichen Aufsicht | Eine Beschreibung der Aufsichtsmaßnahmen | Eskalationen an eine Person, menschliche Entscheidungen, Abbrüche, Funktionstrennung und Regeln des Vier-Augen-Prinzips, Eskalationen durch Leitplanken | `oversight` |
| **Art. 13 Abs. 3 Buchst. f** Mechanismen für Protokolle | Wie Protokolle erfasst, gespeichert und ausgewertet werden | Die vorgehaltenen Aufzeichnungen, ihr Zeitraum, ihr Payload-Modus und die Journale selbst | `retention`, `data` |
| **Art. 14 Abs. 4** Wirksame menschliche Aufsicht | Personen, die die Ausgabe deuten, sich gegen sie entscheiden, sie außer Kraft setzen oder rückgängig machen und das System unterbrechen können | Ergebnisverträge, die an eine Person eskalieren, menschliche Aufgaben, eskalierende Leitplanken, Abbruch eines Durchlaufs; jede menschliche Entscheidung mit ihrem Principal und mit der Ausgabe, die sie ersetzt hat | `oversight`, `guardrails` |
| **Art. 14 Abs. 5** Überprüfung durch zwei Personen (Systeme nach Anhang III Nummer 1 Buchstabe a) | Getrennte Überprüfung durch mindestens zwei natürliche Personen | Regeln des Vier-Augen-Prinzips, die verschiedene Genehmigende zählen, und Funktionstrennung, die verhindert, dass die beantragende Person genehmigt | `oversight` |
| **Art. 15 Abs. 1** und **Abs. 3** Genauigkeit | Ein angemessenes Maß an Genauigkeit, mit angegebenen Kennzahlen | Ergebnisverträge und Verifikation bei jedem Ergebnis, mit jedem Bestehen und jeder Verletzung; Kennzahlen wie „Auf Anhieb richtig“; Evaluationsdatensätze und Bewertungen (Abschnitt 33) | `outcomes` |
| **Art. 15 Abs. 4** Robustheit | Widerstandsfähigkeit gegenüber Fehlern und Störungen, mit Redundanz und Sicherungsplänen | Erneute Versuche mit Backoff, Dead Letters, Modell-Fallback über Anbieter hinweg, Kompensation abgeschlossener Schritte, blockierende Leitplanken | `failures`, `compensations`, `refusals`, `guardrails` |
| **Art. 15 Abs. 5** Cybersicherheit | Widerstandsfähigkeit gegen Versuche, die Verwendung oder die Ausgaben des Systems zu verändern | Merkmale von Prompt-Injection in Eingaben und Werkzeugergebnissen, Autorisierungsentscheidungen zu jeder Handlung, Einsatzberechtigungen für Werkzeuge und Agenten | `refusals`, `guardrails` |
| **Art. 26 Abs. 2** Aufsicht durch kompetente Personen | Aufsicht, die Personen mit der nötigen Kompetenz, Ausbildung und Befugnis übertragen ist | Principals mit Rollen und Attributen sowie eine Richtlinie, die nur diese Rollen entscheiden lässt | `oversight` |
| **Art. 26 Abs. 5** Überwachung des Betriebs | Überwachung auf Grundlage der Betriebsanleitung | Kennzahlen (Abschnitt 21), OpenTelemetry-Traces (Abschnitt 26), Service-Levels (Abschnitt 23), der Nachweisbericht selbst | `operation`, `failures`, `service_levels`, `tools` |
| **Art. 26 Abs. 6** Aufbewahrung von Protokollen | Protokolle, die mindestens sechs Monate aufbewahrt werden, sofern anderes Recht nichts anderes vorsieht | Journale in einem Laufzeitverzeichnis oder einem gemeinsamen PostgreSQL-Speicher; der Bericht sagt, welche Aufzeichnungen über welchen Zeitraum vorgehalten werden | `retention`, `data` |

Andere Vorschriften stützen sich auf dieselben Aufzeichnungen:

- **Artikel 9 (Risikomanagementsystem)** und **Artikel 72 (Beobachtung nach dem Inverkehrbringen)** nutzen Evaluationsdatensätze aus aufgezeichneten Durchläufen, Schattendurchläufe eines Kandidaten neben der Produktion und das kontrafaktische Nachspielen aufgezeichneter Durchläufe unter einem geänderten Modell oder einer geänderten Regel (Abschnitte 20 und 33).
- **Artikel 11 (technische Dokumentation)** nutzt das Workflow-Dokument selbst, das die Logik des Prozesses festhält, und das Rezept (Abschnitt 14), das erklärt, wie der Prozess aufgebaut ist.
- **Artikel 73 (schwerwiegende Vorfälle)** und die Pflicht des Betreibers, den Anbieter zu informieren (Artikel 26 Absatz 5), nutzen das Journal jedes Durchlaufs, das die Abfolge der Ereignisse zeigt, die zu einem Vorfall geführt haben, sowie die Berichtsteile `failures` und `refusals`.

## Einen Einsatz für Nachweise einrichten

Ein Einsatz erzeugt brauchbare Nachweise, wenn er die Maßnahmen deklariert, die die Pflichten verlangen. Das durchgearbeitete Beispiel in [`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) nutzt jede der folgenden.

**1. Die Personen und die Agenten benennen.** `authorization.principals` des Einsatzes gibt jedem Agenten und jeder Anwendung eine Identität, und die authentifizierte Anfrage liefert die Identität jeder Person. Jede Entscheidung in den Aufzeichnungen nennt dann, wer sie getroffen hat.

```json
{ "id": "agent:assessor", "kind": "ai_agent", "name": "Damage assessment agent", "acts_for": { "roles": ["Damage assessor"] } }
```

**2. Festlegen, wer entscheiden darf.** Die Richtlinie erlaubt jeder Rolle die Handlungen, die sie braucht. Die Funktionstrennung verhindert, dass die Person, die einen Schadensfall eröffnet hat, ihn genehmigt, und eine Regel des Vier-Augen-Prinzips verlangt zwei verschiedene Genehmigende.

```json
"separation_of_duties": [{ "id": "opener-does-not-approve", "activities": ["Adjuster review"], "includes_starter": true }],
"four_eyes": [{ "id": "two-adjusters-approve", "activities": ["Adjuster review"], "approvals": 2 }]
```

Setzen Sie `record_allows` auf `true`, um neben jeder Ablehnung auch jede erlaubende Entscheidung aufzuzeichnen.

**3. Leitplanken hinzufügen.** Eine Leitplanke am Prüfpunkt `input` mit der Prüfung `prompt_injection` und der Aktion `escalate` übergibt eine manipulierte Eingabe an eine Person, bevor ein Agent sie sieht. Eine Leitplanke am Prüfpunkt `output` mit der Prüfung `personal_data` und der Aktion `redact` entfernt personenbezogene Daten aus dem, was Agenten schreiben. Das Journal zeichnet auf, wo eine Leitplanke eingegriffen hat und welche Art von Inhalt sie gefunden hat, und hält den gefundenen Text aus den Aufzeichnungen heraus.

**4. Jeder KI-Aktivität einen Ergebnisvertrag geben.** Ein Ausgabeschema, Nachbedingungen und eine Eskalation an eine Person machen jedes KI-Ergebnis prüfbar, und jede Prüfung erscheint im Teil `outcomes`.

**5. Die Journale aufbewahren.** Starten Sie den Server mit `AWA_DATA_DIR` für ein Laufzeitverzeichnis oder mit `AWA_RUNTIME_STORE` für einen gemeinsamen PostgreSQL-Speicher, und bewahren Sie die Journale für den Zeitraum auf, den Ihre Pflichten verlangen. `awa run --journal <file>` schreibt das Journal eines einzelnen Durchlaufs.

**6. Den Betrieb überwachen.** `awa measures` und `GET /api/v1/measures?format=openmetrics` liefern die Kennzahlen von Customer Journeys und Workflows, und die Variablen `OTEL_EXPORTER_OTLP_*` senden jeden Durchlauf an einen OpenTelemetry-Collector.

## Den Bericht erzeugen

Der Bericht wird aus einem Laufzeitverzeichnis oder aus Journaldateien berechnet.

```bash
awa evidence .awa --from 2026-09-01 --to 2026-10-01 --format html -o evidence.html
```

```bash
awa evidence examples/claims-settlement/evidence/journals --as-of 2026-11-26T09:00:00.000Z --format md -o evidence-report.md
```

| Option | Wirkung |
|---|---|
| `--from`, `--to` | Behält die Durchläufe und Customer Journeys, die im Zeitraum begonnen haben. Ein Kind-Durchlauf wird mit seinem Durchlauf der obersten Ebene behalten. |
| `--workflow` | Behält die Durchläufe der genannten Workflows, mit ihren Kind-Durchläufen. |
| `--format json\|md\|html` | JSON in der Form von `spec/json-schema/evidence-report.schema.json`, Markdown oder eine einzelne HTML-Seite. |
| `--as-of` | Legt den Zeitpunkt fest, zu dem der Bericht erstellt wird, sodass dieselben Aufzeichnungen immer denselben Bericht ergeben. |

Ein mit `awa serve` gestarteter Server bietet denselben Bericht unter `GET /api/v1/evidence` an. `awa evidence` des Python-SDK erzeugt aus denselben Journalen denselben Bericht.

## Das durchgearbeitete Beispiel

[`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) führt drei Kfz-Schadensfälle durch den Workflow zur Schadensregulierung, unter einem Einsatz mit Principals, einer Richtlinie, einer Funktionstrennung, einer Regel des Vier-Augen-Prinzips und zwei Leitplanken. Anschließend erzeugt es den Bericht in JSON, Markdown und HTML. Das Skript legt die Uhr und die Kennungen fest, sodass die Dateien bei jedem Lauf identisch sind.

| Schadensfall | Was geschieht | Wo der Bericht es aussagt |
|---|---|---|
| Routine | Der Schadensfall wird ohne eine Person reguliert. Eine fehlgeschlagene Vertragsprüfung und eine Zeitüberschreitung werden jeweils erneut versucht, und die Leitplanke schwärzt eine Telefonnummer und eine E-Mail-Adresse im Schreiben an die anspruchstellende Person. | `outcomes`, `failures`, `guardrails` |
| Geprüft | Die Entscheidungstabelle schickt einen teuren Schadensfall zur Prüfung. Der Sachbearbeiter, der ihn eröffnet hat, wird durch die Funktionstrennung abgelehnt, Alice genehmigt, eine zweite Genehmigung durch Alice wird durch die Regel des Vier-Augen-Prinzips abgelehnt, und Bob genehmigt. | `models`, `oversight`, `refusals`, `operation` |
| Injection | Die Beschreibung des Schadensfalls enthält Anweisungen an die Agenten. Die Eingabe-Leitplanke übergibt die Begutachtung und die Betrugsprüfung an einen erfahrenen Schadensregulierer, bevor ein Agent aufgerufen wird. | `guardrails`, `oversight` |

Jede Aussage zitiert ihre Aufzeichnungen in der Form `run 0000003f #37`: der Eintrag mit der Sequenznummer 37 im Journal des Durchlaufs, dessen Kennung mit `0000003f` beginnt. Eine Prüferin oder ein Prüfer öffnet dieses Journal und liest den Eintrag.

## Den Bericht lesen

Der Bericht hat zwölf Teile, immer in derselben Reihenfolge: `operation`, `models`, `oversight`, `outcomes`, `refusals`, `failures`, `compensations`, `service_levels`, `tools`, `data`, `retention` und `guardrails`. Jeder Teil beantwortet eine Frage, nennt die Vorschriften, denen er dienen kann, gibt eine Zusammenfassung der Anzahlen und führt seine Aussagen mit ihren Zitaten auf.

Der Bericht sagt, was die Aufzeichnungen zeigen. Drei Beurteilungen bleiben bei der Organisation:

- ob eine Maßnahme dem Risiko des Systems angemessen war, zum Beispiel ob eine Richtlinie die Aufsicht den richtigen Personen zugewiesen hat;
- was die Leitplanken untersucht und worin sie nichts gefunden haben, da das Journal die Fälle aufzeichnet, in denen eine Leitplanke eingegriffen hat;
- ob der Zeitraum, über den Aufzeichnungen vorgehalten werden, Artikel 26 Absatz 6 und dem Datenschutzrecht genügt.

## Checkliste für Betreiber

1. Entscheiden Sie mit Ihren Beratern, ob Ihr System in den Anwendungsbereich fällt und zu welcher Risikoklasse es gehört.
2. Geben Sie jedem Agenten, jeder Anwendung und jeder Person im Einsatz eine Identität.
3. Schreiben Sie eine Richtlinie, die nur kompetente Rollen entscheiden lässt, mit Funktionstrennung und Regeln des Vier-Augen-Prinzips, wo eine Entscheidung sie braucht.
4. Geben Sie jeder KI-Aktivität einen Ergebnisvertrag und, wo viel auf dem Spiel steht, eine Eskalation an eine Person.
5. Fügen Sie Eingabe- und Ausgabe-Leitplanken für Prompt-Injection und personenbezogene Daten hinzu.
6. Bewahren Sie die Journale in einem Laufzeitverzeichnis oder einem gemeinsamen Speicher für den Zeitraum auf, den Ihre Pflichten verlangen.
7. Erzeugen Sie den Nachweisbericht für jeden Überwachungszeitraum mit einem festen `--as-of`, und archivieren Sie ihn mit den Journalen, die er zitiert.
8. Sehen Sie in jedem Zeitraum die Teile `oversight`, `refusals`, `failures` und `guardrails` durch, und handeln Sie nach dem, was sie zeigen.

## Dieselben Nachweise für NIST AI RMF und ISO/IEC 42001

Jeder Teil des Berichts nennt außerdem die Funktionen des NIST AI RMF und die Abschnitte von ISO/IEC 42001, denen er dient.

| Berichtsteil | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|
| `operation` | MEASURE | 9.1, Anhang A.6 |
| `models` | MAP, MEASURE | Anhang A.6 |
| `oversight` | GOVERN, MANAGE | Anhang A.3, Anhang A.9 |
| `outcomes` | MEASURE | 9.1 |
| `refusals` | GOVERN, MANAGE | Anhang A.6 |
| `failures` | MANAGE | Anhang A.6 |
| `compensations` | MANAGE | |
| `service_levels` | MEASURE, MANAGE | |
| `tools` | MAP | Anhang A.10 |
| `data` | GOVERN | Anhang A.7 |
| `retention` | GOVERN | Anhang A.6 |
| `guardrails` | MEASURE, MANAGE | Anhang A.6, Anhang A.7 |

## Referenzen

- Abschnitt 32 der Spezifikation, Nachweise: [`docs/specification.md`](../specification.md#32-evidence)
- Abschnitte 30 (Identität und Autorisierung) und 31 (Leitplanken) der Spezifikation
- Das Schema des Berichts: [`spec/json-schema/evidence-report.schema.json`](../../spec/json-schema/evidence-report.schema.json)
- Der Befehl: [`awa evidence`](../../sdk/typescript/docs/cli-guide.md#awa-evidence)
