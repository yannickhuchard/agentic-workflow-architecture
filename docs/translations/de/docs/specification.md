---
translation_of: docs/specification.md
source_sha256: 9850698e9ae53ab0190b45a3ade58c35ac7ae0ad2eae04a7d8c3de9c9f69de97
---
# AWA-Spezifikation

**Version 1.1 (Entwurf)**

Agentic Workflow Architecture (AWA) ist eine Spezifikation, um Workflows zu definieren, auszuführen, zu beobachten und aus ihnen zu lernen, in denen Menschen, KI-Agenten, Roboter und Anwendungen zusammenarbeiten.

Der englische Text dieses Dokuments ist normativ. Wo er und ein SDK voneinander abweichen, hat das Dokument recht und das SDK einen Fehler.

## Inhaltsverzeichnis

1. [Geltungsbereich](#1-scope)
2. [Konformität](#2-conformance)
3. [Terminologie](#3-terminology)
4. [Dokumente](#4-documents)
5. [Ausführungssemantik](#5-execution-semantics)
6. [Bedingungsausdrücke](#6-condition-expressions)
7. [Verifikation](#7-verification)
8. [Referenz des Datenmodells](#8-data-model-reference)
9. [Ausführungsjournal](#9-execution-journal)
10. [Resilienz](#10-resilience)
11. [Ergebnisverträge](#11-outcome-contracts)
12. [Modellbindung](#12-model-binding)
13. [Ablaufsteuerung](#13-flow-control)
14. [Einen Durchlauf erklären](#14-explaining-a-run)
15. [Wissen](#15-knowledge)
16. [Modellentscheidungen](#16-model-decisions)
17. [Tools](#17-tools)
18. [Geschäftsereignisse](#18-business-events)
19. [Customer Journeys](#19-journeys)
20. [Kontrafaktisches Nachspielen](#20-counterfactual-replay)
21. [Kennzahlen](#21-measures)
22. [Kontexte](#22-contexts)
23. [Service-Level](#23-service-levels)
24. [Sub-Workflows](#24-sub-workflows)
25. [Einen Workflow ändern, während Durchläufe laufen](#25-changing-a-workflow-while-runs-are-in-flight)
26. [Telemetrie](#26-telemetry)
27. [Austausch](#27-interchange)
28. [Agenten über A2A](#28-agents-over-a2a)
29. [Hosts mit gemeinsamem Speicher](#29-hosts-that-share-a-store)
30. [Identität und Autorisierung](#30-identity-and-authorization)
31. [Leitplanken](#31-guardrails)
32. [Nachweise](#32-evidence)
33. [Evaluierung](#33-evaluation)

## 1. Geltungsbereich

AWA standardisiert vier Dinge:

- **Das Dokument**: wie ein Workflow niedergeschrieben wird (Abschnitt 4).
- **Das Verhalten**: was eine Engine mit diesem Dokument tut (Abschnitte 5 bis 7).
- **Die Aufzeichnung**: was eine Engine während der Ausführung festhält, damit ein Durchlauf erklärt, wiedergegeben und neu aufgebaut werden kann (Abschnitte 9 und 14).
- **Das Wissen**: wie das, was aus Durchläufen gelernt wurde, bewahrt und ausgetauscht wird (Abschnitt 15).

Das Leitprinzip lautet **festes Ergebnis, freie Strategie**. Ein KI-Agent kann ein Ergebnis in verschiedenen Durchläufen auf verschiedenen Wegen erreichen. AWA versucht nicht, den Weg festzulegen. Es legt fest, was für das Ergebnis gelten muss, zeichnet auf, wie das Ergebnis erreicht wurde, und lehnt Ergebnisse ab, die es nicht verifizieren kann.

## 2. Konformität

Die Schlüsselwörter MUSS, DARF NICHT, SOLLTE, SOLLTE NICHT und KANN sind wie in RFC 2119 zu verstehen.

### 2.1 Konformitätsstufen

Eine Implementierung beansprucht eine oder mehrere Stufen. Jede Stufe hat Testfälle in `spec/conformance/`, die mit dem Namen der Stufe gekennzeichnet sind.

| Stufe | Eine Implementierung auf dieser Stufe | Abschnitte |
|---|---|---|
| `document` | Liest AWA-Dokumente und wendet die Schema- und Integritätsvalidierung an | 4 |
| `core` | Führt Sequenzen und bedingtes Routing aus und meldet das Ergebnis des Durchlaufs | 5.1 bis 5.4, 5.7, 6 |
| `decision` | Wertet Entscheidungstabellen aus | 5.5 |
| `verified` | Wendet Verifikationsrichtlinien an und lehnt im Zweifel ab | 7 |
| `recorded` | Schreibt das Ausführungsjournal | 9 |
| `resilient` | Wiederholt Versuche, legt Dead Letters ab und stellt Durchläufe wieder her | 10 |
| `contract` | Setzt Ergebnisverträge, Budgets und Eskalation durch | 11 |
| `routing` | Löst Modellreferenzen auf und leitet Modellaufrufe über Klassen mit geordneten Ausweichoptionen | 12 |
| `flow` | Parallele Verzweigung und Zusammenführung, Ereignisse, Timer und Kompensation | 13 |
| `knowledge` | Destilliert Journale zu Wissen, das kumuliert, und gibt Akteuren nur, was eine Person geprüft hat | 15.1 bis 15.4 |
| `events` | Veröffentlicht Geschäftsereignisse und hält Token zurück, bis eines eintrifft oder eine Frist verstreicht | 18 |
| `model_decision` | Lässt ein Modell an einem Entscheidungsknoten entscheiden, innerhalb aufgezählter Optionen | 16 |
| `tools` | Führt Tool-Aufrufe über einen einzigen Runner aus, der sie ablehnt, aufzeichnet und begrenzt | 17 |
| `journeys` | Beherbergt Customer Journeys: Phasen, Auslöser, Ausgänge, Kontaktpunkte, Stimmung, mehrere Customer Journeys und einen Host, der neu startet | 19 |
| `replay` | Spielt einen aufgezeichneten Durchlauf unter einem geänderten Workflow oder Modell nach und berichtet den Unterschied | 20 |
| `measures` | Berechnet die Kennzahlen von Customer Journeys und Workflows aus dem, was aufgezeichnet wurde | 21 |
| `contexts` | Gibt einer Aktivität die Kontexte, an die sie gebunden ist, und keine anderen, und lehnt Schreibvorgänge ab, die ihre Bindungen nicht erlauben | 22 |
| `service_levels` | Vergleicht die Zeit, die Arbeit braucht, mit dem, was zugesagt wurde, und zeichnet Warnungen und Verletzungen auf | 23 |
| `subworkflows` | Erledigt eine Aktivität durch einen Kind-Durchlauf eines anderen Workflows, unter dem Vertrag, der Verifikation, den Wiederholungen, den Wartezuständen und dem Abbruch der Aktivität, wobei beide Durchläufe in ihren Journalen verknüpft sind | 24 |
| `versioning` | Hält Durchläufe auf der Version ihres Workflows, mit der sie begonnen haben, und überführt einen ruhenden Durchlauf in eine andere Version durch einen expliziten Plan, der zuvor vollständig geprüft, mit benannten Gründen abgelehnt und aufgezeichnet wird | 25 |
| `telemetry` | Leitet OpenTelemetry-Traces aus dem Journal und der Aufzeichnung der Customer Journey ab, mit Kennungen, die jede Implementierung teilt, und exportiert sie, ohne je einen Durchlauf aufzuhalten | 26 |
| `interchange` | Importiert und exportiert BPMN 2.0 und DMN verlustfrei, lehnt ab, was AWA nicht ausdrücken kann, und exportiert CNCF Serverless Workflow 1.0 | 27 |
| `a2a` | Lässt einen über das Agent2Agent-Protokoll erreichten Agenten eine Aktivität erledigen, unter demselben Vertrag, derselben Verifikation, denselben Berechtigungen und derselben Aufzeichnung wie jeden Akteur | 28 |
| `authorization` | Weiß, wer handelt (Personen, Agenten, Anwendungen), entscheidet mit der Richtlinie des Deployments, ob sie es dürfen, mit Vorrang der Ablehnung, Ablehnung als Standard, Funktionstrennung und Vier-Augen-Prinzip, lehnt mit `FORBIDDEN` ab und zeichnet auf, wer was getan hat und wer abgelehnt wurde | 30.1 bis 30.6 |
| `shared_store` | Lässt mehrere Hosts Customer Journeys und Durchläufe in einem Speicher halten und jede Arbeit übernehmen, mit dem Ergebnis eines einzigen Hosts: kein Ereignis doppelt übernommen oder verloren, keine Aufzeichnung mit einer Lücke | 29 |
| `guardrails` | Prüft zur Laufzeit, was in KI-Agenten und Tools hineingeht und aus ihnen herauskommt, blockiert, schwärzt, wiederholt, eskaliert oder warnt wie deklariert und zeichnet jeden Befund ohne das auf, worauf er zutraf | 31 |
| `evidence` | Berechnet Nachweisberichte aus Journalen und Aufzeichnungen von Customer Journeys, wobei jede Aussage die Einträge nennt, auf denen sie beruht: was lief, Kind-Durchläufe eingeschlossen, wer handelte und wer abgelehnt wurde, was Personen entschieden und genehmigt haben und was Leitplanken gefunden haben | 32 |
| `evaluation` | Erstellt Evaluierungsdatensätze aus Journalen und bewertet einen Kandidaten daran | 33.1 bis 33.4 |

Eine Implementierung DARF eine Stufe NICHT beanspruchen, wenn sie nicht jeden mit dieser Stufe gekennzeichneten Testfall besteht. Sie MUSS die Testfälle melden, die sie überspringt; sie DARF sie NICHT stillschweigend auslassen.

### 2.2 Aktuelle Implementierungen

| SDK | Beanspruchte Stufen |
|---|---|
| TypeScript (Referenz) | `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` mit PostgreSQL, über das optionale Paket `pg`). Eingebaute MCP- und gRPC-Executors (17.7, 17.8); stellt Workflows als A2A-Agenten bereit (28.8) |
| Python | jede Stufe: `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` mit PostgreSQL, über das Extra `postgres`). Eingebaute MCP- und gRPC-Executors (gRPC mit dem Extra `grpc`); stellt Workflows als A2A-Agenten bereit. Ohne das Rezept und ohne Austausch im Open Knowledge Format |
| Java | keine: ein Datenmodell, das Dokumente der Version 1.1 originalgetreu liest und schreibt, ohne sie zu validieren, und keine Engine |

### 2.3 Versionen

Zwei Dinge tragen eine Version, und sie sind voneinander unabhängig.

| Was | Version | Wo sie erscheint | Ändert sich, wenn |
|---|---|---|---|
| Die Spezifikation | `major.minor`, z. B. 1.1 | `awa_version` in Dokumenten, `spec_version` in Journalereignissen | Sich die Regeln in diesem Dokument ändern |
| Ein SDK | Semantische Version, z. B. 2.0.0 | Das Paket | Sich sein Verhalten ändert: Major für jede Änderung, durch die ein bisher gültiger Workflow fehlschlägt oder sich anders verhält, Minor für Ergänzungen, Patch für Korrekturen |

| SDK | Implementiert die Spezifikation |
|---|---|
| TypeScript 1.x, Python 1.x | 1.0 |
| TypeScript 2.x, Python 2.x | 1.1 |

Ein SDK ging für die Spezifikation 1.1 von 1.x auf 2.0 über, weil 1.1 strenger ist: Anhang B führt auf, was sich geändert hat.

### 2.4 Normative und informative Artefakte

Die JSON-Schemas in `spec/json-schema/` und dieses Dokument sind normativ. Die Avro-, OpenAPI-, GraphQL- und PostgreSQL-DDL-Dateien in `spec/` sind informative Projektionen desselben Modells, die mit Version 1.1 Schritt halten; wo sie von den JSON-Schemas abweichen, gelten die JSON-Schemas. Das XML-Schema `spec/xsd/awa-interchange.xsd` definiert den Namensraum `awa:`, den BPMN- und DMN-Exporte verwenden (27.7).

## 3. Terminologie

- **Workflow**: ein gerichteter Graph aus Knoten, die durch Kanten verbunden sind.
- **Knoten**: eine Aktivität, ein Ereignis oder ein Entscheidungsknoten.
- **Aktivität**: eine Arbeitseinheit, die von einem Akteur erledigt wird.
- **Akteur**: wer eine Aktivität erledigt: `human`, `ai_agent`, `robot` oder `application`.
- **Kante**: eine gerichtete Verbindung von einem Quellknoten zu einem Zielknoten, optional mit einer Bedingung.
- **Durchlauf**: eine Ausführung eines Workflows.
- **Token**: die Markierung des Fortschritts innerhalb eines Durchlaufs. Ein Token befindet sich an genau einem Knoten und trägt Daten.
- **Engine**: Software, die Durchläufe ausführt.

## 4. Dokumente

### 4.1 Form

Ein AWA-Dokument ist ein JSON-Objekt in einer von zwei Formen:

- **Workflow-Form**: Das Objekt ist ein Workflow und validiert gegen `workflow.schema.json`. Dies ist die kanonische Form.
- **Umschlagform**: Das Objekt hat eine Eigenschaft `workflow`, die einen Workflow enthält, und keine eigene Eigenschaft `activities`.

Ein Prozessor MUSS beide Formen akzeptieren. Ein Dokument SOLLTE in `awa_version` die Version der Spezifikation angeben, auf die es abzielt (für diese Version `"1.1"`).

### 4.2 Kennungen

Jede `id` und jeder Verweis auf eine solche MUSS eine UUID sein. Die Kennungen von Aktivitäten, Ereignissen, Entscheidungsknoten und Kanten MÜSSEN innerhalb eines Workflows eindeutig sein.

### 4.3 Validierung

Ein Prozessor MUSS ein Dokument in zwei Stufen validieren und MUSS ein Dokument zurückweisen, das eine davon nicht besteht. Er DARF ein ungültiges Dokument NICHT ausführen.

**Schemavalidierung.** Der Workflow validiert gegen `workflow.schema.json`.

**Integritätsvalidierung.** Alle folgenden Bedingungen gelten:

| Regel | Fehlercode |
|---|---|
| `source_id` und `target_id` jeder Kante benennen einen Knoten im Workflow | `invalid_reference` |
| Jede Kontextbindung benennt einen Kontext im Workflow | `invalid_reference` |
| Die `output_edge_id` jeder Entscheidungsregel und jede `default_output_edge_id` benennen eine Kante, deren Quelle dieser Entscheidungsknoten ist | `invalid_reference` |
| Kennungen von Knoten und Kanten sind eindeutig | `duplicate_id` |
| Jede `condition` einer Kante und jede Nachbedingung ist ein gültiger Bedingungsausdruck (Abschnitt 6); jeder Eintrag einer Entscheidungstabelle ist ein gültiger Eintrag (5.5.1) | `invalid_expression` |
| Jede Entscheidungsregel hat einen Eingabeeintrag pro Eingabespalte und einen Ausgabeeintrag pro Ausgabespalte | `invalid_rule` |
| Jede `compensation.activity_id` benennt eine Aktivität im Workflow | `invalid_reference` |
| Kein Kompensationshandler ist das Ziel einer Kante | `invalid_compensation` |
| Jedes Timer-Ereignis hat eine gültige `event_definition.duration` | `invalid_timer` |
| Jedes Nachrichten- oder Signalereignis hat `event_definition.name`; ein `timeout` ist eine gültige Dauer; eine `timeout_edge_id` benennt eine Kante, die das Ereignis verlässt | `invalid_event` |
| Kein Knoten ist die Quelle von mehr als einer Kante mit `is_default: true` | `multiple_default_edges` |
| Jede Leitplanke ist widerspruchsfrei: Ihre Aktion ist an jedem ihrer Prüfpunkte erlaubt, sie schwärzt nur mit einer Prüfung, die Positionen liefert, eine Leitplanke an einem Tool hat nur Tool-Prüfpunkte, ihre Muster kompilieren und ihre Marker existieren, eine Größenprüfung hat ein Limit, und keine zwei Leitplanken teilen sich eine `id` (31.11). Ein Ausdruck einer `topic`-Prüfung ist ein gültiger Bedingungsausdruck (`invalid_expression`) | `invalid_guardrail` |

### 4.4 Erweiterung

Prozessoren MÜSSEN Eigenschaften ignorieren, die sie nicht kennen, und MÜSSEN sie beim Umschreiben eines Dokuments erhalten. Erweiterungseigenschaften SOLLTEN mit einem Präfix gefolgt von einem Doppelpunkt in einen Namensraum gestellt werden (zum Beispiel `acme:cost_centre`), damit sie nicht mit künftigen Versionen dieser Spezifikation kollidieren können.

## 5. Ausführungssemantik

### 5.1 Durchläufe und Token

Ein Durchlauf beginnt mit einem Token. Parallele Verzweigungen (13.1) erzeugen weitere. Ein Token hat einen Status:

| Status | Bedeutung |
|---|---|
| `active` | Die Engine wird den aktuellen Knoten des Tokens verarbeiten |
| `waiting` | Das Token ist angehalten, bis eine externe Partei es fortsetzt |
| `completed` | Das Token hat einen Knoten ohne ausgehende Kanten erreicht |
| `failed` | Das Token konnte nicht fortfahren |
| `cancelled` | Das Token wurde zurückgezogen, weil der Durchlauf fehlgeschlagen ist (13.3) |
| `joining` | Das Token steht an einer Zusammenführung und wartet auf die anderen Zweige (13.2) |
| `joined` | Das Token wurde an einer Zusammenführung mit einem anderen vereinigt (13.2) |

### 5.2 Daten

Ein Token trägt ein JSON-Objekt, seine Daten.

- Die Daten beginnen als die Eingabe, die beim Start des Durchlaufs übergeben wird.
- Wenn eine Aktivität endet, wird ihr Ergebnisobjekt Eigenschaft für Eigenschaft in die Daten des Tokens übernommen. Spätere Werte ersetzen frühere Werte derselben Eigenschaft.
- Hat das Ergebnis eine Eigenschaft `output`, die ein JSON-Objekt ist, werden auch die Eigenschaften dieses Objekts übernommen. Die Ergebnisfelder eines KI-Agenten sind daher direkt adressierbar: Nachdem ein Agent `{ "output": { "score": 9 } }` zurückgibt, ist die Bedingung `score > 5` wahr.
- Die Engine zeichnet das Ergebnis jeder Aktivität außerdem unter `activities.<activity id>.output` auf, damit ein Ergebnis nicht verloren geht, wenn eine spätere Aktivität einen Eigenschaftsnamen wiederverwendet.
- Eigenschaften, deren Namen mit `_` beginnen, sind der Engine vorbehalten. Eine Engine MUSS sie aus der Eingabe eines Durchlaufs entfernen, damit kein Aufrufer Zustände der Engine wie einen Wartezustand oder eine Fortsetzung setzt.

Bedingungen (Abschnitt 6) werden gegen die Daten des Tokens ausgewertet.

### 5.3 Start und Sequenz

Der Startknoten ist der erste der folgenden, der existiert:

1. Das erste Ereignis in Dokumentreihenfolge mit `event_type: "start"`.
2. Die erste Aktivität in Dokumentreihenfolge, die nicht Ziel einer Kante und kein Kompensationshandler (13.6) ist.
3. Die erste Aktivität im Dokument.

Eine Engine verarbeitet ein aktives Token, indem sie die Aktivität an seinem Knoten mit dem Akteur der Aktivität ausführt und das Token dann weiterleitet (5.4).

### 5.4 Routing

Wenn ein Token eine Aktivität oder ein Ereignis verlässt, wählt die Engine ausgehende Kanten wie folgt aus und hält beim ersten zutreffenden Schritt an:

1. Der Knoten hat keine ausgehenden Kanten: Das Token ist `completed`.
2. Die erste Kante in Dokumentreihenfolge, deren `condition` zu wahr ausgewertet wird. Sie wird allein genommen.
3. Die Kante mit `is_default: true`. Sie wird allein genommen.
4. Jede Kante ohne `condition`. Eine solche Kante ist eine Sequenz; mehrere sind eine parallele Verzweigung (13.1).
5. Andernfalls gibt es keine Route: Das Token ist `failed` mit dem Fehlercode `NO_ROUTE`.

Eine Engine DARF eine Kante, deren Bedingung zu falsch ausgewertet wurde, NICHT wählen. Insbesondere DARF sie NICHT auf „die erste Kante“ zurückfallen, wenn Bedingungen existieren und keine wahr ist.

### 5.5 Entscheidungsknoten

Ein Entscheidungsknoten leitet ein Token weiter. Er erledigt keine Arbeit. Was entscheidet, ist eines der Folgenden:

| Entschieden durch | Feld | Art |
|---|---|---|
| Eine Entscheidungstabelle | `decision_table` | AWA-eigen, deterministisch, hier spezifiziert. Jede Engine wertet sie auf dieselbe Weise aus |
| Eine externe Entscheidungs-Engine | `decision_engine` | Eine Regel-Engine, die das Deployment bereits betreibt (5.5.4) |
| Ein Sprachmodell | `decision_model` | Für Ermessensentscheidungen, die sich nicht als Regeln schreiben lassen (Abschnitt 16) |

Ein Knoten hat eine Tabelle oder eine externe Engine, nicht beides, und KANN für die Fälle, die diese unentschieden lassen, ein Modell hinzufügen.

#### 5.5.1 Einträge

Jede Regel hat genau einen Eingabeeintrag pro Eingabespalte. Ein Eintrag ist ein Test, der auf die Eigenschaft der Token-Daten angewendet wird, die die Spalte benennt.

```
entry   := "-" | "*" | ""                          any value
         | "not(" tests ")"                        none of the tests holds
         | tests
tests   := test ( "," test )*                      at least one test holds
test    := "null" | "not null"
         | ( ">" | ">=" | "<" | "<=" | "=" | "==" | "!=" | "<>" ) literal
         | ( "[" | "(" ) literal ".." literal ( "]" | ")" )
         | "in" "(" literal ( "," literal )* ")"
         | "not in" "(" literal ( "," literal )* ")"
         | "contains(" string ")" | "starts with" string | "ends with" string | "matches(" string ")"
         | literal                                 equality
literal := number | "string" | 'string' | true | false | word
```

- Ein Wert **fehlt**, wenn die Eigenschaft nicht vorhanden oder null ist. Ein fehlender Wert erfüllt nur `-`, `null` und Tests, die Verneinungen sind: `!=`, `not in`, `not(...)`.
- Gleichheit mit einer Zahl vergleicht numerisch; mit einem booleschen Wert mit diesem booleschen Wert; andernfalls als Text. Ein bloßes `word` ist Text.
- `>`, `>=`, `<`, `<=` und Bereiche vergleichen numerisch, wenn das Literal eine Zahl ist, und sind falsch, wenn der Wert keine Zahl ist. Ist das Literal Text, vergleichen sie als Text, was Datums- und Zeitangaben nach ISO 8601 korrekt ordnet.
- In einem Bereich schließen `[` und `]` die Grenze ein; `(` und `)` schließen sie aus.
- `matches` nimmt einen regulären Ausdruck, der überall im Wert gefunden wird, sofern er nicht verankert ist.

Ein Eintrag, der nicht der Grammatik entspricht, ist ein Fehler. Ein Prozessor MUSS ihn bei der Validierung zurückweisen (`invalid_expression`), wie er es auch bei einer Regel MUSS, deren Anzahl an Eingabe- oder Ausgabeeinträgen von der Anzahl der Spalten abweicht (`invalid_rule`). Die Datei `spec/conformance/unary-tests.json` enthält Einträge, Werte und erwartete Ergebnisse, die jede Implementierung reproduzieren MUSS.

#### 5.5.2 Trefferrichtlinien

Eine Regel trifft zu, wenn jeder ihrer Einträge erfüllt ist. Die Trefferrichtlinie legt fest, welche zutreffende Regel entscheidet.

| Trefferrichtlinie | Entscheidende Regel | Wenn die Treffer der Richtlinie widersprechen |
|---|---|---|
| `first` | Die erste zutreffende Regel in Dokumentreihenfolge | |
| `unique` | Die einzige zutreffende Regel | Mehr als eine Regel trifft zu: Konflikt |
| `any` | Eine beliebige zutreffende Regel, da alle dieselben Ausgaben und dieselbe Kante liefern müssen | Zwei zutreffende Regeln unterscheiden sich: Konflikt |
| `priority` | Die zutreffende Regel mit der höchsten `priority` (Standard 0); unter gleichen die frühere | |
| `collect`, `rule_order` | Alle zutreffenden Regeln. Jede Ausgabe ist die Liste ihrer Werte in Dokumentreihenfolge. Die Kante ist die der ersten zutreffenden Regel, die eine benennt | |

Ein **Konflikt** ist ein Mangel der Tabelle, kein Ergebnis des Routings. Das Token MUSS mit dem Fehlercode `DECISION_CONFLICT` fehlschlagen. Eine Engine DARF bei einem Konflikt NICHT die Standardkante nehmen, denn das würde den Mangel verbergen.

Bei `unique` und `any` MUSS eine Engine jede Regel auswerten, da sie einen Konflikt sonst nicht erkennen kann.

#### 5.5.3 Ausgaben und Routing

Die Ausgaben der entscheidenden Regel, benannt durch die Ausgabespalten, werden **in die Daten des Tokens übernommen**. Eine spätere Bedingung oder ein weiterer Entscheidungsknoten kann daher nutzen, was eine Entscheidung abgeleitet hat. Entscheidungsknoten KÖNNEN direkt miteinander verbunden werden; der zweite liest die Ausgaben des ersten. Die Engine bewahrt außerdem jede Entscheidung unter `decisions.<node id>` auf.

Das Token bewegt sich entlang der `output_edge_id` der entscheidenden Regel. Benennt die Regel keine oder trifft keine Regel zu, bewegt sich das Token entlang der `default_output_edge_id` des Knotens. Gibt es keine, schlägt das Token mit `NO_ROUTE` fehl.

#### 5.5.4 Externe Entscheidungs-Engines

Entscheidungstabellen decken Entscheidungen ab, die aus einem einzigen Durchgang über die Fakten bestehen. Manche Organisationen halten ihre Regeln bereits in einer Produktionsregel-Engine mit Vorwärtsverkettung oder in einem Entscheidungsdienst. Ein Entscheidungsknoten KANN statt einer Tabelle eine solche Engine befragen:

| Feld | Bedeutung |
|---|---|
| `name` | Die Engine, wie sie vom Deployment registriert ist |
| `ruleset` | Was die Engine auswerten soll. Seine Bedeutung bestimmt die Engine |
| `options` | Die einzig möglichen Entscheidungen: jeweils eine `id` und die `output_edge_id`, die sie nimmt |
| `inputs` | Die Eigenschaften der Token-Daten, die die Engine erhält. Standard: alle |
| `config` | Wird unverändert an die Engine übergeben |

Die Engine erhält den Knoten, das Regelwerk, die Optionen und die Fakten und gibt die `id` einer Option zurück. Sie KANN außerdem Ausgaben zurückgeben, die in die Daten des Tokens übernommen werden, eine Erklärung und die Namen der Regeln, die gefeuert haben.

Die Engine ist so begrenzt wie ein Entscheidungsmodell. Eine Option, die nicht angeboten wurde, keine Option oder ein Fehlschlag der Engine ist **keine Entscheidung**: Das Modell des Knotens entscheidet, wenn er eines hat, andernfalls wird die Standardkante genommen, andernfalls schlägt das Token fehl. Ist die Engine, die ein Knoten benennt, nicht registriert, schlägt das Token mit `VALIDATION_ERROR` fehl; eine Engine DARF die Entscheidung NICHT auf andere Weise treffen.

Diese Spezifikation definiert nicht, wie eine externe Engine ihre Regeln auswertet. Ein Workflow, der eine solche nutzt, ist nur auf Deployments portierbar, die eine Engine dieses Namens registrieren. Workflows, die portierbar sein sollen, SOLLTEN Entscheidungstabellen verwenden.

### 5.6 Warten

Eine Aktivität, die von einem Akteur `human` erledigt wird, KANN ihr Token im Zustand `waiting` lassen. Die Engine setzt das Token fort, wenn die Aufgabe erledigt ist, übernimmt die Ausgabe der Person in die Daten des Tokens und leitet es weiter (5.4).

### 5.7 Ergebnis des Durchlaufs

Ein Durchlauf hat einen Status, der sich aus seinen Token ergibt:

| Status des Durchlaufs | Bedingung |
|---|---|
| `running` | Mindestens ein Token ist `active` |
| `waiting_human` | Kein Token ist `active`, und mindestens eines ist `waiting` auf eine Person |
| `waiting_event` | Kein Token ist `active`, keines wartet auf eine Person, und mindestens eines ist `waiting` auf ein Geschäftsereignis (18.3) |
| `failed` | Mindestens ein Token ist `failed` (die anderen werden dann abgebrochen, 13.3) |
| `completed` | Jedes Token ist `completed` oder `joined` |
| `cancelled` | Der Host hat den Durchlauf zurückgezogen (5.8) |

Eine Engine DARF für einen Durchlauf, in dem ein Token fehlgeschlagen ist, NICHT `completed` melden.

Wenn eine Aktivität einen Fehler auslöst, ist ihr Token `failed`, und die Fehlermeldung wird in den Daten des Tokens als `_error` aufgezeichnet.

### 5.8 Abbruch

Ein Host KANN einen Durchlauf, der noch kein Ergebnis erreicht hat, zurückziehen, weil die Arbeit nicht mehr gewünscht ist: Der Kunde hat zurückgezogen, die Bestellung wurde ersetzt. Die Engine bricht jedes Token ab, das `active`, `waiting` oder `joining` ist (`token.cancelled` mit dem Grund `run_cancelled`), kompensiert wie bei einem Fehlschlag (13.6) und zeichnet `run.cancelled` mit dem Grund auf, den der Host angegeben hat. Der Durchlauf ist `cancelled`; er ist weder `completed` noch `failed` und nimmt keine weiteren Ereignisse an. Einen Durchlauf abzubrechen, der bereits ein Ergebnis erreicht hat, ändert nichts.

## 6. Bedingungsausdrücke

Für Bedingungen an Kanten und für Verifikationskriterien wird eine einzige Ausdruckssprache verwendet.

### 6.1 Grammatik

```
expr     := and ( "||" and )*
and      := unary ( "&&" unary )*
unary    := "!" unary | "(" expr ")" | test
test     := "typeof" path "==" word
          | path "exists"
          | path operator literal
          | path
operator := "==" | "!=" | ">=" | "<=" | ">" | "<"
path     := name ( "." name )*
literal  := number | "string" | 'string' | true | false | null | word
```

### 6.2 Auswertung

- Ein `path` wird gegen die Daten aufgelöst, eine Eigenschaft pro Segment. Fehlt ein Segment, **fehlt** der Pfad.
- `path` allein ist wahr, wenn der Wert vorhanden und wahrheitsähnlich ist (nicht `false`, `0`, `""` oder `null`).
- `path exists` ist wahr, wenn die Eigenschaft vorhanden ist, auch wenn ihr Wert `null` ist.
- `typeof path == word` vergleicht mit einem der Werte `string`, `number`, `boolean`, `object`, `array`, `null`, `undefined`.
- Ein bloßes `word` rechts von einem Operator ist ein String-Literal: `status == approved` und `status == "approved"` sind derselbe Test.
- `==` gegen eine Zahl vergleicht numerisch; gegen einen booleschen Wert mit diesem booleschen Wert; gegen `null` ist es wahr, wenn der Wert fehlt oder null ist; andernfalls wird als Strings verglichen.
- `>`, `>=`, `<`, `<=` gegen eine Zahl vergleichen numerisch. Sie sind falsch, wenn der Wert fehlt oder keine Zahl ist.
- `!=` ist die Verneinung von `==`. Ein fehlender Wert ist daher keinem Literal ungleich null gleich.

### 6.3 Fehler

Die Auswertung hat keine Nebenwirkungen. Ein Ausdruck, der nicht der Grammatik entspricht, ist ein Fehler. Ein Prozessor MUSS ihn bei der Validierung zurückweisen (4.3) und DARF ihn NICHT als wahr oder falsch behandeln.

## 7. Verifikation

Eine Aktivität KANN eine Richtlinie `verification` tragen: Abnahmekriterien, die ihre Ausgabe erfüllen muss, bevor das Token fortfahren darf.

### 7.1 Modi

| Modus | Wie die Kriterien ausgewertet werden |
|---|---|
| `schema_only` | Der `expression` jedes Kriteriums wird gegen die Ausgabe ausgewertet. Deterministisch. |
| `ai_judge` | Ein Modell bewertet jedes Kriterium und gibt pro Kriterium Bestanden oder Nicht bestanden mit Belegen zurück. |
| `custom` | Ein bei der Engine registrierter Verifizierer. |

### 7.2 Urteil

Jedes Kriterium besteht oder besteht nicht. Die Punktzahl ist die Summe der Gewichte der bestandenen Kriterien geteilt durch die Summe aller Gewichte. Das Urteil ist `pass`, wenn jedes Kriterium mit `required: true` besteht **und** die Punktzahl mindestens `pass_threshold` beträgt. Andernfalls ist es `fail`. Konnte die Verifikation selbst nicht durchgeführt werden, ist das Urteil `error`.

### 7.3 Im Zweifel ablehnen

Die Verifikation MUSS im Zweifel ablehnen:

- Das Token fährt nur bei einem Urteil `pass` fort. Bei `fail` oder `error` schlägt die Aktivität fehl.
- Ein Kriterium, das nicht ausgewertet werden kann (zum Beispiel kein `expression` im Modus `schema_only`), ist nicht erfüllt.
- Eine Engine DARF den Modus, den die Richtlinie benennt, NICHT durch einen schwächeren ersetzen. Eine Richtlinie `custom` ohne registrierten Verifizierer ergibt `error`.
- Eine Antwort des bewertenden Modells, die sich nicht parsen lässt, ergibt Nicht bestanden für jedes Kriterium.

### 7.4 Wiederholung

Ist das Urteil `fail`, ist der Akteur `ai_agent` und ist `retry_with_feedback` wahr, führt die Engine die Aktivität erneut aus und gibt dem Agenten die nicht bestandenen Kriterien und die Belege, für bis zu `max_retries` zusätzliche Versuche. Das erste `pass` wird angenommen. Aktivitäten, die von anderen Akteurtypen erledigt werden, werden durch die Verifikation nicht wiederholt.

### 7.5 Aufzeichnung

Jeder Verifikationsversuch erzeugt einen Eintrag mit der Nummer des Versuchs, dem Urteil, dem Ergebnis und den Belegen pro Kriterium, der Punktzahl und einem SHA-256-Hash der bewerteten Ausgabe.

## 8. Referenz des Datenmodells

Die JSON-Schemas sind für Feldnamen und Typen maßgeblich. Dieser Abschnitt fasst sie zusammen.

### 8.1 Workflow

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | UUID | Eindeutige Kennung |
| `name` | string | Name des Workflows |
| `version` | string | Semantische Version dieses Workflows, z. B. `1.0.0` |
| `awa_version` | string | Angestrebte Version der Spezifikation, z. B. `1.1` |
| `description` | string | Optionale Beschreibung |
| `roles` | Role[] | Rollen, auf die die Aktivitäten verweisen, mit ihren Modellreferenzen |
| `activities` | Activity[] | Arbeitseinheiten |
| `edges` | Edge[] | Verbindungen zwischen Knoten |
| `events` | Event[] | Ereignisse |
| `decision_nodes` | DecisionNode[] | Entscheidungstabellen |
| `contexts` | Context[] | Gemeinsame Kontexte |
| `sla` | SLA | Service-Level des Durchlaufs als Ganzes (Abschnitt 23) |
| `analytics` | Analytics | Kennzahlen des Wertstroms |
| `guardrails` | Guardrail[] | Leitplanken für jede Aktivität und ihre Tool-Aufrufe (Abschnitt 31). Eine Rolle kann zusätzlich eigene tragen |

### 8.2 Aktivität

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | UUID | Eindeutige Kennung |
| `name` | string | Name der Aktivität |
| `description` | string | Was die Aktivität tut und warum |
| `procedure` | string | Wie sie Schritt für Schritt erledigt wird |
| `role_id` | UUID | Rolle, die sie erledigt |
| `actor_type` | enum | `human`, `ai_agent`, `robot`, `application` |
| `inputs`, `outputs` | DataObject[] | Deklarierte Daten, jeweils optional mit einem JSON Schema |
| `context_bindings` | ContextBinding[] | Kontexte, die die Aktivität liest oder schreibt (Abschnitt 22) |
| `access_rights` | AccessRight[] | Benötigte oder bereitgestellte Berechtigungen |
| `programs` | Program[] | Ausführbarer Code oder Tools |
| `controls` | Control[] | Governance-Richtlinien |
| `skills` | SkillBinding[] | Benötigtes Wissen oder benötigte Kompetenz |
| `tool_requirements` | ToolRequirement[] | Benötigte Tools oder Schnittstellen |
| `join` | enum | `any` (Standard) oder `all` (13.2) |
| `compensation` | object | Die Aktivität, die diese rückgängig macht (13.6) |
| `knowledge` | object | Welches Wissen aus früheren Durchläufen der Akteur erhält (15.4) |
| `tools` | Tool[] | Funktionen, die der Akteur aufrufen darf, jeweils an das gebunden, was sie ausführen (Abschnitt 17) |
| `verification` | VerificationPolicy | Abnahmekriterien (Abschnitt 7) |
| `retry` | RetryPolicy | Was zu tun ist, wenn der Akteur einen Fehler auslöst (Abschnitt 10) |
| `outcome_contract` | OutcomeContract | Was für das Ergebnis gelten muss (Abschnitt 11) |
| `sla` | SLA | Service-Level auf Ebene der Aktivität (Abschnitt 23) |
| `analytics` | Analytics | Kennzahlen auf Ebene der Aktivität |
| `guardrails` | Guardrail[] | Prüfungen der Eingabe, der Ausgabe und der Tool-Aufrufe der Aktivität (Abschnitt 31) |

### 8.3 Kante

| Feld | Typ | Beschreibung |
|---|---|---|
| `id` | UUID | Eindeutige Kennung |
| `source_id`, `target_id` | UUID | Die verbundenen Knoten |
| `condition` | string | Bedingungsausdruck (Abschnitt 6) |
| `is_default` | boolean | Wird genommen, wenn keine Bedingung wahr ist |
| `label` | string | Anzeigebeschriftung |

### 8.4 Kontexte

Kontexte sind gemeinsame Daten, die für die Zusammenarbeit zwischen Akteuren genutzt werden.

| Kontexttyp | Beschreibung |
|---|---|
| `document` | Gemeinsame Dokumente |
| `data` | Strukturierte Daten |
| `config` | Konfiguration |
| `state` | Zustand des Workflows |
| `memory` | Gedächtnis des Agenten |
| `artifact` | Erzeugte Artefakte |

| Synchronisationsmuster | Beschreibung |
|---|---|
| `shared_state` | Direktes Lesen und Schreiben eines gemeinsamen Zustands |
| `message_passing` | Nachrichtenbasierte Kommunikation |
| `blackboard` | Blackboard-Muster |
| `event_sourcing` | Unveränderliches Ereignisprotokoll |

| Zugriffsmodus | Beschreibung |
|---|---|
| `read`, `write`, `read_write` | Direkter Zugriff |
| `subscribe`, `publish` | Aktualisierungen empfangen oder senden |

### 8.5 Zugriffsrechte

Ein Zugriffsrecht hat eine `direction` (`requires` oder `provisions`), einen `resource_type` (`system`, `api`, `database`, `file`, `service`, `secret`) und eine `permission` (`read`, `write`, `execute`, `admin`, `delete`, `create`).

### 8.6 Wertstromanalyse

| Kennzahl | Beschreibung |
|---|---|
| `process_time` | Mit Arbeit verbrachte Zeit |
| `cycle_time` | Zeit vom Beginn bis zum Ende eines Schritts |
| `lead_time` | Zeit von der Anforderung bis zur Lieferung |
| `wait_time` | Mit Warten verbrachte Zeit |
| `value_added` | Ob die Aktivität Wert schöpft |
| `process_cycle_efficiency` | Anteil der Zeit, der wertschöpfend ist |

Verschwendungskategorien (DOWNTIME): `defects`, `overproduction`, `waiting`, `non_utilized_talent`, `transport`, `inventory`, `motion`, `extra_processing`.

## 9. Ausführungsjournal

Das Journal ist die nur durch Anhängen erweiterbare Aufzeichnung eines Durchlaufs. Es ist die einzige Quelle für alles, was einen Durchlauf erklärt: die Live-Visualisierung und die Wiedergabe, die Wiederherstellung, das Rezeptdokument und das destillierte Wissen. Eine Engine auf der Stufe `recorded` MUSS es schreiben.

### 9.1 Ereignisse

Ein Journal ist eine geordnete Folge von Ereignissen. Jedes Ereignis validiert gegen `journal-event.schema.json`:

| Feld | Beschreibung |
|---|---|
| `spec_version` | Version dieser Spezifikation, `"1.1"` |
| `id` | Eindeutige Kennung des Ereignisses |
| `run_id` | Der Durchlauf |
| `seq` | Position im Durchlauf. Das erste Ereignis ist 1, und es gibt keine Lücken |
| `time` | Wann das Ereignis aufgezeichnet wurde (RFC 3339) |
| `type` | Der Ereignistyp (9.3) |
| `level` | Das Trace-Level (9.2) |
| `workflow_id` | Der Workflow |
| `token_id`, `node_id`, `node_name`, `attempt` | Worauf sich das Ereignis bezieht, soweit zutreffend |
| `data` | Für den Ereignistyp spezifische Payloads |

Eine Engine DARF ein einmal geschriebenes Ereignis NICHT ändern oder entfernen.

### 9.2 Trace-Level

| Level | Beantwortet | Geschrieben von |
|---|---|---|
| `execution` | Was ist geschehen? | Der Engine |
| `reasoning` | Wie ist der Akteur zu seinem Ergebnis gekommen? | Dem Akteur, über die Engine |
| `meta` | Warum hat die Engine die Arbeit auf diese Weise behandelt? | Der Engine |

Ereignisse `reasoning` tragen die eigene Darstellung eines Akteurs: seinen `plan`, seine `rationale`, die `alternatives_considered` und seine `confidence`. Bei einem KI-Agenten ist dies eine Selbstauskunft, die neben der Ausgabe erzeugt wird. Sie ist ein Beleg über den Durchlauf, keine garantiert getreue Spur der internen Berechnung des Modells, und Verbraucher DÜRFEN sie NICHT als solche behandeln.

Ereignisse `meta` zeichnen Entscheidungen der Engine auf, die ein Leser sonst nicht rekonstruieren könnte. Jedes hat ein `subject`, eine `decision` und eine `rationale`:

| Gegenstand | Aufgezeichnet, wenn |
|---|---|
| `model_selection` | Ein Modell für einen Versuch oder eine Entscheidung gewählt wird |
| `model_route` | Die Route etwas anderes war als „erster Kandidat verwendet“: Ein Kandidat wurde übersprungen oder ist fehlgeschlagen, auch wenn er der einzige war (12.5) |
| `retry` | Ein Versuch einen Fehler ausgelöst hat und wiederholt wird |
| `verification_retry` | Eine Ausgabe von der Verifikation abgelehnt wurde und die Aktivität mit Rückmeldung erneut ausgeführt wird |
| `contract_retry` | Ein Ergebnis gegen seinen Vertrag verstoßen hat und die Aktivität mit Rückmeldung erneut ausgeführt wird |
| `guardrail_retry` | Eine Ausgabe von einer Leitplanke abgelehnt wurde und die Aktivität mit Rückmeldung erneut ausgeführt wird (31.5) |
| `escalation` | Ein abgelehntes Ergebnis oder das, was eine Leitplanke eskaliert hat, einer Person übergeben wird |

### 9.3 Ereignistypen

| Typ | Level | Aufgezeichnet, wenn | Wichtigste `data` |
|---|---|---|---|
| `run.started` | execution | Ein Durchlauf beginnt | `workflow_name`, `workflow_version`, `input` |
| `run.completed`, `run.failed` | execution | Der Durchlauf sein Ergebnis erreicht (5.7) | `duration_ms`, `steps`, Summen der Tokens und Kosten; `errors` bei Fehlschlag |
| `run.cancelled` | execution | Der Host den Durchlauf zurückgezogen hat (5.8) | `reason`, `compensation` |
| `run.waiting` | execution | Kein Token aktiv ist und mindestens eines wartet | `waiting_tokens` |
| `run.resumed` | execution | Ein Durchlauf von einem Checkpoint aus fortgesetzt wird (10.3) | `from_seq`, `from_checkpoint_at` |
| `run.migrated` | execution | Ein ruhender Durchlauf in eine andere Version seines Workflows überführt wurde (25.3) | `from_version`, `to_version`, `nodes`, `restart`, `tokens`, `data_changes` |
| `token.created` | execution | Ein Token entsteht | `parent_token_id` und `reason: parallel_split` bei einer Verzweigung |
| `token.joined` | execution | Token an einer Zusammenführung vereinigt werden | `merged_token_ids`, `incoming_edge_ids` |
| `token.cancelled` | execution | Ein Token zurückgezogen wird, weil der Durchlauf fehlgeschlagen ist | `reason` |
| `timer.started`, `timer.fired` | execution | Ein Token ein Timer-Ereignis erreicht; der Timer abläuft | `duration`, `due_at` |
| `event.published` | execution | Ein Token ein veröffentlichendes Ereignis passiert (18.2) | `event_id`, `name`, `source`, `data`, `delivered` |
| `context.read` | execution | Eine Aktivität die Kontexte erhält, an die sie zum Lesen gebunden ist (22.2) | `contexts`: für jeden `context_id`, `context_name`, `access_mode`, `present`, `value_hash` |
| `context.written`, `context.denied` | execution | Ein Schreibvorgang in einen Kontext angewendet oder abgelehnt wird (22.3) | `context_name`, `sync_pattern`, `access_mode`, `value_hash`, `written`; oder `reason` |
| `sla.warning`, `sla.breached` | execution | Arbeit den Warnzeitpunkt oder ihre längste Zeit überschritten hat (23.2) | `scope`, `elapsed_ms`, `threshold` oder `max_time`, `action`, `name`, `notify_roles` |
| `event.waiting` | execution | Ein Token an einem wartenden Ereignis zurückgehalten wird (18.3) | `name`, `correlation_key`, `correlation_value`, `due_at` |
| `event.received` | execution | Ein Geschäftsereignis ein zurückgehaltenes Token freigegeben hat | `event_id`, `name`, `source`, `data` |
| `event.timed_out` | execution | Die Frist eines wartenden Ereignisses verstrichen ist | `name`, `due_at` |
| `activity.compensated`, `activity.compensation_failed` | execution | Ein Kompensationshandler gelaufen ist oder einen Fehler ausgelöst hat | `compensates_activity_id`, `output` oder `error` |
| `token.moved` | execution | Ein Token einer Kante folgt | `from_node_id`, `to_node_id`, `edge_id`, `reason` (`condition`, `default`, `unconditional`, `parallel_split`, `decision`), `condition` |
| `token.completed`, `token.failed` | execution | Ein Token endet | `error` bei Fehlschlag |
| `token.waiting`, `token.resumed` | execution | Ein Token für eine externe Partei pausiert oder von ihr zurückkehrt | `reason`, `waited_ms` |
| `activity.started` | execution | Ein Versuch beginnt | `actor_type`, `input`, `feedback` |
| `activity.completed` | execution | Die Ausgabe eines Versuchs angenommen wird | `output`, `duration_ms`, `attempts`, `usage` |
| `activity.failed` | execution | Ein Versuch einen Fehler ausgelöst hat oder seine Ausgabe abgelehnt wurde | `error.message`, `error.code`, `error.cause`, wenn ein Kind-Durchlauf fehlgeschlagen ist (24.3), `retryable` |
| `activity.retry_scheduled` | execution | Auf einen Fehler ein weiterer Versuch folgen wird | `delay_ms`, `next_attempt` |
| `activity.dead_lettered` | execution | Die Wiederholungen ausgeschöpft sind | `error`, `attempts` |
| `decision.evaluated` | execution | Ein Entscheidungsknoten ausgewertet wird | `method` (`table`, `engine`, `model`, `default`, `none`), `inputs`, `matched_rules`, `outputs`, `edge_id`, `used_default`, `conflict`; bei einer externen Engine `engine` (Name, Regelwerk, Option, gefeuerte Regeln, Erklärung); bei einer Modellentscheidung `model` (16.4) |
| `tool.invoked` | execution | Ein Tool-Aufruf gleich ausgeführt wird | `call_id`, `tool`, `link`, `binding`, `arguments`, `documentation` |
| `tool.completed` | execution | Ein Tool-Aufruf zurückgekehrt ist | `call_id`, `tool`, `link`, `status`, `duration_ms`, `result` |
| `tool.failed` | execution | Ein Tool-Aufruf fehlgeschlagen ist oder vor der Ausführung abgelehnt wurde | `call_id`, `tool`, `link`, `invoked`, `error`, `status`, `duration_ms` |
| `agent.message_sent` | execution | Eine Nachricht über A2A an einen Agenten gesendet wird (28.7) | `agent`, `link`, `message_id`, `context_id`, `task_id`, `parts`, `simulated` |
| `agent.task_updated` | execution | Ein Agent geantwortet hat oder seine Aufgabe den Zustand gewechselt hat (28.7) | `agent`, `task_id`, `context_id`, `state`, `duration_ms`, `reply` |
| `authorization.decided` | execution | Die Richtlinie eine Aktion im Durchlauf verweigert, eine Genehmigung erlaubt oder eine Aktion erlaubt hat, wenn Erlaubnisse aufgezeichnet werden (30.6) | `action`, `decision`, `principal`, `resource`, `rule`, `reason`, `approval` |
| `verification.completed` | execution | Eine Ausgabe verifiziert wurde | `mode`, `verdict`, `score`, `criteria`, `feedback`, `output_hash` |
| `contract.checked` | execution | Ein Ergebnis gegen seinen Vertrag geprüft wurde | `passed`, `violations`, `tokens_used`, `output_hash`, `decided_by` |
| `contract.escalated` | execution | Ein abgelehntes Ergebnis einer Person übergeben wird | `code`, `message`, `rejected_output` |
| `guardrail.triggered` | execution | Eine Leitplanke etwas gefunden hat oder nicht prüfen konnte (31.7) | `guardrail_id`, `name`, `source`, `stage`, `check`, `action`, `categories`, `findings`, `tool`, `call_id`, `error`; nie den gefundenen Text |
| `knowledge.retrieved` | execution | Ein Akteur Wissenseinträge erhält | `entries` (ID, Typ, Titel, Status, Beobachtungen) |
| `reasoning.recorded` | reasoning | Ein Akteur seine Überlegungen meldet | `plan`, `rationale`, `alternatives_considered`, `confidence` |
| `meta.recorded` | meta | Die Engine eine in 9.2 aufgeführte Entscheidung trifft | `subject`, `decision`, `rationale` |

Jeder Versuch einer Aktivität ist eingeklammert: ein `activity.started`, dann genau eines von `activity.completed` oder `activity.failed`, mit derselben Nummer `attempt`.

### 9.4 Payloads

Eingaben und Ausgaben von Aktivitäten können sensibel sein. Eine Engine MUSS drei Payload-Modi unterstützen und MUSS den gewählten auf jede `input`, jede `output`, jedes `arguments` eines Tools, jedes `result` eines Tools und jeden Schreibvorgang in einen Kontext (`written`, 22.3) anwenden, den sie ins Journal schreibt:

| Modus | Das Journal enthält |
|---|---|
| `full` | Den Wert |
| `hash` | `{ "sha256": "<hex>" }`, den SHA-256 des kanonischen JSON des Werts |
| `none` | Nichts |

Kanonisches JSON hat auf jeder Ebene sortierte Objektschlüssel und keinen bedeutungslosen Leerraum, sodass gleiche Werte gleiche Hashes ergeben. Der Engine vorbehaltene Eigenschaften (5.2) werden nicht als Payloads ins Journal geschrieben.

### 9.5 Austausch und Streaming

Das Austauschformat eines Journals ist JSON Lines: ein Ereignis pro Zeile, in der Reihenfolge von `seq`, in einer Datei namens `<run_id>.journal.jsonl`.

Eine Engine, die Journale über HTTP bereitstellt, SOLLTE sie als Server-Sent Events anbieten, mit der SSE-`id` auf `seq` und dem SSE-`event` auf `type` gesetzt, und SOLLTE ab einem Header `Last-Event-ID` fortsetzen, damit ein Client, der sich neu verbindet, nichts verpasst.

## 10. Resilienz

### 10.1 Wiederholung

Eine Aktivität KANN eine Richtlinie `retry` deklarieren. Eine Engine KANN außerdem mit einer Standardrichtlinie für Aktivitäten konfiguriert werden, die keine deklarieren. Ohne beides wird eine Aktivität einmal ausgeführt.

| Feld | Standard | Bedeutung |
|---|---|---|
| `max_attempts` | 1 | Erlaubte Ausführungen, wenn der Akteur einen Fehler auslöst, einschließlich der ersten |
| `initial_delay` | `PT1S` | Verzögerung vor dem zweiten Versuch |
| `backoff_multiplier` | 2 | Faktor, der nach jedem fehlgeschlagenen Versuch auf die Verzögerung angewendet wird |
| `max_delay` | `PT30S` | Obergrenze der Verzögerung |
| `jitter` | true | Jede Verzögerung zufällig um bis zu 25 % variieren |
| `non_retryable_errors` | siehe unten | Fehlercodes, die die Aktivität sofort beenden |

Wenn ein Versuch einen Fehler auslöst, wiederholt die Engine, sofern Versuche verbleiben und der Fehler wiederholbar ist. Die Verzögerung vor Versuch *n* + 1 beträgt `min(initial_delay × backoff_multiplier^(n−1), max_delay)`.

Ein Fehler KANN einen `code` tragen. Ein Fehler ist nicht wiederholbar, wenn sein Code in `non_retryable_errors` steht, das standardmäßig `VALIDATION_ERROR`, `AUTHENTICATION_ERROR`, `PERMISSION_DENIED` und `NOT_FOUND` enthält. Eine Engine DARF die Wiederholbarkeit NICHT durch Abgleich von Text in der Fehlermeldung bestimmen.

Manche Fehlschläge wiederholen sich bei jedem Versuch identisch, was auch immer die Wiederholungsrichtlinie sagt. Eine Engine DARF einen Fehler NICHT wiederholen, dessen Code einer dieser **dauerhaften Codes** ist:

| Code | Warum bei jedem Versuch derselbe Fehlschlag folgt | Abschnitt |
|---|---|---|
| `VERIFICATION_FAILED`, `CONTRACT_VIOLATION` | Das Ergebnis wurde bewertet; ein neuer Versuch wird durch die Verifikation und den Vertrag gesteuert, nicht durch `retry` | 7.4, 11.5 |
| `NO_ROUTE` | Für diese Daten verlässt keine Kante den Knoten | 5.4 |
| `SLA_BREACH` | Die zugesagte Zeit ist verstrichen | 23.3 |
| `CONTEXT_MISSING`, `CONTEXT_ACCESS_DENIED`, `CONTEXT_INVALID`, `CONTEXT_NOT_FOUND` | Die Bindungen der Aktivität oder der Wert des Kontexts sind falsch | 22.2, 22.3 |
| `PERMISSION_DENIED` | Das Deployment lässt nichts diesen Host erreichen oder dieses Programm ausführen | 17.4, 28.2 |
| `AGENT_UNSUPPORTED` | Der Agent bietet keine Schnittstelle, die diese Engine spricht | 28.2 |
| `FORBIDDEN` | Die Richtlinie verweigert diesem Principal diese Aktion | 30.5 |
| `GUARDRAIL_BLOCKED`, `GUARDRAIL_ERROR` | Eine Leitplanke hat den Wert gestoppt oder konnte ihn nicht prüfen und hat im Zweifel abgelehnt | 31.5 |
| `SUBWORKFLOW_NOT_FOUND`, `SUBWORKFLOW_DEPTH_EXCEEDED` | Der aufgerufene Workflow ist nicht registriert, oder der Aufruf ist zu tief verschachtelt | 24.1 |
| `TOKEN_LIMIT_EXCEEDED` | Der Durchlauf hätte mehr laufende Token, als die Engine zulässt | 13.1 |

Ein Kind-Durchlauf, der mit einem dauerhaften Code oder mit einem Code fehlgeschlagen ist, den `non_retryable_errors` der aufrufenden Aktivität aufführt, beendet seine aufrufende Aktivität sofort (24.3).

Die Wiederholung gilt für Fehler. Eine abgelehnte Ausgabe wird durch die Verifikationsrichtlinie (7.4) gesteuert, nicht durch `retry`.

### 10.2 Dead Letters

Wenn eine Aktivität mit Wiederholungsrichtlinie ihre Versuche ausschöpft, MUSS die Engine `activity.dead_lettered` aufzeichnen und das Token, seine Daten und den letzten Fehler für Untersuchung und manuelle Auflösung verfügbar halten. Das Token ist `failed`.

### 10.3 Checkpoints und Wiederherstellung

Eine Engine auf der Stufe `resilient` MUSS den Zustand eines Durchlaufs nach jedem Schritt persistieren und den Durchlauf von diesem Zustand aus in einem anderen Prozess fortsetzen können. Der fortgesetzte Durchlauf behält seine `run_id`, und sein Journal setzt sich bei der nächsten `seq` mit einem Ereignis `run.resumed` fort.

Ein Token, das `active` war, als der Checkpoint erstellt wurde, führt seine aktuelle Aktivität erneut aus. Aktivitäten werden daher **mindestens einmal** ausgeführt.

### 10.4 Idempotenz

Um die Ausführung „mindestens einmal“ sicher zu machen, MUSS die Engine jeder Ausführung einen Idempotenzschlüssel übergeben, der für jeden Versuch desselben Besuchs eines Tokens bei einer Aktivität gleich ist, einschließlich der Versuche nach einer Wiederherstellung, und für jeden anderen Besuch verschieden. Akteure mit Nebenwirkungen SOLLTEN ihn zur Deduplizierung verwenden. Die Referenz-Engine übergibt ihn als `_idempotency_key`, mit der Nummer des Versuchs als `_attempt`.

## 11. Ergebnisverträge

Ein KI-Agent kann bei jedem Durchlauf einen anderen Weg zu seinem Ergebnis nehmen. Ein Ergebnisvertrag legt fest, was für das Ergebnis unabhängig vom Weg gelten muss. So macht AWA Ergebnisse vorhersehbar, ohne die Strategie einzuschränken.

### 11.1 Das Ergebnis

Das **Ergebnis** einer Aktivität ist der Wert der Eigenschaft `output` ihres Resultats, wenn dieser ein JSON-Objekt ist; andernfalls ist es das Resultat selbst, ohne die der Engine vorbehaltenen Eigenschaften. Verträge und Verifikation gelten beide für das Ergebnis.

### 11.2 Bedingungen

Eine Aktivität KANN einen `outcome_contract` tragen:

| Bedingung | Bedeutung |
|---|---|
| `output_schema` | Ein JSON Schema (2020-12), gegen das das Ergebnis validieren muss |
| `postconditions` | Benannte Bedingungsausdrücke (Abschnitt 6), von denen jeder für das Ergebnis wahr sein muss |
| `budgets` | Grenzen dessen, was die Aktivität verbrauchen darf (11.4) |
| `on_violation` | `fail` (Standard) oder `escalate_human` (11.5) |

Die Prüfung von `output_schema` und `postconditions` MUSS deterministisch sein: Dasselbe Ergebnis ergibt immer dasselbe Prüfergebnis. Eine Nachbedingung, die kein gültiger Ausdruck ist, wird bei der Validierung zurückgewiesen (4.3).

### 11.3 Reihenfolge der Prüfungen

Für jeden Versuch, der zurückkehrt, MUSS eine Engine in dieser Reihenfolge prüfen und bei der ersten Ablehnung anhalten:

1. **Vertrag**: `output_schema`, dann `postconditions`, dann `budgets.max_tokens`. Deterministisch und kostenlos.
2. **Verifikation** (Abschnitt 7), sofern die Aktivität eine Richtlinie hat. Kann ein Modell aufrufen.

Leitplanken am Prüfpunkt `output` (31.3) laufen vor Schritt 1, bei jedem Versuch, der zurückkehrt; Vertrag und Verifikation sehen die Ausgabe so, wie die Leitplanken sie hinterlassen haben, und sehen nie eine, die sie blockiert haben.

Ein Ergebnis wird nur angenommen, wenn jede zutreffende Prüfung besteht. Lehnt der Vertrag ein Ergebnis ab, ist der Akteur `ai_agent` und verbleiben Versuche innerhalb von `budgets.max_attempts` (Standard 3), führt die Engine die Aktivität mit den verletzten Bedingungen als Rückmeldung erneut aus. Andere Akteurtypen werden nicht erneut ausgeführt.

### 11.4 Budgets

| Budget | Bedeutung | Bei Überschreitung |
|---|---|---|
| `max_attempts` | Höchstzahl der Ausführungen des Akteurs bei einem Besuch, **aus jedem Grund**: Fehler, Vertragsverletzungen und nicht bestandene Verifikationen zusammen | Es wird kein weiterer Versuch unternommen |
| `max_duration` | Längste Dauer, die ein einzelner Versuch haben darf | Der Versuch schlägt mit dem Fehlercode `TIMEOUT` fehl, der unter der Wiederholungsrichtlinie wiederholbar ist |
| `max_tokens` | Höchstzahl an Modell-Tokens, Eingabe plus Ausgabe, die der Besuch verbrauchen darf, einschließlich der Tokens des bewertenden Modells | Das Ergebnis wird abgelehnt und nicht wiederholt |
| `max_tool_calls` | Höchstzahl an Tool-Aufrufen in einem Versuch (Standard 16) | Weitere Aufrufe werden abgelehnt; ein Agent, der ohne sie nicht fertig werden kann, lässt den Versuch mit `TOOL_BUDGET_EXCEEDED` fehlschlagen |

`max_attempts` hat Vorrang vor jeder höheren Grenze in `retry` oder `verification`. Eine Engine kann Arbeit, deren Zeit abgelaufen ist, nicht immer abbrechen; sie MUSS ein Resultat ignorieren, das nach dem Timeout eintrifft.

### 11.5 Eskalation

Wenn ein Ergebnis durch den Vertrag oder durch die Verifikation abgelehnt wird und kein automatischer Versuch verbleibt:

- Mit `on_violation: "fail"` schlägt die Aktivität mit dem Fehlercode `CONTRACT_VIOLATION` oder `VERIFICATION_FAILED` fehl.
- Mit `on_violation: "escalate_human"` übergibt die Engine die Aktivität zusammen mit dem abgelehnten Ergebnis und den Gründen an eine Person und zeichnet `contract.escalated` auf. Das Token wartet (5.6), bis die Person entscheidet.

Die Entscheidung einer Person wird nicht von einem Modell erneut verifiziert, aber `output_schema` und `postconditions` binden sie weiterhin: Ein menschliches Ergebnis, das gegen sie verstößt, lässt die Aktivität fehlschlagen. Dasselbe gilt für jede Aktivität, die von einem Akteur `human` erledigt wird und einen Vertrag trägt.

Eine Engine, die nicht auf eine Person warten kann, MUSS die Aktivität fehlschlagen lassen. Eine offene Aufgabe ist keine Antwort.

## 12. Modellbindung

Ein Workflow-Dokument benennt Modelle per **Referenz** und hängt nie von der API eines Anbieters ab. Die Engine löst jede Referenz bei der Ausführung des Durchlaufs zu einem Provider auf.

### 12.1 Modellreferenzen

Eine Modellreferenz erscheint überall dort, wo ein Dokument ein Modell benennt (`role.ai_model_config.model_id`, `verification.judge_model_id`). Sie hat eine von drei Formen, die in dieser Reihenfolge versucht werden:

| Form | Bedeutung |
|---|---|
| `tier:<name>` | Eine Leistungsklasse, die das Deployment einem Modell zuordnet |
| `<provider>:<model>` | Ein bestimmtes Modell eines bei der Engine registrierten Providers |
| `<model>` | Ein Modell des Standard-Providers der Engine |

Der Teil vor dem ersten Doppelpunkt wird nur dann als Provider behandelt, wenn unter diesem Namen ein Provider registriert ist; andernfalls ist die ganze Zeichenkette ein Modellname.

### 12.2 Klassen

Portierbare Dokumente SOLLTEN Klassen statt Modellnamen von Anbietern verwenden. Jedes Deployment SOLLTE diese drei zuordnen:

| Klasse | Gedacht für |
|---|---|
| `tier:reasoning` | Planung und mehrstufige Arbeit, bei der Qualität am meisten zählt |
| `tier:balanced` | Allgemeine Arbeit |
| `tier:fast` | Einfache Arbeit in großem Umfang wie Klassifizierung und Bewertung |

Ein Deployment KANN weitere Klassen definieren. Eine Klasse MUSS einem Modell zugeordnet sein, nicht einer anderen Klasse.

### 12.3 Auflösung

Wenn ein KI-Agent eine Aktivität ausführt, ist die Modellreferenz, der Reihe nach: die von der Rolle der Aktivität benannte; andernfalls der Standard der Engine. Für ein bewertendes Modell ist es die `judge_model_id` der Richtlinie; andernfalls der Standard der Engine.

Der Standard der Engine ist die Konfiguration des Deployments: Die Referenzimplementierungen lesen ihn aus einer Einstellung (`default_ai_model_id`, überschrieben durch `AWA_DEFAULT_AI_MODEL_ID`). Ein Deployment ordnet die Standardklassen (`reasoning`, `balanced`, `fast`) Modellen zu; eine Standardklasse, die es nicht zuordnet, KANN eine Zuordnung übernehmen, die die Implementierung für die registrierten Provider dokumentiert (die Referenzimplementierungen verwenden veröffentlichte Voreinstellungen für die Provider, die sie kennen, und andernfalls das Standardmodell des Standard-Providers). Welche Zuordnung auch immer galt, wird durch `model_selection` aufgezeichnet.

Eine Referenz, die sich nicht auflösen lässt (eine nicht zugeordnete Klasse oder kein Provider), ist ein Fehler mit dem Code `VALIDATION_ERROR`. Eine Engine DARF ein anderes Modell NICHT stillschweigend an ihre Stelle setzen. An einem Entscheidungsknoten ist der Fehler eine Stimme, die nicht abgegeben werden kann: Sie ist ungültig (16.3), sodass die Entscheidung auf ihre Standardkante fällt oder mit `NO_ROUTE` fehlschlägt.

Die Engine MUSS jede Auflösung als Ereignis `meta.recorded` mit dem Gegenstand `model_selection` ins Journal schreiben und dabei den Provider, das Modell, die Klasse, falls eine verwendet wurde, und den Grund angeben, warum diese Referenz galt.

### 12.4 Provider

Ein Provider ist ein Adapter zwischen der vereinheitlichten Anfrage der Engine und der Schnittstelle eines Anbieters oder einer Laufzeitumgebung. Die vereinheitlichte Anfrage trägt einen Modellnamen, eine Konversation (System-, Benutzer-, Assistenten- und Tool-Beiträge), optional die Tools, die das Modell aufrufen darf, ob eine JSON-Antwort gewünscht ist, sowie Sampling-Einstellungen. Die vereinheitlichte Antwort trägt Text, etwaige Tool-Aufrufe, die das Modell anfordert, sowie die Anzahl der Eingabe- und Ausgabe-Tokens.

Ein Adapter KANN mit einer Antwort undurchsichtige Fortsetzungsdaten zurückgeben. Der Aufrufer MUSS sie unverändert im Assistenten-Beitrag zurückgeben, wenn er die Konversation fortsetzt. So überdauern anbieterspezifische Daten, die ein Modell zurückerhalten muss (zum Beispiel Signaturen an seinen Tool-Aufrufen), ohne dass die Engine davon wissen muss.

Ein Provider erklärt, ob er Tools aufrufen kann.

Das Referenz-SDK liefert diese Adapter mit und nimmt weitere über `model_providers` an:

| Provider | Erreicht | Tools |
|---|---|---|
| `google` | Google Gemini | ja |
| `openai` | OpenAI, über die Responses API | ja |
| OpenAI-kompatibel | Jeden Server, der `chat/completions` bereitstellt: gehostete Gateways und die üblichen Wege, Open-Source-Modelle bereitzustellen (Ollama, llama.cpp, vLLM, LM Studio, LocalAI) | ja, sofern das bereitgestellte Modell sie unterstützt |
| `ollama` | Open-Source-Modelle auf einem lokalen Ollama | wie oben |
| `embedded` | Ein kleines Open-Source-Modell, das im eigenen Prozess der Engine läuft | nein |

### 12.5 Routing

Alle Modellaufrufe laufen über einen einzigen Router. Für eine Modellreferenz und eine Anfrage geht der Router so vor:

1. Er listet die Kandidaten auf. Eine Klasse KANN einer geordneten Liste von Modellreferenzen zugeordnet sein; eine direkte Referenz hat einen Kandidaten. Kandidaten, deren Provider in diesem Deployment nicht registriert ist, werden ausgelassen, sodass dieselbe Klassenzuordnung Deployments mit unterschiedlichen Providern dient.
2. Er überspringt einen Kandidaten, dessen Provider die Anfrage nicht bedienen kann: insbesondere einen, der keine Tools aufrufen kann, wenn die Anfrage Tools trägt.
3. Er ruft den ersten verbleibenden Kandidaten auf. Schlägt der Provider fehl, versucht er den nächsten. Er versucht keine weiteren Kandidaten, nachdem ein Provider die Anfrage als ungültig zurückgewiesen hat, da die Anfrage auch für sie ungültig wäre.
4. Er schlägt mit der gesamten Route fehl, wenn kein Kandidat die Anfrage bedient hat.

Wann immer die Route etwas anderes war als „erster Kandidat verwendet“, MUSS die Engine sie als Ereignis `meta.recorded` mit dem Gegenstand `model_route` ins Journal schreiben und dabei jeden übersprungenen oder fehlgeschlagenen Kandidaten und den Grund nennen.

Ein Deployment, das ohne seinen Cloud-Provider weiterarbeiten muss, ordnet jede Klasse einer Liste zu, die mit einem lokalen Modell endet, zum Beispiel `fast: [google:…, ollama:…, embedded:default]`.

### 12.6 Open-Source- und eingebettete Modelle

Eine Engine MUSS allein mit Open-Source-Modellen nutzbar sein, ohne dass ein proprietärer Provider registriert ist.

Der Provider `embedded` führt ein kleines Modell im Prozess der Engine aus: kein Server, kein Schlüssel, und keine Daten verlassen die Maschine. Das Referenz-SDK verwendet ONNX-Modelle über Transformers.js (eine optionale Abhängigkeit), standardmäßig ein Modell mit einigen hundert Millionen Parametern und 4-Bit-Gewichten, und kann Gewichte aus einem lokalen Verzeichnis laden, um ohne Netzwerkzugang zu arbeiten. Ein eingebettetes Modell hält einen Workflow am Laufen, wenn kein anderes Modell erreichbar ist, und eignet sich für einfache Aufrufe in großem Umfang. Es ruft keine Tools auf, daher wählt der Router es nie für eine Anfrage aus, die Tools trägt.

Kleine Modelle halten ein Antwortformat zuverlässiger ein, als sie urteilen. In den Messungen der Referenzimplementierung (`docs/embedded-models.md`) gaben Modelle unter einer Milliarde Parametern immer eine gültige Option zurück und wählten nicht häufiger richtig als der Zufall. Ein Deployment SOLLTE ein eingebettetes Modell daher an letzter Stelle einer Klasse platzieren und SOLLTE Modellentscheidungen, die ein solches trifft, mit `min_confidence` und einer Standardkante verbinden, die zu einer Person führt (Abschnitt 16).

### 12.7 Konformität

Die Stufe `routing` umfasst 12.1, 12.2, 12.5 und die Regel aus 12.3, dass kein anderes Modell an die Stelle gesetzt wird, und zwar dort, wo eine Engine selbst ein Modell aufruft, also an einem Entscheidungsknoten mit einem `decision_model` (Abschnitt 16): die drei Referenzformen, Klassen mit geordneten Kandidaten, das Ausweichen, das Ende einer Route sowie die Einträge `model_selection` und `model_route`. Ihre Testfälle sind Ausführungsfälle (Anhang A), deren geskriptetes `model` mehrere Provider und die Klassenzuordnung beschreibt. Das Routing der Aufrufe eines KI-Agenten und eines bewertenden Modells (12.3), das Überspringen eines Providers, der keine Tools aufrufen kann, und die Adapter aus 12.4 und 12.6 sind durch `sdk/typescript/tests/router_tools_decisions.test.ts` und `contract_models.test.ts` festgelegt.

## 13. Ablaufsteuerung

### 13.1 Parallele Verzweigung

Wählt das Routing (5.4) mehrere unbedingte Kanten, verzweigt sich das Token. Das Token folgt der ersten gewählten Kante in Dokumentreihenfolge. Für jede weitere Kante erzeugt die Engine ein neues Token, dessen `parent_token_id` das ursprüngliche Token ist und dessen Daten eine Kopie der Daten des ursprünglichen sind. Von da an hat jedes Token seine eigenen Daten.

Token auf parallelen Zweigen kommen nebenläufig voran. Die Reihenfolge, in der Aktivitäten auf verschiedenen Zweigen ausgeführt werden, ist nicht festgelegt.

**Grenze.** Eine Engine begrenzt die Token eines Durchlaufs, die noch laufen (`active`, `waiting` oder `joining`): 1000, sofern das Deployment keine andere Grenze festlegt (`limits.tokens`). Eine Verzweigung, die den Durchlauf über diese Grenze brächte, erzeugt kein Token: Das Token, das sich verzweigen würde, schlägt mit `TOKEN_LIMIT_EXCEEDED` fehl. Ohne diese Grenze verdoppelt eine Schleife, die sich parallel verzweigt, ihre Token bei jedem Durchgang, bis dem Host der Speicher ausgeht.

### 13.2 Zusammenführung

Eine Aktivität oder ein Ereignis hat einen Modus `join`, der festlegt, was geschieht, wenn sie oder es mehr als eine eingehende Kante hat:

| `join` | Verhalten |
|---|---|
| `any` (Standard) | Jedes ankommende Token führt den Knoten aus. Ein Knoten, den zwei Token erreichen, wird zweimal ausgeführt. |
| `all` | Die Engine wartet, bis über **jede** eingehende Kante ein Token angekommen ist, vereinigt diese Token zu einem und führt den Knoten einmal aus. |

Mit `all` ist ein ankommendes Token `joining`. Wenn jede eingehende Kante ein Token geliefert hat:

- Die Daten der Token werden Eigenschaft für Eigenschaft in der Dokumentreihenfolge der eingehenden Kanten zusammengeführt. Bei einem Konflikt gilt der Wert der späteren Kante. Die Aufzeichnung pro Aktivität unter `activities` (5.2) wird ebenfalls zusammengeführt, sodass das Ergebnis keines Zweigs verloren geht.
- Ein Token fährt mit den zusammengeführten Daten fort. Die anderen werden `joined`.

Ist kein Token `active` oder `waiting`, während einige `joining` sind, kann die Zusammenführung nie abgeschlossen werden. Die Engine MUSS diese Token mit dem Fehlercode `JOIN_DEADLOCK` fehlschlagen lassen; sie DARF NICHT unbegrenzt warten. Eine Zusammenführung `all` nach einer exklusiven Auswahl ist ein Modellierungsfehler, den diese Regel in einen sichtbaren Fehlschlag verwandelt.

### 13.3 Fehlschlag bei parallelen Zweigen

Wenn ein Token fehlschlägt, MUSS die Engine jedes Token abbrechen, das `active`, `waiting` oder `joining` ist, und `token.cancelled` aufzeichnen. Arbeit, die zum Zeitpunkt des Fehlschlags auf anderen Zweigen läuft, darf ihre aktuelle Aktivität beenden; ihre Token werden dann abgebrochen und fahren nicht fort.

### 13.4 Ereignisse

Ein Token an einem Ereignisknoten wird gemäß dem `event_type` des Ereignisses behandelt:

| `event_type` | Verhalten |
|---|---|
| `start`, `intermediate` | Das Token wird weitergeleitet (5.4) |
| `end` | Das Token ist `completed` |
| `timer` | Das Token wird für eine Dauer zurückgehalten und dann weitergeleitet (13.5) |
| `message`, `signal` | Ein Geschäftsereignis wird veröffentlicht, oder das Token wird zurückgehalten, bis eines eintrifft (Abschnitt 18) |
| jeder andere | Das Token ist `failed` mit dem Fehlercode `UNSUPPORTED_EVENT` |

Eine Engine DARF ein Token NICHT durch ein Ereignis hindurchlassen, das sie nicht implementiert. Ereignisse `conditional` und `error` sind einer künftigen Version vorbehalten.

### 13.5 Timer

Ein Timer-Ereignis hat `event_definition.duration`, eine Dauer nach ISO 8601 aus Wochen, Tagen, Stunden, Minuten und Sekunden. Jahre und Monate sind nicht erlaubt, da sie keine feste Länge haben. Eine ungültige Dauer wird bei der Validierung mit dem Fehlercode `invalid_timer` zurückgewiesen.

Wenn ein Token einen Timer erreicht, zeichnet die Engine die Frist auf (`timer.started`, mit `due_at`) und persistiert sie vor dem Warten. Wenn die Frist verstreicht, zeichnet sie `timer.fired` auf und leitet das Token weiter. Ein Durchlauf, der wiederhergestellt wird (10.3), während ein Timer aussteht, wartet nur die verbleibende Zeit; der Timer beginnt nicht von vorn.

### 13.6 Kompensation

Eine Aktivität KANN einen **Kompensationshandler** benennen: eine andere Aktivität in `compensation.activity_id`, die ihre Wirkung rückgängig macht. Ein Handler steht außerhalb des normalen Ablaufs: Er DARF NICHT das Ziel einer Kante sein (Fehlercode `invalid_compensation`), und ein Durchlauf beginnt nie bei einem Handler.

Wenn ein Durchlauf fehlschlägt, MUSS die Engine vor dem Aufzeichnen von `run.failed` jede Aktivität kompensieren, die im Durchlauf abgeschlossen wurde und einen Handler benennt:

- Handler werden einzeln ausgeführt, in umgekehrter Reihenfolge des Abschlusses der Aktivitäten, die sie rückgängig machen.
- Ein Handler erhält die Ausgabe der Aktivität, die er rückgängig macht, und eine Beschreibung des Fehlschlags. Er erhält einen Idempotenzschlüssel (10.4), damit er wiederholungssicher gemacht werden kann.
- Ein Handler, der einen Fehler auslöst, wird als `activity.compensation_failed` aufgezeichnet; die übrigen Handler werden dennoch ausgeführt.
- Ein Handler ruft die Tools, die er deklariert, so auf, wie es der Versuch einer Aktivität tut (17.3), als Versuch 1. Über seine Aufrufe wird nicht unter einer Autorisierungsrichtlinie entschieden (30.4), aber die Leitplanken der Prüfpunkte `tool_call` und `tool_result` (31.3) gelten für sie wie für die Aufrufe jeder Aktivität, aus dem Deployment, dem Workflow, der Rolle des Handlers, dem Handler und dem Tool, und jede, die eingreift, wird als `guardrail.triggered` aufgezeichnet. Die Prüfpunkte `input` und `output` gelten für einen Handler nicht.
- Die Verbindungen, die seine Aufrufe öffnen (17.7, 17.8), werden geschlossen, wenn die Kompensation endet, ob die Handler erfolgreich waren oder nicht.

`run.failed` trägt `compensation.attempted` und `compensation.succeeded`. Ein Durchlauf, in dem diese sich unterscheiden, braucht menschliche Aufmerksamkeit: Einige Wirkungen wurden nicht rückgängig gemacht.

Die Kompensation ändert den Status des Durchlaufs nicht. Ein kompensierter Durchlauf ist weiterhin `failed`.

## 14. Einen Durchlauf erklären

Zwei Artefakte werden aus einer Workflow-Definition und dem Journal eines Durchlaufs abgeleitet. Beide sind reine Funktionen dieser beiden Eingaben: Eine Implementierung DARF NICHT auf etwas anderes zurückgreifen, und dieselben Eingaben MÜSSEN dasselbe Ergebnis liefern.

### 14.1 Rezept

Ein **Rezept** ist ein Dokument, das erklärt, wie man den Workflow von Grund auf baut und was ein Durchlauf davon getan hat. Es ist das verdichtete Betriebshandbuch des Durchlaufs. Ein Rezept MUSS in dieser Reihenfolge enthalten:

| Abschnitt | Inhalt |
|---|---|
| 1. Was dieser Workflow erreicht | Der Zweck des Workflows und für den Durchlauf sein Ergebnis, seine Dauer, Versuche, Tokens und Kosten |
| 2. Was Sie vor dem Start brauchen | Rollen und Akteurtypen; jede Modellreferenz und wozu sie aufgelöst wurde; Tools, Programme und Skills; gemeinsame Kontexte; Zugriffsrechte; die Konformitätsstufen, die die Engine beanspruchen muss |
| 3. Schritt für Schritt bauen | Jeder Knoten. Knoten, die der Durchlauf erreicht hat, kommen zuerst, in der Reihenfolge des Erreichens; die übrigen folgen, als nicht erreicht gekennzeichnet. Für jede Aktivität: ihr Zweck und ihr Verfahren, ihr Ergebnisvertrag, ihre Abnahmekriterien, ihre Wiederholungsrichtlinie, ihre Kompensation und ihre ausgehenden Routen. Dann, was der Durchlauf dort getan hat: jeder Versuch mit seinem Ergebnis, der gemeldete Plan des Akteurs, seine Begründung und verworfenen Alternativen, die Ergebnisse von Vertrag und Verifikation sowie jede Entscheidung der Engine mit ihrer Begründung |
| 4. Den Ablauf verdrahten | Jede Kante mit der Bedingung, unter der sie genommen wird, und ob der Durchlauf sie genommen hat |
| 5. Was dieser Durchlauf gelehrt hat | Jeder abgelehnte oder fehlgeschlagene Versuch und wie er gelöst wurde; Kompensationen; Abbrüche; die Ursache des Fehlschlags, falls der Durchlauf fehlgeschlagen ist |
| 6. Ihren Nachbau prüfen | Wie man einen Nachbau validiert, ausführt und mit diesem Durchlauf vergleicht |
| Anhang | Die vollständige Workflow-Definition |

Mit dem Anhang genügt ein Rezept allein, um den Workflow zu rekonstruieren. Eine Implementierung KANN zulassen, dass der Anhang und die Beispiel-Payloads weggelassen werden, für Rezepte, die keine Daten tragen dürfen.

Das Rezept gibt an, was der Akteur als seine Überlegungen **gemeldet** hat (9.2). Es DARF diese Meldung NICHT als verifizierte Darstellung dessen präsentieren, wie ein Modell seine Antwort berechnet hat.

Die Referenzimplementierung schreibt Rezepte als Markdown: `awa recipe <workflow> <journal>`.

### 14.2 Wiedergabe

Eine **Wiedergabe** stellt einen Durchlauf visuell dar und lässt eine Person sich durch ihn bewegen. Eine Implementierung der Wiedergabe MUSS:

- das, was sie an Position *p* zeigt, allein aus den Journalereignissen 1 bis *p* ableiten, sodass das Rückwärts- oder Vorwärtsgehen oder der direkte Sprung zu einer beliebigen Position für dieselbe Position dasselbe Bild zeigt;
- für jeden Knoten zeigen, ob er nicht erreicht wurde, läuft, wartet oder wiederholt wird, erledigt ist, fehlgeschlagen ist oder kompensiert wurde;
- zeigen, welche Kanten Token genommen haben und wo sich jedes lebende Token befindet;
- die Person ein Ereignis nach dem anderen in beide Richtungen gehen, direkt zu jedem Ereignis springen und den Durchlauf fortlaufend abspielen lassen;
- die Person jeden Knoten untersuchen lassen: seine Definition und jeden dort unternommenen Versuch mit seinen Überlegungen, Prüfungen und Entscheidungen der Engine bis zur aktuellen Position;
- die drei Trace-Level (9.2) unterscheiden.

Eine Wiedergabe, die einem laufenden Durchlauf folgt, SOLLTE das Journal als Server-Sent Events lesen (9.5).

Die Referenzimplementierung ist `tools/visualization/replay.html`.

## 15. Wissen

Jeder Durchlauf lehrt etwas: einen Ansatz, der angenommen wurde, einen Fehler und was ihn korrigiert hat, eine Route, die eine Entscheidung genommen hat, eine Ursache eines Fehlschlags. Die Wissensschicht bewahrt das, sodass der hundertste Durchlauf besser informiert ist als der erste. Ihr Entwurf beruht auf vier Regeln: Wissen wird **aus dem Journal destilliert**, es **kumuliert**, es ist **auf seine Belege rückführbar**, und es erreicht Akteure erst, nachdem **eine Person es geprüft hat**.

### 15.1 Einträge

Ein Wissenseintrag hat:

| Feld | Bedeutung |
|---|---|
| `id` | Sein Pfad in einem Bundle, ohne `.md`, zum Beispiel `strategies/claims-assess-damage` |
| `type` | `strategy`, `failure_pattern`, `decision_precedent` oder `lesson` |
| `title`, `description`, `tags` | Für Personen und für die Suche |
| `scope` | Der Workflow und der Knoten, um die es im Eintrag geht |
| `status` | `draft`, `reviewed` oder `deprecated` |
| `observations` | Die Anzahl der Durchläufe, die Belege beigetragen haben |
| `counts` | Zähler, die sich über Durchläufe hinweg aufsummieren |
| `latest` | Fakten aus dem jüngsten beitragenden Durchlauf |
| `sources` | Für jeden beitragenden Durchlauf: seine `run_id` und die `seq` jedes verwendeten Journalereignisses |
| `reviewed_by`, `reviewed_at`, `superseded_by` | Prüfung und Ersetzung |

| Typ | Destilliert aus | Sagt einem Akteur oder einem Designer |
|---|---|---|
| `strategy` | Den Überlegungen, die mit einem **angenommenen** Ergebnis gemeldet wurden | Einen Ansatz, der für diese Aktivität funktioniert hat, und wie oft er beim ersten Mal angenommen wird |
| `failure_pattern` | Einem abgelehnten oder fehlerhaften Versuch, mit den Bedingungen oder Kriterien, an denen er gescheitert ist | Was hier schiefgeht, wie oft und was es gelöst hat |
| `decision_precedent` | Einer Auswertung einer Entscheidung | Welche Eingaben auf welche Regel zutrafen und wohin sie geleitet wurden |
| `lesson` | Einem fehlgeschlagenen Durchlauf | Wo und warum Durchläufe dieses Workflows fehlschlagen und ob ihre Wirkungen rückgängig gemacht wurden |

### 15.2 Destillation

Die Destillation leitet Kandidateneinträge aus dem Journal eines Durchlaufs ab. Sie MUSS deterministisch sein und DARF ein Modell NICHT aufrufen: Dasselbe Journal ergibt immer dieselben Kandidaten. Jeder Kandidat MUSS die Journalereignisse nennen, aus denen er abgeleitet wurde.

Die `id` eines Kandidaten wird aus dem abgeleitet, worum es in ihm geht (der Workflow, der Knoten und bei einem Fehlschlag die Bedingungen oder der Fehler, die ihn kennzeichnen), nicht aus dem Durchlauf. Zwei Durchläufe, die dasselbe Muster zeigen, erzeugen daher dieselbe `id`.

### 15.3 Kumulierung

Die Aufnahme eines Durchlaufs in eine Wissensbasis MUSS:

- jeden Kandidaten, dessen `id` neu ist, als `draft` anlegen;
- für jeden Kandidaten, dessen `id` existiert: seine `counts` zu denen des Eintrags addieren, `latest` ersetzen, den Durchlauf zu `sources` hinzufügen und `observations` um eins erhöhen;
- den `status` des Eintrags unverändert lassen, sodass geprüftes Wissen geprüft bleibt, während sich Belege ansammeln;
- idempotent sein: Die Aufnahme eines bereits aufgenommenen Durchlaufs ändert nichts.

### 15.4 Prüfung und Verwendung

Nur eine Person setzt einen Eintrag auf `reviewed`. Eine Implementierung MUSS aufzeichnen, wer und wann.

Eine Aktivität fordert Wissen mit einer Bindung `knowledge` an:

| Feld | Standard | Bedeutung |
|---|---|---|
| `types` | `strategy`, `failure_pattern` | Gewünschte Eintragstypen |
| `tags` | beliebig | Nur Einträge mit mindestens einem dieser Tags |
| `max_entries` | 5 | Höchstzahl der gegebenen Einträge |
| `min_status` | `reviewed` | `draft` lässt auch ungeprüfte Einträge zu |

Wenn eine solche Aktivität ausgeführt wird, gibt die Engine dem Akteur die passenden Einträge zu dieser Aktivität, geprüfte Einträge zuerst und dann nach `observations`, und zeichnet `knowledge.retrieved` mit ihrer Aufstellung auf. Eine Engine DARF einem Akteur einen Eintrag `deprecated` NICHT geben, und sie DARF ihm einen Eintrag `draft` NICHT geben, es sei denn, die Bindung setzt `min_status: draft`. Aktivitäten ohne Bindung erhalten kein Wissen.

Wissen informiert die Strategie des Akteurs. Es lockert nie den Ergebnisvertrag (Abschnitt 11): Ein mit Wissen erzeugtes Ergebnis wird genau wie jedes andere geprüft.

### 15.5 Portabilität: Open Knowledge Format

Wissen wird als Bundle im Open Knowledge Format (OKF), Version 0.3, ausgetauscht: ein Verzeichnis von Markdown-Dateien mit YAML-Frontmatter, ein Konzept pro Datei, das jeder OKF-Verbraucher ohne AWA-Software lesen kann. Eine Implementierung MUSS eine Wissensbasis als konformes Bundle exportieren und ein solches importieren können.

| AWA | OKF |
|---|---|
| `id` des Eintrags | Der Pfad des Konzepts |
| `type` | `type`: `Strategy`, `Failure Pattern`, `Decision Precedent`, `Lesson` |
| `title`, `description`, `tags` | `title`, `description`, `tags` |
| `scope` | `resource`: `urn:awa:workflow:<workflow id>:node:<node id>` |
| `status` `draft` / `reviewed` / `deprecated` | `status` `draft` / `stable` / `deprecated` |
| `reviewed_by`, `reviewed_at` | `verified`: ein Ereignis mit `by: human:<reviewer>` und `at` |
| `updated_at` | `generated.at`, mit `generated.by: agent:awa-distiller` |
| `sources` | `sources`: einer pro Durchlauf, `resource: urn:awa:run:<run id>` |
| `superseded_by` | `superseded_by`: der Bundle-Pfad des Ersatzes |
| Alles andere | Erweiterungsschlüssel namens `x-awa-<name>` |

Das Bundle hat eine Wurzeldatei `index.md`, deren Frontmatter `okf_version: "0.3"` deklariert, eine `index.md` pro Typverzeichnis und eine `log.md`, die Anlagen, Aktualisierungen, Prüfungen und Abkündigungen nach Datum aufzeichnet. Der Markdown-Text jedes Konzepts wird aus den Daten des Eintrags erzeugt, sodass ein Leser keinen der Erweiterungsschlüssel braucht, um ihn zu verstehen.

Ein Import MUSS von AWA geschriebene Konzepte exakt wiederherstellen, einschließlich der Information, welche Durchläufe bereits aufgenommen wurden. Von anderen Erzeugern geschriebene Konzepte werden als Einträge mit erhaltenem Text importiert; ein fremdes Konzept, dessen OKF-Status fehlt oder `stable` ist, wird als `reviewed` behandelt.

### 15.6 Konformität

Die Stufe `knowledge` umfasst 15.1 bis 15.4. Sie hat eigene Testfälle in `spec/conformance/knowledge/` (Anhang A): geskriptete Durchläufe, die Aufnahme ihrer Journale, Prüfungen und was die Wissensbasis danach enthält und was Akteure erhalten. Der Inhalt von `counts` und `latest`, die `tags` und `max_entries` einer Bindung und der Austausch im Open Knowledge Format (15.5) sind durch `sdk/typescript/tests/knowledge.test.ts` festgelegt.

## 16. Modellentscheidungen

Eine Entscheidungstabelle braucht jeden Fall vorweggenommen als Regel. Manches Routing hängt von Ermessen ab, das sich so nicht aufschreiben lässt. Ein Entscheidungsknoten KANN daher ein `decision_model` tragen, das ein Sprachmodell entscheiden lässt. Damit das Ergebnis vorhersehbar bleibt, ist die Freiheit des Modells auf allen Seiten begrenzt: Es wählt aus Optionen, die der Workflow aufzählt, seine Antwort wird validiert, und alles andere ist keine Entscheidung.

### 16.1 Definition

| Feld | Standard | Bedeutung |
|---|---|---|
| `model` | Standard der Engine | Modellreferenz (12.1). Entscheidungen sind ein naheliegender Einsatz für `tier:fast` und für eingebettete Modelle |
| `instructions` | erforderlich | Wie zu entscheiden ist, in natürlicher Sprache |
| `options` | erforderlich, mindestens 2 | Die einzig möglichen Entscheidungen. Jede hat eine `id`, eine `description`, wann sie zutrifft, und die `output_edge_id`, die sie nimmt |
| `inputs` | alle Token-Daten | Die Eigenschaften der Token-Daten, die dem Modell gezeigt werden |
| `strategy` | `table_first`, wenn der Knoten eine Tabelle oder eine externe Engine hat, sonst `model` | Siehe 16.2 |
| `output` | keine | Name einer Eigenschaft der Token-Daten, die die ID der gewählten Option erhält, damit spätere Knoten sie nutzen können |
| `min_confidence` | 0 | Eine Entscheidung mit geringerer oder nicht angegebener Konfidenz ist keine Entscheidung |
| `votes` | 1 | Anzahl unabhängiger Stichproben (16.3) |
| `temperature` | 0 bei einer Stimme, 0,7 bei mehreren | Sampling-Temperatur |

Ein Entscheidungsknoten hat eine `decision_table`, ein `decision_model` oder beides. Die Kante jeder Option MUSS den Knoten verlassen, und die IDs der Optionen MÜSSEN eindeutig sein (4.3).

### 16.2 Strategie

| Strategie | Verhalten |
|---|---|
| `table_first` | Die Tabelle oder die externe Engine wird zuerst befragt (5.5). Entscheidet sie, wird **kein Modell aufgerufen**. Andernfalls entscheidet das Modell. |
| `model` | Das Modell entscheidet. Eine etwaige Tabelle am Knoten wird ignoriert. |

`table_first` hält jeden vorweggenommenen Fall deterministisch und kostenlos und setzt einen Modellaufruf nur für den Rest ein.

### 16.3 Entscheiden

Die Engine fordert das Modell auf, mit einem JSON-Objekt zu antworten, das `option`, `confidence` (0 bis 1) und `rationale` enthält. Dem Modell werden der Name und die Beschreibung des Knotens, die Anweisungen, die Optionen mit ihren Beschreibungen und die ausgewählten Eingaben gezeigt. Sonst nichts.

Eine Antwort ist eine **gültige Stimme**, wenn sie genau eine Options-ID nennt. Eine Antwort, die kein gültiges JSON ist, zählt dennoch, wenn genau eine Options-ID darin vorkommt, so wie kleine Modelle oft antworten; eine solche Stimme hat keine Konfidenz. Eine Antwort, die eine nicht angebotene ID, mehr als eine ID oder keine nennt, ist eine ungültige Stimme. Ein Modell, das nicht erreichbar ist, gibt eine ungültige Stimme ab.

Ist `votes` größer als 1, nimmt die Engine entsprechend viele unabhängige Stichproben. Die Entscheidung ist die Option mit einer **absoluten Mehrheit aller abgegebenen Stimmen**, gültig oder nicht. Ihre Konfidenz ist der Mittelwert der Konfidenzen, die ihre Stimmen angegeben haben.

Es gibt **keine Entscheidung**, wenn keine Option eine absolute Mehrheit hat oder wenn `min_confidence` über 0 liegt und die Konfidenz geringer ist oder nicht angegeben wurde.

### 16.4 Ergebnis und Aufzeichnung

Bei einer Entscheidung bewegt sich das Token entlang der Kante der Option. Ohne Entscheidung bewegt es sich entlang der `default_output_edge_id`; hat der Knoten keine, schlägt das Token mit `NO_ROUTE` fehl. Eine Engine DARF eine Option, die das Modell nicht gültig gewählt hat, NICHT wählen.

`decision.evaluated` zeichnet `method` auf: `table`, `model`, `default` oder `none`. Für einen Knoten mit einem Modell zeichnet es außerdem unter `model` die gewählte `option`, die `confidence`, `min_confidence`, jede Stimme (ihre Option, Konfidenz oder warum sie ungültig war), den Token-Verbrauch und `no_decision_reason` auf, wenn es keine Entscheidung gab. Die Begründung des Modells wird als Ereignis `reasoning.recorded` ins Journal geschrieben, und das Modell, das gedient hat, als Ereignis `meta.recorded` mit dem Gegenstand `model_selection`.

## 17. Tools

Ein Tool ist eine Funktion, die ein Akteur während der Erledigung einer Aktivität aufrufen darf: etwas nachschlagen, etwas berechnen, etwas bewirken. AWA zeichnet jeden Aufruf auf: welches Tool, wann, mit welchen Argumenten, was zurückkam, und einen Verweis auf die API, den Befehl oder die entfernte Prozedur, die tatsächlich ausgeführt wurde.

### 17.1 Definition

Eine Aktivität führt ihre Tools in `tools` auf. Tool-Namen MÜSSEN innerhalb der Aktivität eindeutig sein.

| Feld | Bedeutung |
|---|---|
| `name` | Der Name, den der Akteur aufruft |
| `description` | Was es tut und wann es zu verwenden ist. Wird dem Modell gegeben |
| `parameters` | JSON Schema des Argumentobjekts |
| `binding` | Was ausgeführt wird (17.2) |
| `documentation` | Wo die zugrunde liegende Schnittstelle dokumentiert ist, zum Beispiel ein OpenAPI-Dokument |
| `timeout` | Längste Dauer, die ein Aufruf haben darf (Standard `PT30S`) |
| `guardrails` | Leitplanken für jeden Aufruf des Tools, an den Prüfpunkten `tool_call` und `tool_result` (Abschnitt 31) |

### 17.2 Bindungen

| `kind` | Felder | Führt aus | Im Journal festgehaltener Verweis |
|---|---|---|---|
| `http` | `method`, `url`, `headers` | Eine HTTP-Anfrage | Die aufgelöste URL, ohne ihren Query-String |
| `command` | `command`, `args` | Ein Programm auf dem Host der Engine | `command:<program>` |
| `jsonrpc` | `endpoint`, `method` | Einen JSON-RPC-2.0-Aufruf über HTTP | `<endpoint>#<method>` |
| `grpc` | `endpoint`, `service`, `method` | Einen gRPC-Aufruf | `grpc://<endpoint>/<service>/<method>` |
| `mcp` | `server`, `tool` | Ein Tool auf einem Server des Model Context Protocol | `mcp://<server>/<tool>` |
| `function` | `name` | Einen bei der Engine registrierten Handler | `function:<name>` |

In `url` und in jedem Element von `args` wird `{name}` durch das gleichnamige Argument ersetzt. Bei `http` werden Argumente, die nicht in der URL verwendet werden, bei `GET`, `DELETE` und `HEAD` als Query-Parameter gesendet und andernfalls als JSON-Body. Bei `command` wird jedes Element von `args` als genau ein Argument übergeben, und es ist keine Shell beteiligt, sodass der Inhalt eines Arguments keine Befehle hinzufügen kann; verwendet kein Element ein Argument, werden die Argumente als JSON über die Standardeingabe übergeben.

In `headers` wird `{{secret:NAME}}` durch ein Geheimnis ersetzt, das das Deployment bereitstellt. Header und Geheimnisse DÜRFEN NICHT ins Journal geschrieben werden.

Eine Engine MUSS `http`, `jsonrpc`, `command` und `function` implementieren. Sie SOLLTE `mcp` und `grpc` implementieren, und wo sie es tut, MUSS sie sich so verhalten, wie 17.7 und 17.8 es festlegen. Ein Deployment KANN für jede Art einen eigenen Executor registrieren, der dann den der Engine ersetzt. Ein Aufruf einer Art ohne Executor schlägt mit `VALIDATION_ERROR` fehl.

### 17.3 Aufrufen

Für jeden Aufruf MUSS die Engine in dieser Reihenfolge:

1. Ein unbekanntes Tool (`UNKNOWN_TOOL`) und einen Aufruf über `budgets.max_tool_calls` hinaus (`TOOL_BUDGET_EXCEEDED`) ablehnen. Jeder Aufruf zählt zum Budget, abgelehnte eingeschlossen.
2. Die Argumente gegen `parameters` validieren und ungültige ablehnen (`VALIDATION_ERROR`). Es wird nichts ausgeführt.
3. Die Berechtigungen des Deployments anwenden (17.4) und ablehnen, was sie verbieten (`PERMISSION_DENIED`). Unter einer Autorisierungsrichtlinie anschließend einen Aufruf ablehnen, den der Principal, der die Aktivität erledigt, nicht tätigen darf (`FORBIDDEN`, 30.4).
4. `tool.invoked` aufzeichnen.
5. Die Bindung ausführen, begrenzt durch `timeout`.
6. `tool.completed` mit dem Resultat oder `tool.failed` mit dem Fehler aufzeichnen.

Leitplanken (Abschnitt 31) am Prüfpunkt `tool_call` laufen zwischen den Schritten 1 und 2, am Prüfpunkt `tool_result` zwischen den Schritten 5 und 6.

Ein fehlgeschlagener oder abgelehnter Aufruf lässt die Aktivität nicht von selbst fehlschlagen. Der Fehlschlag wird dem Akteur als Resultat des Aufrufs zurückgegeben, damit ein Agent ihn lesen und darauf reagieren kann. Er wird in jedem Fall ins Journal geschrieben: `tool.failed` mit `invoked: false` für einen Aufruf, der vor seiner Ausführung abgelehnt wurde.

Ist der Akteur ein KI-Agent, gibt die Engine dem Modell die Namen, Beschreibungen und Parameter der Tools; führt jeden vom Modell angeforderten Aufruf durch die obigen Schritte; gibt die Resultate an das Modell zurück; und wiederholt dies, bis das Modell seine Antwort gibt. Andere Akteure rufen Tools über denselben Runner auf, sodass ihre Aufrufe auf dieselbe Weise aufgezeichnet werden.

### 17.4 Berechtigungen

Ein Workflow-Dokument kann jede URL und jedes Programm benennen. Was tatsächlich ausgeführt werden darf, entscheidet das Deployment:

- Bindungen `command` DÜRFEN NICHT ausgeführt werden, es sei denn, das Deployment erlaubt Befehle, entweder alle oder eine benannte Liste. Standardmäßig ist keiner erlaubt.
- Ein Deployment KANN Bindungen `http` und `jsonrpc` auf eine Liste von Hosts beschränken.
- Bindungen `http` und `jsonrpc` erreichen nur Adressen `http` und `https`. Jedes andere Schema (eine Datei, eine Data-URL) wird mit `VALIDATION_ERROR` abgelehnt, bevor irgendetwas aufgerufen wird.
- Eine Weiterleitung ist ein Aufruf einer anderen Adresse: Jeder Schritt wird an der Liste der Hosts gemessen, und ein Schritt zu einem Host, der nicht auf ihr steht, wird mit `PERMISSION_DENIED` abgelehnt. Von der Bindung gesetzte Header, die Geheimnisse tragen können, DÜRFEN NICHT an einen anderen Ursprung weitergesendet werden.
- Eine Engine MUSS begrenzen, was ein Aufruf zurückgeben darf, und einen Aufruf fehlschlagen lassen, dessen Antwort größer ist. Die Referenzgrenze beträgt 4 MiB und ist vom Deployment konfigurierbar.
- Eine Bindung `mcp`, die vom eigenen Executor der Engine ausgeführt wird, erreicht nur einen Server, den das Deployment deklariert (17.7), über dessen Namen. Eine Bindung, die einen anderen Server benennt, wird mit `PERMISSION_DENIED` abgelehnt. Ein Server, den die Engine als Programm startet, unterliegt über sein Programm der Regel für Bindungen `command`: Er startet nicht, es sei denn, das Deployment erlaubt Befehle, alle oder genau diesen. Ein über HTTP erreichter Server unterliegt der Liste der Hosts, Weiterleitungen eingeschlossen, so wie Bindungen `http`.
- Der Endpunkt einer Bindung `grpc` unterliegt der Liste der Hosts. Der Aufruf erfolgt über TLS, es sei denn, das Deployment erlaubt Klartext für diesen Host (17.8).

### 17.5 Aufzeichnung

| Ereignis | `data` |
|---|---|
| `tool.invoked` | `call_id`, `tool`, `link`, `binding` (Art und was ausgeführt wird: Methode und URL, oder Befehlszeile, oder Endpunkt und Methode), `arguments`, `documentation`, `simulated` |
| `tool.completed` | `call_id`, `tool`, `link`, `status` (HTTP-Status, Exit-Code), `duration_ms`, `result` |
| `tool.failed` | `call_id`, `tool`, `link`, `invoked`, `error.message`, `error.code`, `status`, `duration_ms` |

Jedes Ereignis trägt die `time`, zu der es aufgezeichnet wurde, die `node_id` der Aktivität und den `attempt`, zu dem es gehört, sodass jeder Aufruf genau im Durchlauf verortet werden kann. `call_id` verbindet die Ereignisse eines Aufrufs. Tool-Ereignisse liegen zwischen dem `activity.started` ihres Versuchs und dem Ereignis, das ihn beendet.

Argumente und Resultate folgen dem Payload-Modus (9.4). Der `link` wird nie gehasht oder weggelassen: Welche Schnittstelle aufgerufen wurde, ist immer festgehalten, auch wenn das, was gesendet wurde, es nicht ist. Sofern der Modus nicht `full` ist, werden der Verweis und die Bindung so aufgezeichnet, wie sie deklariert sind, mit ihren Platzhaltern, und nicht ausgefüllt: Ein Argument, das Teil einer Adresse oder einer Befehlszeile geworden ist, bleibt ein Argument.

In der Simulation DARF eine Engine Bindungen NICHT ausführen. Sie zeichnet den Aufruf mit `simulated: true` auf und gibt ein Resultat zurück, das das Deployment geskriptet hat.

Ein Rezept (14.1) führt unter den Voraussetzungen jedes Tool mit seiner Bindung auf und unter jedem Versuch die Aufrufe, die er getätigt hat, mit ihrer Zeit, ihrem Verweis und ihrem Ausgang. Eine Wiedergabe (14.2) zeigt jeden Aufruf als Schritt, mit seinem Verweis.

### 17.6 Konformität

Die Stufe `tools` umfasst 17.3 bis 17.5, und die Stufe `model_decision` umfasst Abschnitt 16. Ihre Testfälle sind Ausführungsfälle (Anhang A) mit geskripteten `tools` oder `model`. Andere Bindungen als `function` sowie Agenten, die ihre Tool-Aufrufe selbst wählen, sind durch `sdk/typescript/tests/router_tools_decisions.test.ts` festgelegt.

Die Executors aus 17.7 und 17.8 gehören nicht zur Stufe `tools`: Eine Implementierung kann `tools` ohne sie beanspruchen, und kein Testfall erreicht sie, da jeder einen laufenden Server bräuchte. Sie sind durch `sdk/typescript/tests/protocols_mcp.test.ts` und `sdk/typescript/tests/protocols_grpc.test.ts` sowie deren Python-Gegenstücke festgelegt, gegen Server, die die Tests starten.

### 17.7 Server des Model Context Protocol

Ein Deployment deklariert die Server des Model Context Protocol (MCP), die seine Tools verwenden dürfen, mit Namen in `mcp_servers`. Eine Bindung der Art `mcp` benennt in `server` einen davon und in `tool` das Tool des Servers.

| Deklaration | Felder | Die Engine erreicht den Server |
|---|---|---|
| Ein Programm | `command`, `args`, `env`, `cwd` | Indem sie das Programm startet und über dessen Standardeingabe und -ausgabe mit ihm spricht. `args` werden mit einem Element pro Argument übergeben, ohne Shell; `env` wird der Umgebung des Programms hinzugefügt |
| Eine Adresse | `url`, `headers` | Über Streamable HTTP unter dieser `url`. In `headers` wird `{{secret:NAME}}` wie in 17.2 ersetzt; Header werden nie ins Journal geschrieben |

Die Engine spricht MCP so, wie die Revision 2025-11-25 es definiert, und eröffnet jede Verbindung mit dem Handshake `initialize`; sie akzeptiert einen Server, der mit der Revision 2024-11-05 oder einer späteren antwortet, die sie kennt, und lässt den Aufruf andernfalls mit `TOOL_ERROR` fehlschlagen. Revisionen ohne den Handshake werden nicht verwendet.

Eine Verbindung wird beim ersten Aufruf eines Durchlaufs an diesen Server geöffnet und von jedem späteren Aufruf des Durchlaufs an ihn wiederverwendet, gleich welche Aktivität oder welcher Versuch ihn tätigt. Die Engine schließt jede Verbindung eines Durchlaufs, wenn der Durchlauf endet und wenn er anhält, um zu warten (5.6); ein späterer Aufruf öffnet eine neue. Das Schließen beendet einen Server, den die Engine gestartet hat. In der Simulation wird keine Verbindung geöffnet (17.5).

Ein Aufruf ist eine Anfrage `tools/call` mit `name` auf das `tool` der Bindung und `arguments` auf die Argumente des Aufrufs gesetzt. Sein Ausgang:

| Der Server antwortet mit | Die Engine zeichnet auf |
|---|---|
| Einem Resultat ohne `isError` | `tool.completed`. Das `result` ist der `structuredContent` des Resultats, sofern es einen hat. Andernfalls, wenn sein `content` ein einzelner Textblock ist, der Text, als JSON geparst, wenn er JSON ist. Andernfalls die Liste `content` wie empfangen |
| Einem Resultat mit `isError: true` | `tool.failed` mit `TOOL_ERROR` und dem Text seines Inhalts als Meldung |
| Einem JSON-RPC-Fehler | `tool.failed` mit `TOOL_ERROR`, der Meldung des Fehlers und seinem Code als `status` |
| Nichts innerhalb des `timeout` des Tools | `tool.failed` mit `TIMEOUT`. Die Engine sendet `notifications/cancelled` für die Anfrage |
| Einem Programm, das nicht startet oder sich beendet, einer abgelehnten oder geschlossenen Verbindung, einer Antwort, die kein MCP ist | `tool.failed` mit `TOOL_ERROR` |

Die Grenze dessen, was ein Aufruf zurückgeben darf (17.4), gilt für jede Nachricht, die der Server sendet.

### 17.8 gRPC

Eine Bindung der Art `grpc` tätigt einen einzigen unären Aufruf: `method` von `service` (sein vollständiger Name, mit Paket) an `endpoint` (`host:port`; ein Präfix `grpc://` oder `grpcs://` wird ignoriert). Streaming-Methoden werden mit `VALIDATION_ERROR` abgelehnt.

Die Engine erfährt die Anfrage- und Antwortnachrichten aus den `.proto`-Dateien, die das Deployment bereitstellt (`grpc.protos`, mit `grpc.include_dirs` für deren Importe). Definiert keine von ihnen den Dienst, fragt sie den Server über gRPC Server Reflection (Version `v1` oder `v1alpha`), es sei denn, das Deployment schaltet die Reflection ab (`grpc.reflection: false`). Ein Dienst, den keines von beiden beschreibt, lässt den Aufruf mit `VALIDATION_ERROR` fehlschlagen.

Die Argumente sind die Anfragenachricht in JSON, mit den Feldnamen, wie sie in der `.proto`-Datei geschrieben sind. Das Resultat ist die Antwortnachricht in derselben Form: skalare, Aufzählungs- und wiederholte Felder mit ihren Standardwerten vorhanden, wenn sie nicht gesetzt sind, ein nicht gesetztes Nachrichtenfeld fehlt, Aufzählungen nach Namen, 64-Bit-Ganzzahlen als Strings, Bytes in Base64.

Der Aufruf erfolgt über TLS, mit den vertrauenswürdigen Stammzertifikaten des Hosts oder den `grpc.root_certificates` des Deployments. Im Klartext erfolgt er nur an einen Host, den das Deployment in `grpc.plaintext_hosts` aufführt. Seine Frist ist das `timeout` des Tools.

| Der Aufruf endet mit | Die Engine zeichnet auf |
|---|---|
| `OK` | `tool.completed`, mit `status` `OK` |
| `DEADLINE_EXCEEDED` | `tool.failed` mit `TIMEOUT` und `status` `DEADLINE_EXCEEDED` |
| Jedem anderen Status | `tool.failed` mit `TOOL_ERROR`, den Statusdetails als Meldung und dem Namen des Statuscodes, zum Beispiel `NOT_FOUND`, als `status`. Ein eigenes `PERMISSION_DENIED` eines Servers ist ein solcher Status, nicht die Ablehnung durch das Deployment aus 17.4 |

Kanäle werden innerhalb eines Durchlaufs wiederverwendet und geschlossen, wenn er endet, so wie MCP-Verbindungen (17.7). Aufrufmetadaten, Client-Zertifikate und Streaming-Aufrufe liegen außerhalb des Geltungsbereichs; ein Deployment, das sie braucht, registriert einen eigenen Executor (17.2).

## 18. Geschäftsereignisse

Ein Workflow steht nicht für sich allein. Er wird durch etwas gestartet, das im Geschäft geschehen ist, er wartet darauf, dass Dinge geschehen, und was er tut, ist für andere Systeme von Interesse. Dieser Abschnitt macht diese drei Beziehungen explizit und gibt ihnen eine einheitliche Form.

### 18.1 Das Geschäftsereignis

Ein **Geschäftsereignis** ist die Aussage, dass etwas geschehen ist. Es hat die Attribute von [CloudEvents 1.0](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md):

| Attribut | Erforderlich | Bedeutung |
|---|---|---|
| `specversion` | ja | `"1.0"` |
| `id` | ja | Eindeutig innerhalb von `source`. Zwei Ereignisse mit derselben `source` und derselben `id` sind dasselbe Ereignis |
| `source` | ja | Wo es geschehen ist, als URI-Referenz |
| `type` | ja | Was geschehen ist, zum Beispiel `documents.uploaded`. Auf diesen Namen beziehen sich Workflows und Customer Journeys |
| `time` | nein | Wann es geschehen ist |
| `subject` | nein | Wen oder was es betrifft |
| `data` | nein | Ein Objekt mit den Einzelheiten |

Ereignisse gelangen zwischen einer Engine und der Außenwelt über einen **Host**: das Programm, das Engines ausführt. Eine Engine öffnet nie selbst eine Verbindung zu einem Broker. Ein Host, der Ereignisse aus Kafka, über einen Webhook oder aus einer Warteschlange empfängt, übersetzt sie in diese Form und stellt sie zu; ein Host, dem ein veröffentlichtes Ereignis übergeben wird, sendet es dorthin, wo das Deployment es haben will.

### 18.2 Veröffentlichen

Ein Nachrichten- oder Signal-Ereignisknoten mit `event_definition.mode` `"publish"` veröffentlicht ein Geschäftsereignis, wenn ein Token ihn erreicht. Das Token wird nicht angehalten.

- `type` ist `event_definition.name`.
- `data` enthält die Werte der in `event_definition.data` aufgeführten Pfade, gelesen aus den Daten des Tokens. Sonst wird nichts veröffentlicht: Was den Durchlauf verlässt, wird ausgewählt, nie das ganze Token.
- `id` ist `<run_id>:<node_id>:<visit>`, sodass ein wiederhergestellter Durchlauf, der den Knoten erneut passiert, dasselbe Ereignis veröffentlicht und ein Empfänger das Duplikat verwerfen kann.
- `source` ist `urn:awa:run:<run_id>`.

Die Engine verzeichnet `event.published`, bevor sie das Ereignis an den Host übergibt: Das Journal ist die Outbox. Meldet der Host, dass er das Ereignis nicht senden konnte, ist das Token `failed` mit dem Fehlercode `EVENT_PUBLISH_FAILED`; ein wiederhergestellter Durchlauf (10.3) veröffentlicht es erneut unter derselben `id`.

### 18.3 Warten

Ein Nachrichten- oder Signal-Ereignisknoten mit `event_definition.mode` `"wait"` oder ohne `mode` hält das Token an, bis ein passendes Geschäftsereignis zugestellt wird.

| `event_definition` | Bedeutung |
|---|---|
| `name` | Der `type`, auf den gewartet wird. Erforderlich |
| `correlation_key` | Für eine `message`: ein Pfad, der sowohl in den Daten des Tokens bei Beginn des Wartens als auch in den `data` des Ereignisses gelesen wird. Das Ereignis passt nur, wenn beide Werte als Zeichenketten gleich sind. Ohne ihn passt jedes Ereignis des Typs. Ein `signal` ignoriert ihn |
| `timeout` | Eine Dauer (13.5). Verstreicht sie ohne Treffer, läuft das Warten ab |
| `timeout_edge_id` | Die Kante, die ein Token nimmt, wenn das Warten abläuft. Sie wird sonst nie genommen |

Erreicht ein Token den Knoten, verzeichnet die Engine `event.waiting` mit der Frist, setzt das Token auf `waiting` und speichert den Durchlauf dauerhaft. Der Durchlauf ist `waiting_event` (5.7).

**Zustellung.** Stellt der Host ein Ereignis zu, ermittelt die Engine die angehaltenen Tokens, zu denen es passt. Eine `message` gibt das erste davon frei, in der Reihenfolge der Tokens; ein `signal` gibt alle frei. Für jedes davon verzeichnet die Engine `event.received`, führt die `data` des Ereignisses in die Daten des Tokens zusammen (außer Eigenschaften, deren Namen mit `_` beginnen) und leitet das Token über die Kanten weiter, die den Knoten verlassen, ausgenommen die `timeout_edge_id`.

Die Zustellung ist **idempotent**: Eine Engine MUSS ein Ereignis ignorieren, dessen `id` sie für den Durchlauf bereits angenommen hat. Die Menge der angenommenen Ereignisse ist Teil eines Checkpoints (10.3).

Ein Ereignis, das zu keinem angehaltenen Token passt, wird von der Engine nicht aufbewahrt. Ein Host KANN es aufbewahren und später zustellen; der Referenz-Host tut das nicht, daher sollte ein Workflow mit dem Warten beginnen, bevor das Ereignis eintreten kann.

**Zeitüberschreitung.** Verstreicht die Frist, verzeichnet die Engine `event.timed_out`. Mit einer `timeout_edge_id` nimmt das Token diese Kante. Ohne sie ist das Token `failed` mit dem Fehlercode `EVENT_TIMEOUT`: Ein Warten, für das niemand eine Antwort vorgesehen hat, DARF NICHT hängen bleiben und DARF NICHT so weitergehen, als wäre das Ereignis eingetroffen.

Eine Engine beobachtet die Uhr für angehaltene Tokens nicht. Der Host fragt nach der nächsten Frist und teilt der Engine mit, wann sie verstrichen ist; so kostet ein Durchlauf, der zwei Wochen wartet, während des Wartens nichts.

### 18.4 Starten

Ein `start`-Ereignis KANN `event_definition.name` tragen. Es gibt an, welches Geschäftsereignis den Workflow startet. Eine Engine macht damit nichts; ein Host verwendet es, oder ein Auslöser einer Customer Journey (19.3), um einen Durchlauf mit den `data` des Ereignisses als Eingabe zu starten.

### 18.5 Konformität

Die Stufe `events` umfasst 18.2 und 18.3. Ihre Testfälle verwenden eine `deliver`-Liste: Nachdem der Durchlauf zur Ruhe gekommen ist, stellt der Runner jedes Ereignis der Reihe nach zu oder lässt mit `{"expire": true}` die anstehenden Fristen verstreichen und vergleicht dann.

## 19. Customer Journeys

Ein Workflow beschreibt, wie ein Stück Arbeit erledigt wird. Ein Kunde, ein Lieferant oder eine Bestellung durchlebt mehrere davon, über Tage oder Monate, mit Wartezeiten dazwischen. Eine **Customer Journey** ist die Ebene, die dieses Leben beschreibt: die Phasen, die ein Subjekt durchläuft, welche Workflows jede Phase bedienen und was als Erfolg gilt.

Eine Customer Journey ersetzt keine Workflows und hat keine Tokens. Sie ist ein kleiner Zustandsautomat über Geschäftsereignissen. Alles, was sie weiß, hat sie aus einem Ereignis oder aus dem Ende eines Durchlaufs erfahren.

### 19.1 Definition

Eine Definition einer Customer Journey entspricht `spec/json-schema/journey.schema.json`:

| Eigenschaft | Bedeutung |
|---|---|
| `id`, `name`, `version` | Identität |
| `subject.name` | Was die Customer Journey durchläuft: „Kunde“, „Bestellung“ |
| `subject.key` | Der Pfad in den `data` des Ereignisses, der ein Subjekt identifiziert. Ereignisse mit demselben Wert gehören zur selben Instanz der Customer Journey |
| `stages` | Geordnete Liste der Phasen (19.2) |
| `triggers` | Was Geschäftsereignisse mit der Customer Journey tun (19.3) |
| `goals` | Jedes hat eine `id`, einen `name` und eine `expression` (Abschnitt 6) über den Daten der Customer Journey. Das Erreichen wird einmal verzeichnet |
| `exits` | Geschäftsereignisse, die die Customer Journey beenden, jeweils mit dem `outcome` (`completed` oder `abandoned`) und einem `reason` |
| `collect` | Pfade der Ereignis- und Durchlaufdaten, die als Daten der Customer Journey behalten werden. Fehlt die Eigenschaft, wird alles behalten |
| `artefacts` | Die Arten von Dingen, die übergeben werden (19.8) |
| `touchpoints` | Die Kontaktmomente, mit Kanal, Technologie und dem, was ausgetauscht wird (19.8) |
| `sentiment` | Wie die Stimmung des Subjekts geschätzt wird (19.9) |

### 19.2 Phasen

| Eigenschaft | Bedeutung |
|---|---|
| `id`, `name`, `description` | Identität |
| `workflows` | IDs der Workflows, die die Arbeit dieser Phase erledigen. Informativ: Darüber verknüpfen Lesende und Visualisierungen die beiden Ebenen |
| `on_enter.start_workflow` | Ein Workflow, den der Host beim Eintritt in die Phase startet, mit den Daten der Customer Journey als Eingabe |
| `complete_when` | Eine Bedingung (Abschnitt 6) über den Daten der Customer Journey. Die Phase ist abgeschlossen, wenn sie wahr wird |
| `max_duration` | Eine Dauer (13.5). Eine Phase, die länger dauert, ist **gestockt** |
| `owner` | Wer handeln muss, wenn die Customer Journey in dieser Phase stockt: ein Team, eine Rolle oder eine Person, so wie die Organisation sie benennt. `journey.stalled` trägt diese Angabe |
| `scene` | Was eine Person in dieser Phase sähe, in den Worten der Organisation: der Ort, die Personen und was sie tun. Informativ (19.8) |
| `transitions` | Eine Liste von `{to, condition, is_default}`. Wird die Phase abgeschlossen, benennt der erste Eintrag, dessen `condition` wahr ist, die nächste Phase; andernfalls derjenige, der mit `is_default` markiert ist, oder einer ohne Bedingung |

Wird eine Phase abgeschlossen und hat sie keine Eigenschaft `transitions`, geht die Customer Journey zur nächsten Phase der Liste über. Ist `transitions` vorhanden und leer oder ist die Phase die letzte, ist die Customer Journey `completed`. Gibt es Übergänge und trifft keiner zu, bleibt die Customer Journey in der Phase; sie rät nicht.

### 19.3 Auslöser

| Eigenschaft | Bedeutung |
|---|---|
| `event` | Der `type` des Geschäftsereignisses |
| `starts_journey` | Ist der Wert wahr und hat das Subjekt keine aktive Instanz, wird eine in der ersten Phase angelegt |
| `enter_stage` | Die Instanz in diese Phase versetzen |
| `start_workflow` | Diesen Workflow mit den `data` des Ereignisses als Eingabe starten |

### 19.4 Instanz und Aufzeichnung

Eine Instanz einer Customer Journey hat eine `id`, den Wert `subject_key`, einen `status` (`active`, `completed`, `abandoned`), die aktuelle `stage_id`, ihre `data`, die in ihrem Namen gestarteten `runs` (jeweils mit `run_id`, `workflow_id`, `stage_id` und Status) und eine nur durch Anfügen wachsende Liste von **Journey-Ereignissen**, die `spec/json-schema/journey-event.schema.json` entsprechen:

| Typ | Wann |
|---|---|
| `journey.started` | Die Instanz wird angelegt |
| `journey.event_received` | Ein Geschäftsereignis, das das Subjekt betrifft, ist eingetroffen. Trägt das Ereignis |
| `journey.stage_entered`, `journey.stage_completed` | Eine Phase beginnt oder endet. Der Abschluss trägt die verbrachte Zeit |
| `journey.run_started`, `journey.run_ended` | Ein Durchlauf eines Workflows beginnt oder kommt zur Ruhe. Beide tragen `run_id`, die Verbindung von dieser Aufzeichnung zum Journal des Durchlaufs (Abschnitt 9) |
| `journey.goal_reached` | Die Bedingung eines Ziels ist wahr geworden |
| `journey.touchpoint` | Ein Kontaktpunkt hat stattgefunden (19.8) |
| `journey.sentiment_changed` | Die Schätzung der Stimmung des Subjekts hat sich geändert (19.9) |
| `journey.stalled` | Eine Phase hat ihre `max_duration` überschritten, ein Durchlauf der Phase ist fehlgeschlagen, oder der Host hat Arbeit angehalten, die nicht enden würde (19.11) |
| `journey.completed`, `journey.abandoned` | Die Customer Journey ist beendet |

`run_id` ist die einzige Verbindung zwischen den beiden Ebenen, und sie genügt: Von einem Journey-Ereignis aus erreicht man jeden Schritt, jeden Versuch, jeden Begründungseintrag und jeden Tool-Aufruf des Durchlaufs; vom Journal eines Durchlaufs aus erreicht man über dieselbe ID die Customer Journey.

### 19.5 Die Pflichten des Hosts

Ein Ereignis **betrifft** eine Customer Journey, wenn die Customer Journey seinen Typ in einem Auslöser, einem Ausgang, einem Kontaktpunkt oder einer Stimmungsregel nennt oder wenn ein Workflow der Customer Journey einen Ereignisknoten dieses Namens hat. Ein Ereignis, das eine Customer Journey nicht betrifft, hinterlässt bei ihr keine Spur.

Für jedes Geschäftsereignis, das er annimmt, MUSS ein Host, der Customer Journeys ausführt, in dieser Reihenfolge:

1. Für ein Subjekt, das sich bereits auf einer vom Ereignis betroffenen Customer Journey befindet: die `data` des Ereignisses in die Daten der Instanz zusammenführen und `journey.event_received` verzeichnen, danach jeden eingehenden Kontaktpunkt, den das Ereignis verwirklicht (19.8), und jede Änderung der Stimmung (19.9).
2. Das Ereignis den Durchläufen zustellen, die darauf warten (18.3).
3. Eine Instanz anlegen, wenn ein Auslöser dies verlangt, und das Ereignis darauf wie in Schritt 1 verzeichnen.
4. Ausgänge anwenden, dann Auslöser.
5. Ziele und das `complete_when` der aktuellen Phase auswerten.

Das Ereignis wird verzeichnet, bevor irgendetwas darauf reagiert, damit sich die Aufzeichnung einer Customer Journey in kausaler Reihenfolge liest. Ein Host MUSS eine Ereignis-`id` ignorieren, die er bereits angenommen hat.

Kommt ein für eine Instanz gestarteter Durchlauf zur Ruhe, MUSS der Host in dieser Reihenfolge: `journey.run_ended` verzeichnen; die vom Durchlauf veröffentlichten Ereignisse (18.2) genau so annehmen wie jedes andere; die Geschäftsdaten des Durchlaufs in die Daten der Instanz zusammenführen; erneut auswerten. Was ein Durchlauf ankündigt, steht daher nach dem ankündigenden Durchlauf und vor allem, was daraus folgt, in der Aufzeichnung. So bewegt ein Workflow eine Customer Journey, weckt einen anderen Workflow oder beginnt eine andere Customer Journey.

Endet eine Customer Journey über einen Ausgang, MUSS der Host die für sie noch laufenden Durchläufe abbrechen (5.8): Ein Kunde, der gegangen ist, erhält keine Erinnerung mehr. Ein fehlgeschlagener Durchlauf markiert seine Phase sofort als gestockt (`journey.stalled`, mit der `run_id` des Durchlaufs). Eine Customer Journey schlägt nie fehl: Ein fehlgeschlagener Durchlauf ist ein Grund, dass eine Person hinsieht, nicht das Ende der Geschichte des Kunden.

### 19.6 Auswertungen

Allein aus den Instanzen kann ein Host pro Phase berichten: wie viele eingetreten sind, abgeschlossen haben, sich gerade darin befinden, gestockt sind und von dort aus ausgestiegen sind; die mediane verbrachte Zeit; und pro Ziel, wie viele es erreicht haben. Der Referenz-Host stellt dies als `journey_analytics` bereit.

### 19.7 Mehrere Customer Journeys

Ein Subjekt durchlebt in der Regel mehr als eine Customer Journey: Ein Kunde kauft, meldet einen Schaden, verlängert. Customer Journeys sind nicht verschachtelt und rufen einander nicht auf. Sie sind nur durch zwei Dinge verbunden: den **Subjektschlüssel**, der in jeder denselben Wert hat, und **Geschäftsereignisse**, denn das Ereignis, das eine Geschichte beendet, ist oft das Ereignis, das die nächste beginnt.

Ein Subjekt KANN sich gleichzeitig auf mehreren Customer Journeys befinden. Ein Ereignis wird auf jeder verzeichnet, die es betrifft (19.5).

Allein aus den Instanzen kann ein Host berichten, wie Subjekte zwischen Customer Journeys wechseln: für jedes geordnete Paar von Customer Journeys, wie viele Subjekte von einer Instanz der ersten zu einer Instanz der zweiten gelangt sind, wobei die Instanzen jedes Subjekts in der Reihenfolge ihres Beginns genommen werden. Der Referenz-Host stellt dies als `journey_transitions` bereit.

### 19.8 Kontaktpunkte und was übergeben wird

Eine Journey Map zeigt, wo sich das Subjekt und die Organisation begegnen. In AWA werden diese Begegnungen deklariert und dann verzeichnet, wenn sie stattfinden.

Ein **Artefakt** ist eine Art von Ding, das übergeben wird, benannt so, wie das Geschäft es benennt:

| Eigenschaft | Bedeutung |
|---|---|
| `id`, `name`, `description` | Identität |
| `kind` | Welche Art von Ding es ist. Ein offenes Vokabular. Empfohlene Werte: `contract`, `attestation`, `invoice`, `receipt`, `certificate`, `quote`, `form`, `evidence`, `notice`, `order`, `report`, `survey` |

`kind` ist ein fachlicher Begriff, kein Dateiformat. Ein Versicherungsvertrag ist ein `contract`, ob er als PDF oder als JSON übermittelt wird; ein Polizeibericht ist eine `attestation`: die Tatsachenerklärung eines Dritten.

Ein **Kontaktpunkt** ist ein Kontaktmoment:

| Eigenschaft | Bedeutung |
|---|---|
| `id`, `name` | Identität. Der Name sagt, was die Partei tut oder erhält: „Unterschreibt den Vertrag“ |
| `party` | Wer auf der anderen Seite steht: `subject` (der Standard) oder der Name eines Dritten, etwa `bank` |
| `direction` | `inbound`: Die Partei handelt gegenüber der Organisation. `outbound`: Die Organisation handelt gegenüber der Partei |
| `channel` | Wie der Kontakt hergestellt wird: `web`, `email`, `phone`, `sms`, `app`, `post`, `api`, `in_person` oder ein anderes Wort, das das Deployment verwendet |
| `technology` | Das System, das ihn trägt: „Kundenportal“, „Zahlungen (JSON-RPC)“ |
| `on` | Was ihn auslöst. Genau eines von: `event` (ein Typ von Geschäftsereignis), `activity` (der Name einer Aktivität, die in einem Durchlauf der Customer Journey abgeschlossen wird), `tool` (der Name eines Tools, das ein Durchlauf der Customer Journey aufruft, Abschnitt 17) |
| `exchanges` | Was übergeben wird: eine Liste von `{artefact, reference}`. `reference` ist ein Pfad in den Daten des Anlasses (den `data` des Ereignisses, der Ausgabe der Aktivität, dem Ergebnis des Tools), der das konkrete Dokument identifiziert |
| `moment_of_truth` | `true`, wenn dieser Kontakt entscheidet, wie die Partei die Organisation beurteilt, etwa beim Erhalt eines Angebots oder einer Ablehnung. Standard `false`. Informativ |
| `scene` | Was eine Person bei diesem Kontakt sähe, in den Worten der Organisation. Informativ |

Tritt der Anlass ein, verzeichnet der Host `journey.touchpoint` mit `touchpoint_id`, `name`, `party`, `direction`, `channel`, `technology` und `artefacts`: für jeden Austausch die `id`, den `name` und die `kind` des Artefakts sowie den Wert von `reference`, sofern einer gefunden wurde. Ein durch einen Durchlauf verwirklichter Kontaktpunkt trägt die `run_id` dieses Durchlaufs, und einer, der durch einen Tool-Aufruf verwirklicht wurde, trägt den `link` des Aufrufs (17.5): Von einem Punkt auf der Customer Journey des Kunden aus erreicht man die Technologie, die ihn bedient hat.

Ein `event`-Kontaktpunkt mit der Richtung `inbound` wird durch ein Ereignis von außen verwirklicht; mit der Richtung `outbound` durch ein Ereignis, das ein Durchlauf veröffentlicht.

Die `scene` einer Phase oder eines Kontaktpunkts und der `moment_of_truth` eines Kontaktpunkts sind informativ: Ein Host liest sie nicht, und sie ändern nichts an dem, was er tut oder aufzeichnet. Sie sind für Menschen und für die Werkzeuge da, die eine Customer Journey darstellen. Eine Visualisierung SOLLTE einem Moment der Wahrheit mehr Raum geben als den anderen Kontakten. Ein Werkzeug KANN aus der `scene` ein Bild einer Phase oder eines Kontakts zeichnen; ein von einem Modell erzeugtes Bild ist eine Illustration, keine Aufzeichnung: Wo immer es gezeigt wird, MUSS es als von KI erzeugt gekennzeichnet sein, es DARF NICHT einen realen Kunden darstellen, und ein Nachweisbericht (Abschnitt 32) DARF es NICHT enthalten.

### 19.9 Stimmung

Eine Customer Journey KANN schätzen, wie sich ihr Subjekt fühlt. Die Schätzung ist eine Zahl auf einer Skala, die die Customer Journey wählt (`min`, `max`, `initial`; standardmäßig −2 bis 2, beginnend bei 0).

**Eine Schätzung wird nie als Tatsache dargestellt.** Sie ändert sich nur durch eine Regel, die die Customer Journey deklariert, und jede Änderung verzeichnet ihre `basis`:

| Grundlage | Bedeutung |
|---|---|
| `measured` | Das Subjekt hat es gesagt. Die Regel liest einen Wert aus einem Ereignis (`measure.path`), angegeben auf der Skala `measure.from`, und bildet ihn auf die Skala der Customer Journey ab. Die Schätzung wird darauf gesetzt. Ein Wert, der keine Zahl ist, oder ein Text, der eine Zahl darstellt, ist keine Messung: Die Regel ändert nichts |
| `inferred` | Die Autorinnen und Autoren der Customer Journey haben es angenommen. Die Regel verschiebt die Schätzung um `change` |

Eine Regel gilt `on` (bei) einer Art von Anlass, optional eingeschränkt:

| `on` | Der Anlass | Eingeschränkt durch |
|---|---|---|
| `event` | Ein Geschäftsereignis von außen wird empfangen | `event` |
| `touchpoint` | Ein Kontaktpunkt wird verzeichnet | `touchpoint` |
| `goal_reached`, `stage_completed` | Wie benannt | `goal`, `stage` |
| `stalled`, `run_failed` | Wie benannt | `stage` |
| `waited` | Ein ausgehender Kontaktpunkt erreicht das Subjekt mehr als `longer_than` nach dessen letzter Handlung, ohne dass es seitdem etwas gehört hat | |

Jede passende Regel wird angewandt, in der geschriebenen Reihenfolge. Das Ergebnis wird innerhalb der Skala gehalten. Jede Änderung wird als `journey.sentiment_changed` mit `value`, `previous`, `basis`, `reason` und `on` verzeichnet.

Mit `carry_over` (der Standard) beginnt eine Instanz bei der Schätzung, mit der die jüngste Customer Journey des Subjekts steht, und `journey.started` verzeichnet sie als `sentiment` mit `sentiment_carried_from`: Ein Kunde vergisst einen schlecht abgewickelten Schadenfall nicht, wenn die Verlängerung ansteht.

Eine Ansicht einer Customer Journey MUSS es Lesenden ermöglichen, einen gemessenen Wert von einem abgeleiteten zu unterscheiden.

### 19.10 Ein Host, der neu startet

Eine Customer Journey dauert länger als ein Prozess. Ein Host auf der Stufe `journeys` MUSS angehalten und erneut gestartet werden können, in einem anderen Prozess, ohne etwas zu verlieren oder zu wiederholen. Dazu bewahrt er dauerhaft auf:

- jede Instanz einer Customer Journey mit ihrer Aufzeichnung;
- für jeden Durchlauf den Zustand, von dem aus der Durchlauf fortgesetzt werden kann (10.3), und zu welcher Instanz er gehört;
- die `id` jedes Geschäftsereignisses, das er angenommen hat;
- die von Durchläufen veröffentlichten Ereignisse, die er noch nicht angenommen hat.

Er MUSS dies nach jeder Operation speichern, die er für die Außenwelt ausführt (ein Ereignis annehmen, Zeit verstreichen lassen, eine Aufgabe für eine Person abschließen), und MUSS zuvor die Journale der betroffenen Durchläufe geschrieben haben: Der gespeicherte Zustand verweist nie auf eine Journalposition, die nicht aufgezeichnet ist.

Beim erneuten Start stellt der Host, sobald die Workflows und Customer Journeys registriert sind, wieder her: Die Instanzen sind so, wie sie waren; jeder Durchlauf wird von seinem gespeicherten Zustand aus unter seiner `run_id` fortgesetzt, sein Journal läuft mit `run.resumed` bei der nächsten `seq` weiter; ein Durchlauf, der mitten in einer Aktivität war, führt sie erneut aus (Aktivitäten werden mindestens einmal ausgeführt, 10.3); ein wiederhergestellter Durchlauf meldet sich wie zuvor bei seiner Customer Journey. Ein vor dem Neustart angenommenes Ereignis wird nicht erneut angenommen. Eine vor dem Neustart festgelegte Frist verstreicht zu dem Zeitpunkt, für den sie festgelegt wurde.

Ein Host, der einen Durchlauf nicht wiederherstellen kann, weil dessen Workflow oder die Version davon, auf der der Durchlauf läuft (25.1), nicht mehr registriert ist, MUSS den Start verweigern, statt den Durchlauf fallen zu lassen.

Ein Host DARF NICHT mit demselben gespeicherten Zustand arbeiten wie gleichzeitig ein zweiter: Jeder würde ihn laden, und jeder würde die Arbeit des anderen überschreiben. Ein Host, der seinen Zustand dort aufbewahrt, wo ein anderer Prozess ihn öffnen könnte, MUSS ihn exklusiv halten und den Start verweigern, solange ein anderer ihn hält. Er KANN von einem Halter übernehmen, der nicht mehr existiert. Der Referenz-Host legt in seinem Verzeichnis eine Datei `runtime.lock` an, die den Prozess nennt. Ein Speicher, der den Vertrag von Abschnitt 29 erfüllt und jeden Teil des Zustands nur für die Operation hält, die daran arbeitet, KANN von mehreren Hosts geteilt werden; ein Laufzeitverzeichnis tut das nicht und gehört jeweils einem einzigen Host.

Der Referenz-Host bewahrt dies in einem **Laufzeitverzeichnis** auf: `definitions/` mit den Workflows und Customer Journeys, `runtime.json` mit dem oben beschriebenen Zustand, `journals/` mit einem Journal pro Durchlauf. `awa journey` und die HTTP-Schnittstelle unter `/journeys` arbeiten beide auf einem solchen Verzeichnis, sodass ein Befehl, ein Server und ein geplanter Job es jeweils öffnen, eine Sache erledigen und es für den nächsten zurücklassen können.

### 19.11 Arbeit, die nicht endet

Eine Operation eines Hosts (ein Ereignis annehmen, Zeit verstreichen lassen, eine Aufgabe abschließen, einen Durchlauf starten) kann mehr Arbeit auslösen, als sie nennt. Ein Durchlauf, der endet, bewegt seine Customer Journey, die Customer Journey startet einen weiteren Durchlauf, und dessen Ende bewegt die Customer Journey erneut (19.5). Bilden die Phasen einer Customer Journey eine Schleife und bleiben ihre Bedingungen wahr, ginge das ohne Ende weiter, und der Host nähme nie wieder etwas von außen an. Ein Host, der Customer Journeys ausführt, MUSS begrenzen, was eine Operation tut, und MUSS es an der Customer Journey vermerken, wenn er eine anhält.

**Eine Schleife, in der sich nichts geändert hat.** Der Host wertet eine Customer Journey nach einem Ereignis (19.5, Schritt 5) und nach dem Abschluss eines Durchlaufs aus. Während einer Auswertung ändern sich die Daten der Customer Journey nicht. Führt also eine abgeschlossene Phase, direkt oder über Phasen, die abgeschlossen sind, sobald sie betreten werden, zurück zu einer Phase, in der die Customer Journey während dieser Auswertung schon war, liefe die Customer Journey für immer denselben Weg. Der Host DARF diese Phase NICHT erneut betreten. Er lässt die Customer Journey in der Phase stocken, in der sie sich befindet, und startet keinen der Workflows der Phasen, die während dieser Auswertung betreten wurden. Eine Customer Journey, die absichtlich eine Schleife durchläuft, verlässt sie über einen Workflow, der die Fakten ändert, die sie zurückführen: Da die Daten eines Durchlaufs in die der Customer Journey übernommen werden (19.5), muss der Workflow, der die Arbeit wiederholt, sie auch zurücksetzen.

**Durchläufe pro Operation.** Eine Operation startet höchstens 100 Durchläufe, sofern das Deployment keine andere Grenze festlegt (`limits.runs_per_operation`). Das fängt Schleifen ab, in denen jede Runde die Daten tatsächlich ändert, sowie Ereignisse, die Durchläufe einander ohne Ende veröffentlichen. Ein Durchlauf, den eine Customer Journey jenseits der Grenze starten würde, wird nicht gestartet, und die Customer Journey stockt; der Host lässt eine Customer Journey wegen dieser Grenze einmal pro Operation stocken. Ein Durchlauf außerhalb jeder Customer Journey, der jenseits der Grenze starten würde, wird ebenfalls nicht gestartet, und der Host meldet ihn im Ergebnis der Operation. Die Grenze zählt die Durchläufe, die der Host startet, nicht die Kind-Durchläufe, die die Tiefengrenze begrenzt (24.1).

**Schritte pro Durchlauf.** In einer Operation lässt der Host einen Durchlauf höchstens 1000 Schritte machen, sofern das Deployment keine andere Grenze festlegt (`limits.steps_per_run`). Ein Schritt bewegt jedes aktive Token des Durchlaufs einmal. Ein Durchlauf, der nach diesen Schritten noch läuft, bleibt, wie er ist: Der Host setzt ihn fort, wenn er das nächste Mal Zeit verstreichen lässt (10.3). Gehört der Durchlauf zu einer Customer Journey, stockt die Customer Journey.

**Das Stocken.** In jedem Fall zeichnet der Host `journey.stalled` auf, mit:

| Eigenschaft | Bedeutung |
|---|---|
| `reason_code` | `loop`, `runs_per_operation` oder `steps_per_run` |
| `reason` | Was geschehen ist, in Worten, nach denen eine Person handeln kann |
| `stages` | Die IDs der Phasen, die die Customer Journey im Kreis durchlaufen hat, in Reihenfolge: ab der ersten Phase, zu der sie zurückkam, ohne die, die sie auf dem Weg hinein nur einmal durchlief. Bei `runs_per_operation`, wenn keine Phase wiederkam, jede erreichte Phase, und `reason` sagt es. Bei `steps_per_run` die Phase des Durchlaufs |
| `limit` | Die erreichte Grenze, bei `runs_per_operation` und `steps_per_run` |
| `owner` | Der Verantwortliche der Phase, sofern sie einen hat |

Ein Stocken wegen `steps_per_run` trägt außerdem die `run_id` des Durchlaufs. Eine Customer Journey, die wegen `loop` oder `runs_per_operation` stockt, wird während der Operation, die sie stocken ließ, nicht erneut ausgewertet. Wie bei jedem Stocken schlägt die Customer Journey nicht fehl und behält ihre Daten. Die nächste Operation, die sie betrifft, wertet sie wie gewohnt aus und durchläuft die Schleife nur so weit erneut, wie diese Grenzen es zulassen.

### 19.12 Konformität

Die Stufe `journeys` hat eigene Testfälle, in `spec/conformance/journeys/` (Anhang A).

## 20. Kontrafaktisches Nachspielen

Ein Journal verzeichnet, was ein Durchlauf getan hat. **Kontrafaktisches Nachspielen** fragt, was er getan hätte, wäre etwas anders gewesen: ein anderes Modell, ein anderer Prompt, ein strengerer Vertrag, eine geänderte Regel. Es führt den Workflow erneut aus, wobei die Welt so gehalten wird, wie sie aufgezeichnet wurde, und vergleicht.

### 20.1 Was gehalten wird und was erneut läuft

| Aus dem Basis-Journal übernommen | Läuft erneut |
|---|---|
| Die Eingabe des Durchlaufs | KI-Agenten, unter der Kandidatenkonfiguration |
| Ergebnisse von Aktivitäten, die Anwendungen, Roboter und Personen ausgeführt haben, mit dem, was sie in Kontexte geschrieben haben (22.3) | Entscheidungen durch ein Modell (Abschnitt 16) |
| Ergebnisse von Tool-Aufrufen, zugeordnet nach Tool und Argumenten | Verifikation und Bewerter (Abschnitt 7) |
| Empfangene Geschäftsereignisse und Zeitüberschreitungen, in der Reihenfolge, in der sie das Warten des aufgezeichneten Durchlaufs beendet haben | Verträge, Leitplanken (31.9), Entscheidungstabellen und Routing |
| Das Verstreichen der Zeit: Timer und Backoff warten nicht | |
| Ein Abbruch (5.8): Ein Durchlauf, der während des Wartens abgebrochen wurde, wird mit demselben Grund abgebrochen, sobald die Aufzeichnung nichts mehr enthält, das sein Warten beendet | |

Mit `ai: "recorded"` werden auch die aufgezeichneten Ausgaben von KI-Agenten, mit dem, was sie in Kontexte geschrieben haben, sowie Entscheidungen durch ein Modell wiedergegeben. Nichts ruft ein Modell auf, und der Vergleich isoliert die Wirkung eines geänderten Vertrags, Kriteriums, einer geänderten Tabelle oder Kante.

Der Kandidat KANN ein anderes Workflow-Dokument sein. Knoten werden über ihre `id` zugeordnet.

### 20.2 Nicht aufgezeichnete Situationen

Der Kandidat kann etwas tun, was die Basis nie getan hat: ein Tool mit anderen Argumenten aufrufen oder eine Aktivität erreichen, die die Basis nicht erreicht hat. Dann gibt es keine Aufzeichnung, die wiedergegeben werden kann. Das Nachspielen MUSS diesen Schritt mit dem Fehlercode `REPLAY_UNRECORDED` fehlschlagen lassen und ihn im Bericht aufführen. Es DARF NICHT ein Ergebnis erfinden, und es DARF NICHT den echten Aufruf ausführen: Ein Nachspielen hat keine Nebenwirkungen.

Eine Basis, die mit dem Payload-Modus `hash` oder `none` (9.4) aufgezeichnet wurde, enthält keine Ausgaben und kann nur bis zu ihrer ersten Aktivität nachgespielt werden.

### 20.3 Der Bericht

Der Bericht vergleicht die Durchläufe als Ganzes (Status, Pfad, Versuche, Tokens, Kosten, Dauer) und Knoten für Knoten. Jeder Knoten erhält ein Urteil:

| Urteil | Bedeutung |
|---|---|
| `same` | Gleiche Annahme und gleiches Ergebnis |
| `changed` | In beiden angenommen, mit einem anderen Ergebnis. Ob das besser ist, beurteilt eine Person |
| `improved` | Angenommen, wo die Basis es nicht war, oder in weniger Versuchen angenommen |
| `regressed` | Nicht angenommen, wo die Basis es war, oder in mehr Versuchen angenommen |
| `only_baseline`, `only_candidate` | Nur von einem Durchlauf erreicht: Der Pfad ist auseinandergelaufen |

Er nennt die erste Stelle, an der die Pfade auseinanderlaufen. Ein Durchlauf, der `completed` war und es nicht mehr ist, ist eine Regression; ebenso jeder `regressed`-Knoten. Der Referenzbefehl `awa replay` endet mit dem Status 2, wenn es eine gibt, sodass eine Menge aufgezeichneter Journale als Regressionssuite für einen Modellwechsel dienen kann.

### 20.4 Konformität

Die Stufe `replay` hat eigene Testfälle, in `spec/conformance/replay/` (Anhang A). Das Nachspielen von Tool-Ergebnissen, von Geschäftsereignissen und Zeitüberschreitungen sowie eines Abbruchs wird durch `sdk/typescript/tests/counterfactual.test.ts` festgelegt.

## 21. Kennzahlen

Eine Organisation stellt jeder Customer Journey und jedem Workflow dieselben Fragen: wie viele zu Ende kommen, wo sie stehen bleiben, wie lange sie dauern, wie oft die Arbeit auf Anhieb richtig ist, was sie kostet, wie sich der Kunde gefühlt hat. Dieser Abschnitt legt die Antworten fest, sodass zwei Implementierungen, denen dieselbe Aufzeichnung vorliegt, dieselben Zahlen berichten und ein auf der einen gebautes Dashboard auf der anderen gelesen werden kann.

Kennzahlen werden berechnet, nie geschätzt. Ihre einzige Quelle ist das Aufgezeichnete: Instanzen von Customer Journeys mit ihren Aufzeichnungen (19.6) und Journale von Durchläufen (Abschnitt 9).

### 21.1 Der Bericht

Eine **Kennzahl** ist ein `value` und `n`, die Anzahl der Dinge, über die der Wert berechnet wurde. Gibt es nichts, woraus sie berechnet werden kann, ist `value` gleich `null` und DARF NICHT als null berichtet werden: Eine leere Woche hat keine Abschlussquote. Wer einen Bericht anzeigt, zeigt `n` überall dort, wo eine Quote über wenige Fälle in die Irre führen könnte.

Die Form des Berichts ist durch `spec/json-schema/measure-report.schema.json` festgelegt. Ein Bericht deckt einen **Zeitraum** ab: Mit `from` und `to` behält er die Instanzen von Customer Journeys und die Durchläufe, die zu oder nach `from` und vor `to` begonnen haben, und kann auf eine Customer Journey oder einen Workflow eingeschränkt werden. Er enthält:

| Teil | Inhalt |
|---|---|
| `journeys` | Für jede Customer Journey: ihre Kennzahlen (21.2), ihre Ziele mit der Anzahl, die jedes erreicht hat, ihre Phasen mit deren Kennzahlen (21.3) und `owner`, Kontaktpunkte nach Kanal und nach Technologie, Artefakte nach Art, die Verteilung der Stimmung beendeter Instanzen mit der Anzahl gemessener und abgeleiteter Änderungen sowie die Customer Journeys, zu denen ihre Subjekte danach übergegangen sind (19.7) |
| `workflows` | Für jeden Workflow: seine Kennzahlen (21.4), seine Aktivitäten mit deren Kennzahlen (21.5), seine Entscheidungsknoten mit der Anzahl der Auswertungen nach Methode, seine Tools mit Aufrufen und Fehlschlägen sowie seine Fehlschläge von Aktivitäten nach Fehlercode |
| `totals` | Die Kennzahlen der Customer Journeys über alle behaltenen Customer Journeys und die Kennzahlen der Workflows über alle behaltenen Durchläufe |
| `attention` | Laufende Instanzen, die gestockt sind, die längsten zuerst, jeweils mit ihrer Phase, deren `owner`, seit wann und dem Grund, den `journey.stalled` angegeben hat |
| `series` | Begonnene, abgeschlossene und abgebrochene Customer Journeys, beendete und fehlgeschlagene Durchläufe, Kosten und mittlere Stimmung beendeter Customer Journeys, pro Tag, Woche oder Monat in UTC, wobei Wochen am Montag beginnen |
| `currency` | Die Währung der Kosten, wie aufgezeichnet |

Ein Median ist das 50. Perzentil nach dem Nearest-Rank-Verfahren: von *n* aufsteigend geordneten Werten der Wert an Position ⌈*p*·*n*⌉. Dauern werden in Millisekunden angegeben, Quoten zwischen 0 und 1.

### 21.2 Kennzahlen der Customer Journey

„Begonnen“ ist die Anzahl der behaltenen Instanzen. „Beendete“ Instanzen sind solche, die `completed` oder `abandoned` sind.

| ID | Regel |
|---|---|
| `journey.started`, `journey.active` | Behaltene Instanzen; Instanzen, die weder abgeschlossen noch abgebrochen sind |
| `journey.completion_rate`, `journey.abandonment_rate` | Abgeschlossene bzw. abgebrochene über begonnene |
| `journey.stall_rate`, `journey.stalled_now` | Instanzen mit mindestens einem `journey.stalled` über begonnene; laufende Instanzen, die gestockt sind |
| `journey.goal_attainment` | Instanzen, die jedes Ziel ihrer Customer Journey erreicht haben, über begonnene. Kein Wert für eine Customer Journey ohne Ziele |
| `journey.duration_median_ms`, `journey.duration_p90_ms` | Von `started_at` bis `ended_at` abgeschlossener Instanzen |
| `journey.mood_end`, `journey.mood_change` | Mittlere letzte Stimmung beendeter Instanzen; Mittelwert aus letzter Stimmung minus erster Stimmung (19.9) |
| `journey.mood_measured_share` | `journey.sentiment_changed` mit der Grundlage `measured` über alle davon. Was nicht gemessen ist, wurde per Regel abgeleitet, und wer liest, MUSS das unterscheiden können |
| `journey.touchpoints_per_journey`, `journey.runs_per_journey` | `journey.touchpoint`-Einträge bzw. Durchläufe über begonnene |
| `journey.cost_per_journey` | Kosten der beendeten Durchläufe der Customer Journey über begonnene |

### 21.3 Kennzahlen der Phase

| ID | Regel |
|---|---|
| `stage.entered` | Instanzen, die in die Phase eingetreten sind |
| `stage.conversion` | Instanzen, die die Phase abgeschlossen haben, über die eingetretenen. Eine Phase, die verlassen wurde, weil die Customer Journey in ihr abgebrochen wurde, wurde nicht abgeschlossen |
| `stage.duration_median_ms` | Vom Eintritt bis zum Abschluss |
| `stage.breach_rate` | Instanzen mit einem `journey.stalled` in der Phase über die eingetretenen |
| `stage.active`, `stage.stalled_now`, `stage.abandoned` | Instanzen, deren aktuelle Phase diese ist: laufend, laufend und gestockt, abgebrochen |

### 21.4 Kennzahlen des Workflows

„Beendete“ Durchläufe haben ein `run.completed`, `run.failed` oder `run.cancelled`. Die Durchlaufzeit reicht von `run.started` bis zu diesem Ereignis. Die Bearbeitungszeit ist die Summe der `duration_ms` der `activity.completed` und `activity.failed` des Durchlaufs.

| ID | Regel |
|---|---|
| `workflow.runs`, `workflow.in_progress` | Behaltene Durchläufe; nicht beendete Durchläufe |
| `workflow.success_rate`, `workflow.failure_rate`, `workflow.cancel_rate` | Abgeschlossene, fehlgeschlagene, abgebrochene über beendete |
| `workflow.first_pass_yield` | Durchläufe, die ohne `activity.failed`, `activity.retry_scheduled`, `activity.dead_lettered` oder `activity.compensated` abgeschlossen wurden, über beendete |
| `workflow.lead_time_median_ms`, `workflow.lead_time_p90_ms`, `workflow.process_time_median_ms` | Über beendete Durchläufe |
| `workflow.flow_efficiency` | Summierte Bearbeitungszeit über summierte Durchlaufzeit beendeter Durchläufe, höchstens 1 |
| `workflow.event_wait_median_ms`, `workflow.event_timeout_rate` | Zeit von `event.waiting` bis zum `event.received` am selben Knoten; `event.timed_out` über Wartevorgänge, die auf die eine oder andere Weise endeten |
| `workflow.human_wait_median_ms` | `waited_ms` von `token.resumed` |
| `workflow.automation_rate` | `activity.completed`, deren Akteur nicht `human` ist, über alle `activity.completed` |
| `workflow.retries`, `workflow.dead_letters`, `workflow.compensations`, `workflow.tool_calls`, `workflow.decisions` | Anzahl von `activity.retry_scheduled`, `activity.dead_lettered`, `activity.compensated`, `tool.invoked`, `decision.evaluated` |
| `workflow.sla_warnings`, `workflow.sla_breaches` | Anzahl von `sla.warning` und `sla.breached` (Abschnitt 23) |
| `workflow.tool_failure_rate` | `tool.failed` über `tool.completed` plus `tool.failed` |
| `workflow.contract_pass_rate`, `workflow.verification_pass_rate` | `contract.checked`, die bestanden haben; `verification.completed` mit dem Urteil `pass`; jeweils über alle ihrer Art |
| `workflow.decision_default_rate`, `workflow.model_decision_share` | Entscheidungen, die die Standardkante genommen haben; Entscheidungen, deren Methode `model` ist; über alle Entscheidungen |
| `workflow.input_tokens`, `workflow.output_tokens`, `workflow.cost`, `workflow.cost_per_run` | Wie von den beendeten Durchläufen aufgezeichnet |

Einträge von Leitplanken (`guardrail.triggered`, Abschnitt 31) werden von keiner Kennzahl dieser Version gezählt; Lesende zählen sie aus dem Journal.

### 21.5 Kennzahlen der Aktivität

| ID | Regel |
|---|---|
| `activity.attempts` | `activity.started` |
| `activity.failure_rate` | `activity.failed` über beendete Versuche |
| `activity.duration_median_ms`, `activity.tokens` | `duration_ms` sowie Eingabe- plus Ausgabe-Tokens abgeschlossener Versuche |

### 21.6 Bereitstellung

Eine Implementierung auf dieser Stufe bietet den Bericht als Daten an. Sie SOLLTE ihn außerdem im OpenMetrics-Textformat anbieten, damit ein Metriksystem ihn abrufen kann: Jede Kennzahl mit einem Wert wird zu einem Gauge namens `awa_`, gefolgt von ihrer ID, in der Punkte durch Unterstriche ersetzt sind, mit dem Label `journey`, `stage`, `workflow` oder `activity` nach Name. Die Referenzimplementierung liefert den Bericht mit `compute_measures`, `awa measures` und `GET /api/v1/measures` und OpenMetrics mit `GET /api/v1/measures?format=openmetrics`.

Kennzahlen sagen, was geschehen ist. Sie sagen nicht, warum, und eine Quote über eine Handvoll Customer Journeys ist eine Anekdote: Wer einen Bericht liest, SOLLTE von jeder Zahl zu den Customer Journeys und den Journaleinträgen geführt werden, die dahinterstehen.

### 21.7 Konformität

Die Stufe `measures` hat eigene Testfälle, in `spec/conformance/measures/` (Anhang A): eine Aufzeichnung, die Optionen eines Berichts und die Werte, die daraus folgen.

## 22. Kontexte

Ein **Kontext** ist etwas, das die Aktivitäten eines Durchlaufs neben den Daten teilen, die entlang der Kanten fließen: eine Bestellung, ein Blackboard mit Befunden, ein Protokoll. Ein Workflow deklariert seine Kontexte; eine Aktivität erreicht einen Kontext nur über eine **Bindung**. Dieser Abschnitt legt fest, was eine Bindung eine Aktivität sehen und tun lässt, sodass „dieser Agent kann die Betrugssignale nicht lesen“ eine Eigenschaft des Dokuments ist, die eine Engine durchsetzt, und keine Konvention.

### 22.1 Deklaration

Ein Kontext hat eine `id`, einen im Workflow eindeutigen `name`, ein `sync_pattern` und optional ein `schema` (ein JSON Schema), einen `initial_value` und einen `lifecycle` mit einer `ttl`. Ein Kontext ohne `initial_value` hat keinen Wert, bis etwas in ihn geschrieben wird. Ein Kontext, dessen `lifecycle` `transient` ist und der eine `ttl` hat, hat keinen Wert mehr, sobald seit dem letzten Schreiben so viel Zeit verstrichen ist.

Jede `context_id` einer Bindung MUSS einen Kontext nennen, den der Workflow deklariert; ein Dokument, bei dem das nicht der Fall ist, ist ungültig.

### 22.2 Lesen

Die `context_bindings` einer Aktivität nennen jeweils einen Kontext und einen `access_mode`. Die Modi `read`, `read_write` und `subscribe` erlauben der Aktivität das Lesen.

Bevor ein Akteur aufgerufen wird, MUSS die Engine ihm den Wert jedes Kontexts geben, an den er zum Lesen gebunden ist, nach Kontextnamen und getrennt von den Daten des Durchlaufs, und DARF NICHT einen anderen Kontext an ihn übergeben. Eine Aktivität ohne Bindung erhält keinen Kontext. Ein Kontext ist nicht Teil der Daten des Durchlaufs: Bedingungen (Abschnitt 6) sehen ihn nicht, und er wandert nicht entlang der Kanten.

Eine Bindung ist erforderlich, sofern sie nicht `required: false` angibt. Hat ein Kontext, den die Aktivität lesen muss, keinen Wert, schlägt die Aktivität mit `CONTEXT_MISSING` fehl, bevor ihr Akteur aufgerufen wird; dieser Fehler wird nicht wiederholt. Ein Kontext, der nicht erforderlich ist und keinen Wert hat, wird weggelassen.

`transforms.on_read` einer Bindung, ein Pfad (6.2), wählt den Teil des Werts aus, den die Aktivität erhält.

Jedes Mal, wenn eine Aktivität Kontexte erhält, schreibt die Engine `context.read` ins Journal und führt für jeden zum Lesen gebundenen Kontext dessen `context_id`, `context_name`, den `access_mode`, ob er `present` war, und einen Hash des übergebenen Werts auf.

### 22.3 Schreiben

Die Modi `write`, `read_write` und `publish` erlauben der Aktivität das Schreiben. Ein Akteur gibt das, was er schreibt, mit seinem Ergebnis zurück, nach Kontextnamen. Die Engine wendet es an, sobald das Ergebnis der Aktivität angenommen ist (Abschnitt 11), gemäß dem `sync_pattern` des Kontexts:

| `sync_pattern` | Ein Schreibvorgang |
|---|---|
| `shared_state` | Ersetzt den Wert |
| `blackboard` | Muss ein Objekt sein; seine Eigenschaften werden dem Wert hinzugefügt und ersetzen gleichnamige. Ein späterer Schreiber löscht einen früheren nicht |
| `message_passing`, `event_sourcing` | Wird angefügt: Der Wert des Kontexts ist die Liste des Geschriebenen, in Reihenfolge |

`transforms.on_write` einer Bindung, ein Pfad, legt das Geschriebene stattdessen an diesem Pfad innerhalb des Werts ab.

Ein Schreibvorgang wird abgelehnt, und die Aktivität schlägt fehl, ohne wiederholt zu werden, wenn:

- der Workflow keinen Kontext dieses Namens deklariert oder die Aktivität keine Bindung daran hat, die das Schreiben erlaubt: `CONTEXT_ACCESS_DENIED`;
- der Kontext ein `schema` hat und das Ergebnis ihm nicht entspricht: `CONTEXT_INVALID`. Bei den anfügenden Mustern beschreibt das Schema einen Eintrag; bei den anderen den Wert nach dem Schreiben.

Die Schreibvorgänge einer Aktivität werden gemeinsam angewandt oder gar nicht. Die Engine schreibt für jeden angewandten Schreibvorgang `context.written` ins Journal, mit dem Kontext, seinem `sync_pattern`, dem `access_mode`, einem Hash des Werts danach und, als Payload (9.4), dem, was die Aktivität geschrieben hat (`written`), sowie `context.denied` für einen abgelehnten Schreibvorgang, mit dem Grund.

Die Werte der Kontexte sind Teil des Zustands, aus dem ein Durchlauf wiederhergestellt wird (10.3).

### 22.4 Konformität

Die Stufe `contexts` hat Ausführungstestfälle (Anhang A), in denen Akteure per Skript Kontexte schreiben und die angeben, was jeder Akteur erhalten haben muss und was jeder Kontext am Ende enthält. Die Lebensdauer eines transienten Kontexts, `transforms` und Schreibvorgänge einer Person, die eine Aufgabe abschließt, werden durch `sdk/typescript/tests/contexts_service_levels.test.ts` festgelegt.

Was diese Stufe nicht leistet: `visibility` über den Workflow hinaus und `access_rights` auf externe Ressourcen bleiben beschreibend. Eine Engine auf dieser Stufe kontrolliert, was sie einem Akteur übergibt; sie kann nicht kontrollieren, was ein Akteur auf anderem Weg erreicht.

## 23. Service-Level

Eine Aktivität oder ein Workflow kann ein **Service-Level** (`sla`) tragen: wie lange die Arbeit dauern sollte und wie lange sie höchstens dauern darf. Die `max_duration` eines Ergebnisvertrags (11.4) begrenzt einen Versuch und unterbricht ihn. Ein Service-Level betrifft das Versprechen gegenüber dem, der wartet: Es zählt alles, Wartezeiten und Wiederholungen eingeschlossen, und beobachtet überwiegend.

### 23.1 Bedingungen

| Eigenschaft | Bedeutung |
|---|---|
| `target_time` | Eine Dauer (13.5). Danach ist die Arbeit gegenüber ihrem Ziel verspätet |
| `max_time` | Eine Dauer. Danach ist das Service-Level verletzt |
| `escalation_policy.warning_threshold` | Eine Dauer, die `target_time` als Warnzeitpunkt ersetzt |
| `escalation_policy.warning_action` | Wird von der Warnung getragen. Ihre Bedeutung bestimmt der Host |
| `escalation_policy.breach_action` | `record`, der Standard, oder `fail` (23.3). Jeder andere Wert wird vom Eintrag getragen und als `record` behandelt |
| `escalation_policy.notify_roles` | Zu benachrichtigende Rollen, von den Einträgen getragen. Die Benachrichtigung ist Aufgabe des Hosts |
| `name` | Wird von den Einträgen getragen |

### 23.2 Was gemessen wird, und wann

Für eine Aktivität zählt die Zeit ab dem Moment, in dem ein Token sie erreicht, bis ihr Ergebnis angenommen ist: jeder Versuch, die Verzögerungen zwischen Versuchen und jedes Warten auf eine Person. Für einen Workflow zählt die Zeit ab `run.started`.

Die Engine vergleicht die benötigte Zeit mit dem Service-Level:

- wenn das Ergebnis einer Aktivität angenommen wird, bevor ein weiterer Versuch eingeplant wird, und erneut, sobald die Verzögerung vor diesem Versuch verstrichen ist;
- wenn der Durchlauf endet, bevor `run.completed` oder `run.failed` verzeichnet wird;
- wenn der Host sie auffordert, die wartende Arbeit zu prüfen. Ein Host wartender Durchläufe MUSS dies nach einem Zeitplan anfordern, so wie er Wartevorgänge auf Ereignisse ablaufen lässt (18.3).

Nach dem Warnzeitpunkt und vor `max_time` schreibt die Engine einmal `sla.warning` ins Journal, mit `scope` (`activity` oder `workflow`), `elapsed_ms`, dem `threshold` und, sofern angegeben, dem `name`, der Warn-`action` und `notify_roles`. Nach `max_time` schreibt sie einmal `sla.breached` ins Journal, mit `scope`, `elapsed_ms`, `max_time`, der `action` und, sofern angegeben, `name` und `notify_roles`. Jedes davon wird einmal pro Besuch eines Tokens bei einer Aktivität verzeichnet und einmal pro Durchlauf.

### 23.3 Verletzung

Arbeit, die verspätet fertig wurde, hat Bestand. Die Engine DARF NICHT ein angenommenes Ergebnis rückgängig machen oder ablehnen, weil es nach `max_time` kam, unabhängig von der Aktion bei Verletzung: Die Verletzung wird verzeichnet, und der Durchlauf geht weiter.

Mit `breach_action: fail` wird auf Arbeit, die *nicht* fertig ist, nicht mehr gewartet:

- eine Aktivität nach ihrer `max_time` wird nicht erneut versucht: Sie schlägt mit `SLA_BREACH` fehl;
- ein Token, das an einer Aktivität nach deren `max_time` wartet, schlägt mit `SLA_BREACH` fehl, wenn der Host prüft;
- ein Durchlauf nach der `max_time` seines Workflows, der noch läuft oder wartet, schlägt fehl, wenn der Host prüft: Eines seiner nicht fertigen Tokens schlägt mit `SLA_BREACH` fehl, und der Durchlauf endet wie jeder Durchlauf mit einem fehlgeschlagenen Token (5.7).

`SLA_BREACH` wird nie wiederholt.

### 23.4 Was ein Service-Level nicht ist

Die `metrics` eines Service-Levels nennen Zielwerte für Kennzahlen (Abschnitt 21). Sie sind hier informativ: Eine Engine wertet sie nicht aus. Warnungen und Verletzungen werden von den Kennzahlen `workflow.sla_warnings` und `workflow.sla_breaches` gezählt.

### 23.5 Konformität

Die Stufe `service_levels` hat Ausführungstestfälle (Anhang A), die mit einer Uhr laufen: Akteure benötigen per Skript festgelegte Zeit, und der Testfall stellt die Uhr vor und fordert die Engine auf, das Wartende zu prüfen. Die Aufgabe einer Person, die ihr Service-Level überdauert, wird durch `sdk/typescript/tests/contexts_service_levels.test.ts` festgelegt.

## 24. Sub-Workflows

Ein Workflow kann einen seiner Schritte erledigen, indem er einen anderen Workflow ausführt. Der Schritt ist eine Aktivität wie jede andere: Sie erhält Daten, liefert ein Ergebnis, das Ergebnis wird an Vertrag und Verifikation der Aktivität gemessen, und sie kann fehlschlagen, wiederholt werden, warten und abgebrochen werden. Ausgeführt wird sie von einem **Kind-Durchlauf** des aufgerufenen Workflows, mit eigener Durchlauf-ID und eigenem Journal, der in beiden Journalen mit dem **Eltern-Durchlauf** verknüpft ist.

### 24.1 Einen Workflow aufrufen

Eine Aktivität mit `is_expandable: true` und einer `expansion_workflow_id` ist eine **Aufrufaktivität**. Sie wird von einem Kind-Durchlauf des Workflows ausgeführt, den `expansion_workflow_id` nennt, unabhängig von ihrem `actor_type`: Ein Akteur, den das Deployment für einen Akteurtyp registriert, ersetzt ihn nicht, und ihre `a2a`, `tools` und `programs` werden nicht verwendet. Eine Aktivität mit `is_expandable: true` und ohne `expansion_workflow_id` nennt keinen Workflow; sie wird wie bisher von ihrem Akteur ausgeführt.

Eine Aktivität KANN `subworkflow` tragen:

| Feld | Bedeutung |
|---|---|
| `input` | Ein Objekt. Jede Eigenschaft ist eine Eigenschaft der Eingabe des Kind-Durchlaufs, und ihr Wert ein Pfad (6.1) in den Daten des Eltern-Tokens. Ein Pfad, der zu nichts aufgelöst wird, ergibt keine Eigenschaft. Fehlt es: siehe 24.2 |
| `output` | Ein Objekt. Jede Eigenschaft ist eine Eigenschaft des Ergebnisses der Aktivität, und ihr Wert ein Pfad in der Ausgabe des Kind-Durchlaufs (24.3). Ein Pfad, der zu nichts aufgelöst wird, ergibt keine Eigenschaft. Fehlt es, ist das Ergebnis die Ausgabe des Kind-Durchlaufs |

**Woher der aufgerufene Workflow kommt.** Einer Engine werden die Workflows übergeben, die sie aufrufen darf: Die Referenz-Engines nehmen sie in der Option `subworkflows.workflows` entgegen, und ein Host (Abschnitt 19) gibt jedem Durchlauf die bei ihm registrierten Workflows. Ein Kind-Durchlauf wird nur aus einem so übergebenen Workflow gestartet; eine Engine DARF NICHT einen von anderswo abrufen. Ist der genannte Workflow nicht darunter, schlägt der Versuch mit dem Fehlercode `SUBWORKFLOW_NOT_FOUND` fehl, und es wird kein Kind-Durchlauf gestartet.

**Tiefe.** Ein Durchlauf, den ein Host oder ein Aufrufer startet, hat die Tiefe 0; ein Kind-Durchlauf hat die Tiefe seines Elternteils plus eins. Eine Engine hat eine **Tiefengrenze**, 8, sofern das Deployment keine andere festlegt (`subworkflows.max_depth`). Ein Versuch, der einen Kind-Durchlauf jenseits der Grenze starten würde, schlägt mit `SUBWORKFLOW_DEPTH_EXCEEDED` fehl, und es wird kein Kind-Durchlauf gestartet. Ein Workflow KANN sich selbst aufrufen; die Grenze beschränkt, wie tief das geht.

`SUBWORKFLOW_NOT_FOUND` und `SUBWORKFLOW_DEPTH_EXCEEDED` werden nie wiederholt.

### 24.2 Den Kind-Durchlauf starten

Jeder Versuch einer Aufrufaktivität (11.3) startet einen neuen Kind-Durchlauf, außer einem Versuch, der das Ergebnis eines Kind-Durchlaufs übernimmt, der gewartet hat (24.4).

- **Eingabe.** Mit `subworkflow.input` ist die Eingabe des Kindes das Objekt, das es abbildet. Ohne es erhält das Kind die Daten, die die Aktivität erhalten würde: die Daten des Eltern-Tokens ohne die Eigenschaften, deren Namen mit `_` beginnen, und ohne die Einträge `activities` und `decisions` der Engine (5.2, 5.5.3).
- **Version.** Der Kind-Durchlauf startet auf der Version des aufgerufenen Workflows, auf der ein neuer Durchlauf davon bei diesem Host starten würde (25.1: die neueste registrierte oder die, auf die der Host festlegt), und ist wie jeder Durchlauf an sie gebunden: Er wird auf dieser Version wiederhergestellt, fortgesetzt und übernommen, unabhängig davon, welche Version nach seinem Start registriert wird.
- **Identität.** Der Kind-Durchlauf hat eine neue Durchlauf-ID. Sein `run.started` trägt, neben dem, was 9.3 aufführt, `depth` und `parent`: die `run_id` des Elternteils, `workflow_id`, die `node_id` der Aufrufaktivität, die `token_id`, den `attempt`, die `seq` des `activity.started` des Versuchs im Journal des Elternteils sowie `root_run_id`, den Durchlauf der Tiefe 0 darüber.
- **Eintrag im Elternteil.** Zwischen dem `activity.started` des Versuchs und dem Ereignis, das ihn beendet, verzeichnet der Elternteil `subworkflow.started` (24.7).
- **Kontexte.** Die Kontexte des Elternteils (Abschnitt 22) werden nicht mit dem Kind geteilt, und die Kontexte, die die Aufrufaktivität erhält, werden nicht weitergegeben: Das Kind hat die Kontexte, die sein eigener Workflow deklariert.
- **Deployment.** Das Kind läuft unter dem Deployment des Elternteils: dieselben Akteure, Modellanbieter, Tools und deren Berechtigungen, derselbe Payload-Modus (9.4), Journalspeicher, dieselbe Senke für Geschäftsereignisse, Wissensbasis, Uhr und Simulationseinstellung sowie dieselben aufrufbaren Workflows. Jeder Durchlauf führt sein eigenes Journal, nummeriert ab 1.
- **Autorisierung.** Unter einer Richtlinie (Abschnitt 30) ist das Starten eines Kind-Durchlaufs Teil der Ausführung der Aufrufaktivität: Über die Aufrufaktivität wird als `perform_activity` entschieden, und über den Kind-Durchlauf wird nicht als `start_run` entschieden. Über jede Aktivität des Kindes wird dann wie in jedem Durchlauf entschieden, und das `run.started` des Kindes nennt den Principal, der den Durchlauf der Tiefe 0 gestartet hat (30.4). AEP 0003 hält diese Entscheidung fest.

*Abbildung 24-1 (informativ). Was die Richtlinie entscheidet, wenn ein Durchlauf einen Workflow aufruft.*

```mermaid
sequenceDiagram
    autonumber
    actor Ana as Ana (starts the claim)
    participant P as Parent run "Claim"
    participant Pol as Policy (30)
    participant C as Child run "Approval"
    Ana->>P: start the run
    P->>Pol: start_run, principal ana
    Pol-->>P: allow
    P->>Pol: perform_activity "Approve" (the call activity)
    Pol-->>P: allow
    P->>C: start the child run (no start_run decision)
    Note over C: run.started names principal ana, the starter of the root
    C->>Pol: perform_activity, complete_task, approve for each of its activities
    Pol-->>C: allow or deny, with separation of duties over parent and child
    C-->>P: the child's outcome
```

### 24.3 Abschluss und Fehlschlag

Ein Kind-Durchlauf wird ausgeführt, bis er ein Ergebnis erreicht (5.7) oder wartet (24.4).

**Ausgabe.** Die Ausgabe eines abgeschlossenen Kind-Durchlaufs sind die Daten seiner `completed`-Tokens, zusammengeführt in der Reihenfolge, in der die Tokens erzeugt wurden, ohne die Eigenschaften, deren Namen mit `_` beginnen, und ohne `activities` und `decisions`: die Ausgabe, die 28.8 definiert. Mit `subworkflow.output` wird sie abgebildet, wie 24.1 sagt.

**Abgeschlossen.** Der Elternteil verzeichnet `subworkflow.completed`. Das Ergebnis des Versuchs ist `{"output": <the outcome>}`, und von da an ist es das Ergebnis wie das jedes Akteurs: Der Ergebnisvertrag wird geprüft, dann die Verifikation (11.3); ein angenommenes Ergebnis wird in die Daten des Tokens zusammengeführt (5.2) und unter `activities.<id>.output` verzeichnet. Eine Aufrufaktivität wird nach einem abgelehnten Ergebnis nie mit Feedback erneut ausgeführt (7.4, 11.3), unabhängig von ihrem `actor_type`: Ein Workflow nimmt kein Feedback an. Mit `on_violation: "escalate_human"` wird ein abgelehntes Ergebnis einer Person übergeben, wie 11.5 sagt.

**Fehlgeschlagen.** Schlägt der Kind-Durchlauf fehl, verzeichnet der Elternteil `subworkflow.failed`, und der Versuch schlägt mit dem Fehlercode `SUBWORKFLOW_FAILED` fehl, dessen Meldung den aufgerufenen Workflow nennt und die Meldung des ersten Fehlschlags des Kindes wiedergibt.

Die **Ursache** des Fehlschlags ist der Code des ersten Fehlschlags des Kindes. Ist dieser Fehlschlag selbst ein `SUBWORKFLOW_FAILED`, ist die Ursache diejenige, die er trägt, sodass die Ursache immer der Code des ersten Fehlschlags auf der tiefsten Ebene ist. Die Engine verzeichnet die Ursache als `error.cause` in `subworkflow.failed` (wenn sie sich von `error.code` unterscheidet), im `activity.failed` der Aufrufaktivität und in `token.failed`, wenn das Token fehlschlägt.

- Ist die Ursache ein permanenter Code (10.1) oder ein Code, den die `non_retryable_errors` der Aufrufaktivität aufführen, würde bei jedem Versuch derselbe Fehlschlag folgen: Der Versuch ist nicht wiederholbar (`retryable: false`), die Aktivität schlägt sofort fehl, und es wird kein weiterer Kind-Durchlauf gestartet.
- Andernfalls wird `SUBWORKFLOW_FAILED` gemäß der Wiederholungsrichtlinie der Aktivität (10.1) wiederholt, wie jeder nicht ausgeschlossene Fehler. Jede Wiederholung ist ein neuer Versuch, der einen **neuen Kind-Durchlauf** mit einer neuen Durchlauf-ID startet.

Der fehlgeschlagene Kind-Durchlauf bleibt aufgezeichnet. Die Kompensation eines Kindes (13.6) ist seine eigene: Es kompensiert, was es abgeschlossen hat, bevor es `run.failed` verzeichnet, und der Elternteil kompensiert die Aufrufaktivität, sofern die Aktivität einen Handler nennt, wie jede andere. AEP 0004 hält diese Regel und die Strategie für ihre Weiterentwicklung fest.

*Abbildung 24-2 (informativ). Ob ein fehlgeschlagener Kind-Durchlauf erneut gestartet wird.*

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>activity.retry_scheduled<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

Die Summen eines Elternteils (`run.completed`, `run.failed`: Tokens, Kosten, Schritte) zählen nur seine eigene Arbeit. Die eines Kindes stehen in dessen eigenem Journal.

### 24.4 Warten

Ein Kind-Durchlauf, der wartet (5.6, 18.3, 28.6), lässt das Token des Elternteils warten.

- Der Versuch endet ohne Ergebnis, mit `token.waiting` anstelle von `activity.completed` oder `activity.failed`, wie 28.6 sagt, mit `reason: "subworkflow"`, der `run_id` und `workflow_id` des Kindes und `waiting_for`: `human`, wenn das Kind auf eine Person wartet, sonst `event`.
- Der Status des Elternteils folgt 5.7, wobei ein Token, das auf ein Kind wartet, als wartend auf das gilt, worauf das Kind wartet: Der Elternteil ist `waiting_human`, wenn irgendein Kind, auf das er wartet, auf eine Person wartet.
- Der Elternteil ist der Durchlauf, den ein Host kennt. Jede Operation, die ein Host am Elternteil ausführt, erreicht die Kind-Durchläufe, auf die er wartet: Ein dem Elternteil zugestelltes Geschäftsereignis wird ihnen zugestellt (18.3), wobei jeder Durchlauf eine bereits angenommene Ereignis-ID ignoriert; die Aufgabe einer Person in einem Kind-Durchlauf wird über den Elternteil abgeschlossen, benannt durch die Durchlauf-ID des Kindes und die ID des Tokens, und einem Agenten eines Kind-Durchlaufs, der um Eingabe bittet (28.6), wird über den Elternteil geantwortet; die nächste Frist des Elternteils ist die früheste aus seiner eigenen und ihren; das Verstreichenlassen von Zeit und die Prüfung von Service-Levels (23.2) wirken ebenfalls auf sie. Eine Zustellung liefert die Anzahl der Tokens, die sie im Elternteil und in seinen Kindern freigegeben hat.
- Erreicht ein fortgesetzter Kind-Durchlauf ein Ergebnis, verzeichnet der Elternteil `token.resumed` mit `reason: "subworkflow"`, der `run_id` des Kindes und dessen `status` und führt die Aktivität ab einem neuen `activity.started` erneut aus. Dieser Versuch startet keinen Kind-Durchlauf: Er übernimmt das Ergebnis des Kindes, das gewartet hat, wie 24.3 sagt. Wartet das Kind erneut, wartet das Token des Elternteils weiter.

### 24.5 Abbruch

Das Abbrechen eines Eltern-Durchlaufs (5.8) bricht zuerst jeden Kind-Durchlauf ab, auf den er wartet; dieser verzeichnet `run.cancelled` mit dem Grund `parent_cancelled` und kompensiert, wie 5.8 sagt; der Elternteil verzeichnet `subworkflow.cancelled`. Wird ein Token, das auf einen Kind-Durchlauf wartet, aus einem anderen Grund zurückgezogen oder schlägt es fehl (13.3, 23.3), wird der Kind-Durchlauf auf dieselbe Weise mit dem Grund `parent_failed` abgebrochen. Ein Kind-Durchlauf wird nicht für sich allein abgebrochen: Ein Host bricht den Durchlauf der Tiefe 0 ab, und eine Customer Journey, die endet, bricht ihre Durchläufe (19.5) und damit deren Kinder ab.

### 24.6 Simulation

Wird ein Durchlauf simuliert (die Referenzoption `simulate`), werden auch seine Kind-Durchläufe simuliert: Ein Kind-Durchlauf wird in der Simulation ausgeführt, sein `run.started` gibt das an, und die per Skript festgelegten Ergebnisse, die ein Deployment für Aktivitäten nach Namen angibt (`simulated_outputs`), gelten auch für die Aktivitäten der Kind-Durchläufe. Ein Skript, das für den Namen der Aufrufaktivität selbst angegeben ist, wird nicht verwendet: Die Aktivität wird von ihrem Kind-Durchlauf ausgeführt.

### 24.7 Aufzeichnung

| Ereignis, im Journal des Elternteils | `data` |
|---|---|
| `subworkflow.started` | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `depth` des Kindes und `input` gemäß dem Payload-Modus |
| `subworkflow.completed` | `run_id`, `workflow_id`, `duration_ms` des Kind-Durchlaufs und `output`, das Ergebnis nach der Abbildung, gemäß dem Payload-Modus |
| `subworkflow.failed` | `run_id`, `workflow_id` und `error`: die `message` und der `code` des ersten fehlgeschlagenen Tokens des Kindes |
| `subworkflow.cancelled` | `run_id`, `workflow_id`, `reason` |

Jedes trägt `token_id`, `node_id` und `attempt` der Aufrufaktivität. Das eigene Journal eines Kind-Durchlaufs ist ein Journal wie jedes andere (Abschnitt 9); sein `run.started` trägt `parent` und `depth` (24.2).

Das **Ergebnis eines Durchlaufs** führt seine Kind-Durchläufe und deren Kind-Durchläufe auf, in der Reihenfolge ihres Starts, jeweils mit `run_id`, `parent_run_id`, `workflow_id`, `workflow_name`, `node_id`, `token_id`, `attempt`, `depth`, `status`, `started_at` und, sobald ein Ergebnis vorliegt, `ended_at`. Die Referenz-Engines liefern es als `getSubworkflowRuns()` und `subworkflow_runs()` und im Python-`result()` als `subworkflow_runs`.

Was die Aufzeichnung liest, sieht Folgendes:

| Leser | Was er sieht |
|---|---|
| Erklären eines Durchlaufs (14) | Das Rezept des Elternteils zeigt jeden Versuch einer Aufrufaktivität mit dem Kind-Durchlauf, den er gestartet hat, nach Durchlauf-ID, und wie er endete. Ein Kind-Durchlauf wird durch sein eigenes Rezept erklärt, aus seinem eigenen Journal und dem Workflow, den er ausgeführt hat |
| Kontrafaktisches Nachspielen (20) | Das Ergebnis einer Aufrufaktivität wird aus dem Basis-Journal übernommen, wie das einer Anwendung (20.1). Es wird kein Kind-Durchlauf gestartet: Ein Nachspielen hat keine Nebenwirkungen |
| Kennzahlen (21) | Ein Kind-Durchlauf ist ein Durchlauf des aufgerufenen Workflows und zählt in den Kennzahlen dieses Workflows; die Aufrufaktivität zählt wie jede Aktivität in denen des Elternteils. Das Warten des Elternteils auf ein Kind ist kein Warten auf eine Person: `token.resumed` mit dem Grund `subworkflow` trägt kein `waited_ms` |
| Customer Journeys (19) | Ein Kind-Durchlauf eines Durchlaufs, der für eine Instanz einer Customer Journey gestartet wurde, gehört zu dieser Instanz: Die `runs` der Instanz führen ihn mit `parent_run_id` auf, und der Host verzeichnet `journey.run_started` und `journey.run_ended` für ihn, mit `parent_run_id`, so wie er sie für den Elternteil verzeichnet, vor dem eigenen `journey.run_ended` des Elternteils. Seine Aktivitäten und Tool-Aufrufe verwirklichen Kontaktpunkte (19.8); die von ihm veröffentlichten Geschäftsereignisse werden angenommen, wenn der Elternteil zur Ruhe kommt (19.5); ein Workflow, den die Workflows der Customer Journey aufrufen, ist einer der Workflows der Customer Journey, wenn entschieden wird, welche Ereignisse sie betreffen. Der Fehlschlag eines Kindes lässt die Customer Journey nicht stocken; der des Elternteils schon |
| Telemetrie (26) | Ein Kind-Durchlauf ist ein eigener Trace, dessen Durchlauf-Span auf den Versuchs-Span des Elternteils verweist (26.2) |
| Nachweise (32) | Ein Kind-Durchlauf ist ein Durchlauf, zitiert über seine eigene Durchlauf-ID; ein Bericht, der den aufgerufenen Workflow abdeckt, deckt dessen Kind-Durchläufe ab |

### 24.8 Dauerhaftigkeit

Der Zustand eines Elternteils (10.3) enthält den Zustand jedes Kind-Durchlaufs, auf den er wartet, sodass Elternteil und Kinder gemeinsam gespeichert, wiederhergestellt und übernommen werden. Ein Kind-Durchlauf wird nie für sich allein wiederhergestellt, gespeichert oder übernommen.

`metadata.subworkflows` des Checkpoints enthält, sofern der Durchlauf solche hat: `depth`; `parent`, wie in 24.2, für ein Kind; `runs`, die Liste aus 24.7 für die eigenen Kinder des Durchlaufs und deren Nachkommen; `live`, für jeden Kind-Durchlauf, auf den der Durchlauf wartet oder dessen Ergebnis er noch nicht übernommen hat, `{run_id, workflow_id, state}` mit dem eigenen Zustand dieses Kindes; und `performed`, für jede mit einem Principal (30.6) abgeschlossene Aktivität in einem beendeten Kind-Durchlauf, in beliebiger Tiefe, `{run_id, activity_id, activity_name, principal_ids}`. Eine Implementierung, die einen Speicher mit anderen teilt (29.5), MUSS diese Form schreiben.

- **Laufzeitverzeichnis (19.10).** `runtime.json` enthält nur Durchläufe der Tiefe 0, jeweils mit ihren Kindern darin. Das Journal jedes Kind-Durchlaufs ist eine Datei in `journals/` unter seiner eigenen Durchlauf-ID. Bei der Wiederherstellung wird ein Kind-Durchlauf mit seinem Elternteil fortgesetzt, sein Journal läuft mit `run.resumed` bei der nächsten `seq` seines eigenen Journals weiter; die Version des Workflows, die jedes Kind ausführt (die `workflow_version` seines Zustands), muss registriert sein, sonst verweigert der Host den Start.
- **Geteilter Speicher (29).** Ein Kind-Durchlauf gehört zur Partition seines Durchlaufs der Tiefe 0: Ein Kind eines für eine Instanz einer Customer Journey gestarteten Durchlaufs liegt in der Partition des Subjekts, ein Kind eines Durchlaufs außerhalb jeder Customer Journey in `run:<root run id>`. Ein Kind und sein Elternteil liegen daher nie in verschiedenen Partitionen, und eine Sperre deckt beide ab. Der Speicher führt jeden Kind-Durchlauf als eigenen Durchlauf (im PostgreSQL-Speicher eine Zeile von `runs` in dieser Partition), sodass sein Journal zu einem Durchlauf gehört und Lesende es finden, aber ein Host übernimmt nur Durchläufe der Tiefe 0, jeweils mit ihren Kindern; er übernimmt nie ein Kind für sich. Die Wartevorgänge und Fristen, die ein Speicher für einen Durchlauf findet (29.1, Punkt 4), schließen die seiner Kinder ein. Ein Host, der aufgefordert wird, eine Aufgabe eines Kind-Durchlaufs abzuschließen, hält die Partition, die der Speicher für diesen Durchlauf angibt.

### 24.9 Außerhalb des Geltungsbereichs

Das Aufrufen eines Workflows auf einem anderen Host oder über A2A als Kind-Durchlauf (ein A2A-Agent, der ein Workflow ist, ist ein Akteur, Abschnitt 28); das Übergeben von Daten an ein Kind nach dessen Start, außer über Geschäftsereignisse; ein Kind, das seinen Elternteil überdauert; das Ausführen eines Kindes einer Workflow-Version gegen einen Elternteil, der eine andere registriert hat; das Kompensieren der Aktivitäten eines abgeschlossenen Kind-Durchlaufs, wenn der Elternteil später fehlschlägt (der Elternteil kompensiert die Aufrufaktivität über deren Handler).

### 24.10 Konformität

Die Stufe `subworkflows` hat Ausführungstestfälle (Anhang A), deren Workflow die anderen `workflows` des Testfalls aufruft, mit per Skript festgelegten Akteuren für die Aktivitäten aller dieser Workflows und mit Erwartungen an das Journal des Elternteils und an das jedes Kind-Durchlaufs. Ein Durchlauf, der mit einem wartenden Kind wiederhergestellt wird, auf einem Laufzeitverzeichnis und auf einem PostgreSQL-Speicher, wird durch `sdk/typescript/tests/subworkflow.test.ts` und `sdk/python/tests/test_subworkflow.py` festgelegt.

## 25. Einen Workflow ändern, während Durchläufe laufen

Ein Durchlauf, der auf eine Person, ein Geschäftsereignis oder eine Frist wartet, kann Wochen dauern, eine Customer Journey (Abschnitt 19) Monate. Sein Workflow ändert sich in der Zwischenzeit: Ein Schritt kommt hinzu, eine Prüfung wird automatisiert, ein Warten wird ersetzt. Dieser Abschnitt legt fest, was mit den laufenden Durchläufen geschieht, wenn eine neue Version ihres Workflows registriert wird, wie ein Betreiber einen Durchlauf von einer Version auf eine andere verschiebt und wie zwei Versionen verglichen werden, um zu wissen, welche Durchläufe verschoben werden können.

Die Regel lautet: **Nichts bewegt sich von selbst.** Ein Durchlauf behält die Version, auf der er gestartet ist, bis eine ausdrücklich angeforderte und vollständig geprüfte Migration ihn verschiebt.

### 25.1 Versionen und Festlegung

Ein Workflow wird durch seine `id` identifiziert; seine `version` (8.1) ist eine semantische Version. Zwei Dokumente mit derselben `id` und `version` sind derselbe Workflow: Eine Version, auf der Durchläufe gestartet sind, SOLLTE NICHT geändert werden, da ihre Änderung die laufenden Durchläufe ändert.

Ein Durchlauf ist an die Version gebunden, auf der er gestartet ist. `run.started` verzeichnet sie als `workflow_version` (9.3), und der Zustand des Durchlaufs (10.3) trägt sie. Eine Engine MUSS jeden Schritt eines Durchlaufs gegen das Dokument dieser Version ausführen, bis eine Migration (25.3) den Durchlauf auf eine andere verschiebt.

Ein Host KANN mehrere Versionen eines Workflows gleichzeitig registriert haben. Er MUSS:

- einen neuen Durchlauf auf der **neuesten** registrierten Version starten, nach der Ordnung semantischer Versionen, es sei denn, der Aufrufer nennt eine Version oder der Host ist so konfiguriert, dass er den Workflow auf eine Version **festlegt**, auf der neue Durchläufe dann starten. Das gilt für Durchläufe, die ein Aufrufer startet, Durchläufe, die ein Auslöser oder eine Phase einer Customer Journey startet (19.2, 19.3), Durchläufe, die ein Geschäftsereignis startet (18.4), und Kind-Durchläufe (24.2);
- jeden laufenden Durchlauf auf seiner eigenen Version halten, wenn eine andere Version registriert wird, sowie nachdem der Host neu gestartet ist (19.10) oder ein anderer Host den Durchlauf übernommen hat (29.2);
- jede Version behalten, auf der sich ein noch nicht beendeter Durchlauf befindet. Ein Laufzeitverzeichnis (19.10) bewahrt jede Version eines Workflows in einer eigenen Datei auf, `definitions/workflow-<id>@<version>.json`; ein gemeinsamer Speicher bewahrt jede Version als eigene Zeile von `definitions` auf (29.4). Das Registrieren einer Version entfernt keine andere. Eine Version, auf der sich kein Durchlauf befindet, KANN entfernt werden.

Ein Host MUSS den Start auf einem gespeicherten Zustand oder einem Speicher verweigern, der einen noch nicht beendeten Durchlauf auf einer Version führt, die er nicht registriert hat, wobei er den Durchlauf, den Workflow und die Version nennt und nichts ändert (19.10, 29.2). Auf einem gemeinsamen Speicher MUSS er eine Operation, die einen solchen Durchlauf laden würde, verweigern, ohne etwas zu behalten.

Eine Customer Journey nennt Workflows über die `id` (19.1). Versionen ändern daran nichts: Die Durchläufe einer Customer Journey können sich auf verschiedenen Versionen desselben Workflows befinden.

### 25.2 Ruhende Durchläufe

Ein Token **ruht**, wenn es auf etwas außerhalb der Engine wartet:

| Das Token | wartet auf | `wait` |
|---|---|---|
| ist `waiting` auf ein Geschäftsereignis (18.3) | das Ereignis oder seine Frist | `event` |
| ist `waiting` auf die Eingabe eines Agenten (28.6) | die Eingabe | `agent` |
| ist anderweitig `waiting`: die Aufgabe einer Person (5.6) oder ein an eine Person eskaliertes Ergebnis (11.5) | eine Person | `human` |
| ist `active` an einem Timer-Ereignis, dessen Fälligkeitszeitpunkt feststeht (13.5) | Zeit | `timer` |
| ist `joining` (13.2) | die anderen Zweige der Zusammenführung | `join` |

Jedes andere `active`-Token befindet sich **mitten in der Arbeit**: eine laufende Aktivität oder ein Knoten, den die Engine gleich verarbeiten wird. Ein Token, das `completed`, `joined`, `failed` oder `cancelled` ist, ist beendet. Ein Durchlauf ruht, wenn er nicht beendet ist (5.7) und jedes seiner Tokens ruht oder beendet ist. Nur ein ruhender Durchlauf kann migriert werden: Laufende Arbeit wird nie verschoben.

### 25.3 Migration

Eine **Migration** verschiebt einen ruhenden Durchlauf von der Version, auf der er sich befindet, auf eine andere Version desselben Workflows, so wie ein **Plan** es angibt:

| Feld | Bedeutung |
|---|---|
| `to_version` | Die Zielversion. Standard: die neueste registrierte |
| `from_version` | Optional. Die Version, auf der sich der Durchlauf befinden muss |
| `workflow_id` | Optional. Der Workflow, zu dem der Durchlauf gehören muss |
| `nodes` | Alte Knoten-ID → neue Knoten-ID. Ein Knoten, den der Plan nicht aufführt, behält seine ID: die **Identitätsabbildung** |
| `restart` | Alte Knoten-IDs. Ein Token, das an einem davon ruht, gibt auf, worauf es wartet, und beginnt neu an dem Knoten, auf den es abgebildet wird |
| `data` | Änderungen an den Daten jedes nicht beendeten Tokens, in Reihenfolge angewandt |

Eine Änderung an Daten (eine **Zuweisung**) ist eine der folgenden:

| Form | Wirkung |
|---|---|
| `{"set": <path>, "value": <JSON>}` | Setzt die Eigenschaft am Pfad (6.1) auf den Wert |
| `{"set": <path>, "from": <path>}` | Kopiert den Wert am zweiten Pfad. Fehlt dieser Pfad (6.2), ändert die Zuweisung nichts |
| `{"set": <path>, "expression": <condition>}` | Setzt die Eigenschaft auf das Ergebnis, `true` oder `false`, des Bedingungsausdrucks (Abschnitt 6) |
| `{"remove": <path>}` | Entfernt die Eigenschaft, sofern vorhanden |

Jede KANN `when` haben, einen Bedingungsausdruck: Die Zuweisung gilt für ein Token nur, wenn seine Daten ihn erfüllen. Jede sieht die Daten so, wie die vorangehenden Zuweisungen sie hinterlassen haben. Das Setzen eines Pfads legt die Objekte an, die er durchläuft.

**Prüfungen.** Bevor sich irgendetwas ändert, MUSS eine Engine den ganzen Plan gegen den Durchlauf prüfen und ihn ablehnen, wenn eine Prüfung fehlschlägt, wobei sie jeden Grund nennt, jeweils mit einem Code und, sofern er eines betrifft, mit dem Token und dem Knoten:

| Code | Grund |
|---|---|
| `not_found` | Der Host hat keinen solchen Durchlauf |
| `unknown_version` | `to_version` nennt eine Version, die der Host nicht registriert hat |
| `different_workflow` | Der Plan oder die Zielversion gehört zu einem anderen Workflow. Eine Migration ändert nie den Workflow eines Durchlaufs |
| `wrong_version` | Der Durchlauf befindet sich nicht auf `from_version` |
| `same_version` | Der Durchlauf befindet sich bereits auf `to_version` |
| `run_ended` | Der Durchlauf ist beendet |
| `run_in_activity` | Ein Token befindet sich mitten in der Arbeit (25.2) |
| `child_run_in_flight` | Ein Token wartet auf einen Kind-Durchlauf (24.4). Der Zustand des Kindes nennt Knoten der Version des Durchlaufs; der Durchlauf kann verschoben werden, sobald seine Kind-Durchläufe beendet sind |
| `unknown_source` | `nodes` oder `restart` nennt einen Knoten, den die Version des Durchlaufs nicht hat |
| `unknown_target` | `nodes` bildet einen Knoten auf einen ab, den die neue Version nicht hat |
| `unmapped_token` | Ein ruhendes Token befindet sich an einem Knoten, den die neue Version nicht hat, und der Plan bildet ihn nicht ab |
| `wait_incompatible` | Ein Token, dessen Warten beibehalten wird, würde an einem Knoten warten, an dem das Warten keine Bedeutung hat (unten) |
| `invalid_assignment` | Eine Zuweisung hat keine der obigen Formen, setzt oder entfernt eine der Engine vorbehaltene Eigenschaft (ein Segment ihres Pfads beginnt mit `_`, 5.2) oder hat einen Ausdruck oder ein `when`, das kein Bedingungsausdruck ist |

Ein Warten wird an dem Knoten, auf den ein Token abgebildet wird, nur dort **beibehalten**, wo es seine Bedeutung behält:

| `wait` | Der neue Knoten muss sein |
|---|---|
| `human` | Eine Aktivität, die vom selben Akteurtyp ausgeführt wird wie der alte Knoten |
| `agent` | Eine Aktivität, die vom selben Akteurtyp ausgeführt wird, durch einen Agenten über A2A (28.1) |
| `event` | Ein Ereignis desselben Typs (`message` oder `signal`), das wartet statt veröffentlicht, auf ein Ereignis desselben Namens, mit demselben Korrelationsschlüssel |
| `timer` | Ein Timer-Ereignis |
| `join` | Eine synchronisierende Zusammenführung (13.2) mit einer eingehenden Kante, die die ID der Kante hat, über die das Token gekommen ist |

Ein Plan, der ein Warten nicht beibehalten kann, gibt an, was es ersetzt, indem er den alten Knoten in `restart` aufführt: Das Warten wird zurückgezogen, und keine Prüfung dieser Tabelle gilt.

**Anwenden.** Bestehen alle Prüfungen, führt die Engine in einer einzigen Änderung des Zustands des Durchlaufs Folgendes aus:

1. Sie versetzt jedes ruhende Token an seinen neuen Knoten. Ein Token, dessen Warten **beibehalten** wird, wartet dort weiter auf dasselbe: dieselbe Aufgabe derselben Person, dasselbe Ereignis mit dem Korrelationswert und der Frist, die bei Beginn des Wartens festgelegt wurden, denselben Fälligkeitszeitpunkt. Verstreicht eine Frist, gilt das, was der neue Knoten vorsieht (seine `timeout_edge_id`, 18.3). Ein Token, das **neu gestartet** wird, verliert, worauf es gewartet hat, und wird an seinem neuen Knoten `active`, den es dann von Anfang an ausführt. Beendete Tokens bleiben, wie sie sind.
2. Sie wendet die Zuweisungen auf die Daten jedes nicht beendeten Tokens an.
3. Sie verzeichnet den Zustand des Durchlaufs auf der neuen Version. Vor der Migration abgeschlossene Arbeit wird, falls der Durchlauf später fehlschlägt (13.6), durch den Handler des Knotens kompensiert, auf den der Plan sie abbildet; Arbeit an einem Knoten, den die neue Version nicht hat, wird nicht kompensiert.
4. Sie verzeichnet `run.migrated` im Journal des Durchlaufs, das bei der nächsten `seq` weiterläuft. Es wird kein `run.resumed` verzeichnet: Der Durchlauf wurde nicht unterbrochen.
5. Sie setzt den Durchlauf auf der neuen Version fort. Ein neu gestartetes Token wird sofort verarbeitet, in derselben Operation; beibehaltene Wartevorgänge enden so, wie sie geendet hätten.

Auf einem Speicher, der Operationen hält (29.1), ist eine Migration eine einzige Operation auf der Partition des Durchlaufs: Sie wird ganz oder gar nicht übernommen.

`run.migrated` betrifft den Durchlauf, nicht ein einzelnes Token oder einen Knoten. Seine `data`:

| Eigenschaft | Inhalt |
|---|---|
| `from_version`, `to_version` | Die Versionen |
| `nodes`, `restart` | Die des Plans, wie angegeben |
| `tokens` | Für jedes ruhende Token: `token_id`, `status` davor, `from_node_id`, `from_node_name`, `to_node_id`, `to_node_name`, `wait` und `outcome`, `kept` oder `restarted` |
| `data_changes` | Für jede vorgenommene Änderung: `token_id`, `path`, `change` (`set` oder `removed`) sowie `value` und `previous`, sofern vorhanden. Die Werte sind Payloads: Der Payload-Modus des Durchlaufs (9.4) gilt für sie |
| `completed_work` | Wo der Plan den Knoten abgeschlossener Arbeit anderswohin abbildet: `from_node_id` und `to_node_id` |
| `principal` | Wo das Deployment einen Abschnitt `authorization` hat: wer den Durchlauf verschoben hat (30.6), der Principal des Hosts, wenn dem Host nichts mitgeteilt wurde |

**Probelauf.** Eine Engine MUSS einen Probelauf anbieten: Er führt jede Prüfung aus und berichtet, was die Migration tun würde (ihre Ablehnungen oder die Tokens, die Änderungen an den Daten und den Status des Durchlaufs danach), ändert nichts und schreibt nichts ins Journal.

**Das Ergebnis** einer Migration oder eines Probelaufs liefert `run_id`, `workflow_id`, `from_version`, `to_version`, `applied` (nur wahr, wenn der Durchlauf verschoben wurde), `dry_run`, `refusals` (jeweils `code`, `message` und, sofern zutreffend, `token_id`, `node_id`, `node_name`), `tokens` (wie in `run.migrated`, und mit `outcome: unchanged` die beendeten Tokens), `data_changes`, `completed_work` und `status`, den Status des Durchlaufs danach. Tokens, die eine Migration an ihrem Ort lässt, beendete Tokens und, bei einer Ablehnung, jedes Token haben `outcome: unchanged`.

### 25.4 Kompatibilität

Bevor ein Betreiber Durchläufe verschiebt, will er wissen, welche verschoben werden können. Der Vergleich zweier Versionen liefert für jede **Position** der alten Version, also einen Knoten, an dem ein Durchlauf ruhen kann, zusammen mit dem, worauf er dort wartet (25.2: eine von einer Person oder mit `on_violation: escalate_human` ausgeführte Aktivität wartet auf eine Person, eine über A2A ausgeführte auf einen Agenten; ein wartendes Nachrichten- oder Signalereignis auf ein Ereignis; ein Timer-Ereignis auf Zeit; eine Zusammenführung auf ihre Zweige), eine Klasse:

| Klasse | Bedeutung |
|---|---|
| `compatible` | Ein hier ruhender Durchlauf wird so verschoben, wie der Plan es angibt (ohne Plan die Identitätsabbildung): Sein Warten wird an dem Knoten beibehalten, auf den der Plan oder die Identität ihn abbildet, oder der Plan startet ihn dort neu. `to_node_id` und `outcome` sagen, wo und wie |
| `needs_mapping` | So wie die Dinge stehen, kann er nicht verschoben werden, aber die neue Version hat Knoten, an denen das Warten seine Bedeutung behält: `candidates` nennt sie. Ein Plan, der ihn auf einen davon abbildet, macht ihn kompatibel |
| `impossible` | Kein Knoten der neuen Version behält das Warten bei. Ein hier ruhender Durchlauf wird nur unter einem Plan verschoben, der ihn neu startet |

Ein Vergleich liefert außerdem `reason` für jede nicht kompatible Position, `automatic` (jede Position ist kompatibel) und die Knoten, die die neue Version entfernt (`removed`) und hinzugefügt (`added`) hat. Ein Durchlauf ist unter einem Plan **migrierbar**, wenn der Plan ohne Ablehnung auf ihn angewandt würde. Da ein Durchlauf nur einige Positionen belegt, kann ein Durchlauf durch die Identitätsabbildung migrierbar sein, während andere Positionen seiner Version nicht kompatibel sind: Eine Prüfung führt für jeden nicht beendeten Durchlauf auf einer anderen als der Zielversion auf, ob er migrierbar ist und, falls nicht, die Ablehnungen.

### 25.5 Was andere Teile von einem migrierten Durchlauf sehen

Ein migrierter Durchlauf ist immer noch ein einziger Durchlauf: eine `run_id`, ein lückenlos ab 1 nummeriertes Journal, eine `workflow_id`. Sein Journal liest sich in zwei Teilen, vor und nach `run.migrated`; die Ereignisse danach betreffen Knoten der neuen Version.

| Teil | Was er sieht |
|---|---|
| Customer Journeys (19) | Der Durchlauf bleibt der Durchlauf der Customer Journey. Auf der Customer Journey wird nichts verzeichnet. Kontaktpunkte (19.8) nach der Migration werden durch die Aktivitäten und Tools der neuen Version verwirklicht |
| Nachspielen (20) | Ein migrierter Durchlauf wird gegen einen Kandidaten nachgespielt, normalerweise die Version, auf der er endete. Seine aufgezeichneten Ergebnisse werden nach Knoten so zugeordnet, wie die Migrationen sie abgebildet haben: Ein vor einer Migration an einem Knoten aufgezeichnetes Ereignis gilt als an dem Knoten aufgezeichnet, auf den die `nodes` dieser Migration ihn abbilden, und so durch jede spätere Migration der Reihe nach. Die Migration selbst wird nicht nachgespielt. Gegen die Version, auf der er gestartet ist, ordnet ein Nachspielen nur zu, was vor der Migration geschehen ist |
| Kennzahlen (21) | Der Durchlauf zählt einmal, unter seiner `workflow_id`: Kennzahlen werden nicht nach Version aufgeteilt. Seine Durchlaufzeit reicht von `run.started` bis zu seinem Ende, über die Migration hinweg. Die Kennzahlen der Aktivitäten bleiben bei dem Knoten, an dem jeder Versuch verzeichnet wurde |
| Nachweise (32) | Die `workflow_version` der `run`-Aussage ist die Version, die `run.started` verzeichnet, die, auf der der Durchlauf gestartet ist. Neben den Arten aus 32.3 hat der `operation`-Teil eine Aussage der Art `migration` für jedes behaltene `run.migrated`, mit den Fakten `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted` und `data_changes` (die Anzahl der Änderungen), die allein dieses Ereignis zitiert. Die `summary` des Teils zählt `migrations`, und die Versionen jedes Workflows in `scope` schließen diejenigen ein, auf die Durchläufe verschoben wurden |
| Telemetrie (26) | `run.migrated` ist ein Span-Ereignis des Durchlauf-Spans (26.4), seine Daten als `awa.data.*`-Attribute. `awa.workflow.version` des Durchlauf-Spans bleibt die Version, auf der der Durchlauf gestartet ist. Für jedes neu gestartete Token endet jeder noch offene Span dieses Tokens zum Zeitpunkt von `run.migrated`, der zuletzt geöffnete zuerst, mit nicht gesetztem Status; ein Warte-Span darunter trägt `awa.wait.outcome` = `withdrawn`. Die Spans beibehaltener Wartevorgänge bleiben offen und enden so, wie sie geendet hätten |

### 25.6 Schnittstellen der Referenzimplementierungen

Beide SDKs geben einem Host (`AwaRuntime`) `register_workflow` für jede Version, `workflow_versions`, `get_workflow(id, version)`, `start(..., version)`, die Option `pinned_versions` (Workflow-ID → Version), `migrate(run_id, plan, dry_run)` und `check_migration(workflow_id, from_version, to_version, plan)`; und, ohne Host, `plan_migration(old, new, state, plan)`, `compare_versions(old, new, plan)` und `as_migrated(journal)`.

Der Befehl `awa migrate` arbeitet auf einem Laufzeitverzeichnis (`--dir`, Standard `.awa`) oder einem gemeinsamen Speicher (`--store <url>` oder `AWA_RUNTIME_STORE`), wie `awa journey`. Ein Plan ist eine JSON-Datei, die mit `--plan` übergeben wird; `--to` nennt die Zielversion.

| Befehl | Wirkung |
|---|---|
| `awa migrate check <workflow_id> [--from <version>]` | Vergleicht jede Version mit laufenden Durchläufen mit der Zielversion, Position für Position, und listet die Durchläufe mit der Angabe auf, ob jeder verschoben werden kann |
| `awa migrate plan <run_id>` | Ein Probelauf. Endet mit dem Status 2, wenn die Migration abgelehnt würde |
| `awa migrate apply <run_id...>` | Verschiebt die Durchläufe. Endet mit dem Status 2, wenn einer abgelehnt wird |

`awa serve` bietet `GET /api/v1/journeys/workflows/{workflow_id}/versions`, `POST /api/v1/journeys/migrations/check` und `POST /api/v1/journeys/runs/{run_id}/migrate[?dry_run=true]` an, beschrieben im Leitfaden zur Betriebs-API.

### 25.7 Außerhalb des Geltungsbereichs

- Laufende Arbeit verschieben: Ein Durchlauf mitten in einer Aktivität wird abgelehnt, und der Betreiber wartet, bis er zur Ruhe kommt.
- Einen Durchlauf auf einen anderen Workflow verschieben oder einen beendeten Durchlauf verschieben.
- Migration bei der Registrierung: Ein Host migriert nie von sich aus einen Durchlauf.
- Versionen von Customer Journeys: Eine Instanz einer Customer Journey folgt wie bisher der registrierten Definition der Customer Journey.
- Neue Werte berechnen: Die Datenänderungen kopieren, setzen und prüfen Werte; die Ausdruckssprache kennt keine Arithmetik.
- Die Werte von Kontexten (Abschnitt 22) bleiben, wie sie sind.
- Die Aufgabe einer Person aus einem Aufgabensystem außerhalb des Hosts zurückziehen, wenn ihr Token neu gestartet wird: Ein Host, der solche Aufgaben hält, SOLLTE sie zurückziehen.

### 25.8 Konformität

Die Stufe `versioning` hat eigene Testfälle, in `spec/conformance/versioning/` (Anhang A): bei einem Host registrierte Versionen, durch per Skript festgelegte Schritte zur Ruhe gebrachte Durchläufe, mit ihren Gründen abgelehnte oder angewandte Pläne, verglichene Versionen und Durchläufe, die auf der neuen Version bis zu ihrem Ende fortgesetzt werden. Durchläufe auf einem gemeinsamen Speicher, die Dateien des Laufzeitverzeichnisses, Nachspielen, Kennzahlen, Nachweise und Telemetrie migrierter Durchläufe, die Befehlszeile und die HTTP-Routen werden durch `sdk/typescript/tests/migration.test.ts` und `sdk/python/tests/test_migration.py` festgelegt.

## 26. Telemetrie

Das Journal (Abschnitt 9) und die Aufzeichnung der Customer Journey (19.4) sind die Darstellung von AWA dessen, was geschehen ist. Betriebsteams beobachten OpenTelemetry. Dieser Abschnitt legt fest, wie das eine zum anderen wird, sodass ein Durchlauf in einem Tracing-System gleich aussieht, unabhängig davon, welche Implementierung ihn ausgeführt hat, und gleich, ob seine Spans während des Laufs gesendet oder nachträglich aus seinem Journal exportiert wurden.

Telemetrie ist eine **Projektion der Aufzeichnung**. Eine Implementierung auf der Stufe `telemetry` MUSS jeden Span, jedes Span-Ereignis, jedes Attribut und jeden Link aus Journal-Ereignissen und Journey-Ereignissen ableiten und DARF NICHT etwas auf einen Span setzen, das die Aufzeichnung nicht enthält. Was das Journal wegen seines Payload-Modus (9.4) auslässt, lässt auch die Telemetrie aus. Prompts und Modellnachrichten werden nicht ins Journal geschrieben und daher nie exportiert.

AWA folgt dem OpenTelemetry-Protokoll (OTLP), wie es durch `opentelemetry-proto` 1.9.0 definiert ist, und den semantischen Konventionen für generative KI, wie sie in Version 1.45.0 des Pakets `@opentelemetry/semantic-conventions` veröffentlicht sind (dessen Einstiegspunkt `incubating`). Diese Konventionen sind noch in Entwicklung, und dieses Paket vermerkt inzwischen, dass sie in einem eigenen Repository fortgeführt werden; AWA verwendet die unten aufgeführten Namen so, wie sie in 1.45.0 lauten, und ändert sie nur mit einer Überarbeitung dieses Abschnitts. Wofür es keine Konvention gibt, das liegt im Namensraum `awa.`.

### 26.1 Bezeichner

Jede Implementierung erzeugt für dieselbe Aufzeichnung dieselben Bezeichner. Mit *H(s)* als SHA-256 der UTF-8-Zeichenkette *s*, geschrieben in hexadezimaler Kleinschreibung:

| Bezeichner | Wert |
|---|---|
| Trace eines Durchlaufs | Die ersten 16 Bytes von *H*(`awa:run:<run_id>`) |
| Span im Trace eines Durchlaufs | Die ersten 8 Bytes von *H*(`awa:run:<run_id>:<seq>`), wobei `seq` die des **Schlüsselereignisses** des Spans ist (26.2) |
| Trace einer Instanz einer Customer Journey | Die ersten 16 Bytes von *H*(`awa:journey:<journey_instance_id>`) |
| Span im Trace einer Customer Journey | Die ersten 8 Bytes von *H*(`awa:journey:<journey_instance_id>:<seq>`), mit der `seq` des Schlüssel-Journey-Ereignisses |

Sind alle Bytes null, wird das letzte auf 1 gesetzt. Das Schlüsselereignis des Durchlauf-Spans ist `run.started`, dessen `seq` 1 ist, sodass jeder, der eine Durchlauf-ID kennt, ihren Trace und ihren Root-Span finden kann. Da die Bezeichner aus der Aufzeichnung stammen, hat ein erneut gesendeter Span dieselben Bezeichner, und ein Empfänger kann ihn wiedererkennen.

### 26.2 Spans eines Durchlaufs

Ein Durchlauf ist ein Trace. Seine Spans, mit dem Ereignis, das jeden öffnet (sein Schlüsselereignis, sofern die Tabelle nichts anderes sagt), und dem Ereignis, das ihn beendet:

| Span | Geöffnet durch | Beendet durch | Elternteil | Name | Art |
|---|---|---|---|---|---|
| Durchlauf | `run.started` | `run.completed`, `run.failed` oder `run.cancelled` | keiner | `invoke_workflow <workflow_name>` | internal |
| Versuch | `activity.started` | `activity.completed` oder `activity.failed` desselben Tokens, Knotens und Versuchs; ein Ereignis ohne `attempt` beendet den jüngsten offenen Versuch dieses Tokens und Knotens | Durchlauf | `invoke_agent <node_name>` für einen `ai_agent`, sonst `activity <node_name>` | internal |
| Tool-Aufruf | `tool.invoked` | `tool.completed` oder `tool.failed` mit derselben `call_id` | Der offene Versuch desselben Tokens, Knotens und Versuchs, sonst der Durchlauf | `execute_tool <tool>` | internal |
| Modellaufruf | Beginnt, wenn sein Elternteil beginnt; sein Schlüsselereignis ist `meta.recorded` mit dem Gegenstand `model_selection` | Zum Zeitpunkt seines Schlüsselereignisses, gesendet, wenn sein Elternteil endet | Der offene Versuch desselben Tokens, Knotens und Versuchs oder die offene Entscheidung desselben Tokens und Knotens | `chat <model.id>` | client |
| Entscheidung | Das jüngste `token.created`, `token.moved` oder `token.joined` des Tokens an einem Entscheidungsknoten des Workflows | `decision.evaluated` desselben Tokens und Knotens | Durchlauf | `decision <node_name>` | internal |
| Warten | `token.waiting`, `event.waiting` oder `timer.started` | `token.resumed`; `event.received` oder `event.timed_out`; `timer.fired`: desselben Tokens | Der offene Versuch desselben Tokens und Knotens, sonst der Durchlauf | `wait <node_name>` | internal |

Ein Span beginnt zum Zeitpunkt des Ereignisses, das ihn öffnet, und endet zum Zeitpunkt des Ereignisses, das ihn beendet. Zeiten werden in Nanosekunden seit der Unix-Epoche umgerechnet; alles, was feiner als eine Millisekunde ist, wird verworfen. Wo ein Name `node_name` benötigt und das Ereignis keinen hat, wird `node_id` verwendet. Um zu entscheiden, welche Knoten Entscheidungsknoten sind, wird der Workflow benötigt, der einem Export daher übergeben wird.

Ein `tool.failed` ohne vorangehendes `tool.invoked` (ein Aufruf, der abgelehnt wurde, bevor er lief, 17.3) ist ein Tool-Aufruf-Span ohne Dauer, dessen Schlüsselereignis das `tool.failed` ist. Ein `meta.recorded` mit dem Gegenstand `model_selection`, wenn dafür kein Versuch und keine Entscheidung offen ist, und ein beendendes Ereignis ohne offenen Span, den es beenden könnte, sind stattdessen Span-Ereignisse.

Ein Kind-Durchlauf (Abschnitt 24) ist ein eigener Trace. Sein Durchlauf-Span trägt `awa.run.parent_run_id` und `awa.run.depth` aus seinem `run.started` und verweist per Link auf den Span des Versuchs des Elternteils, der ihn gestartet hat: im Trace des Eltern-Durchlaufs der Span, dessen Schlüsselereignis die `seq` hat, die `parent.seq` angibt (24.2).

Wird `token.failed` oder `token.cancelled` verzeichnet, ist es zunächst ein Span-Ereignis (26.4); dann endet jeder noch offene Span dieses Tokens zu dessen Zeitpunkt, der zuletzt geöffnete zuerst: mit dem Status error und der `error.message` des Ereignisses bei `token.failed`, mit nicht gesetztem Status bei `token.cancelled`. Endet der Durchlauf, endet jeder noch offene Span außer dem Durchlauf zu diesem Zeitpunkt, mit nicht gesetztem Status, bevor der Durchlauf-Span endet.

### 26.3 Attribute und Status

Jeder Span eines Durchlaufs trägt `awa.run.id`. Spans, die einen Knoten betreffen, tragen außerdem `awa.node.id`, `awa.node.name` und `awa.token.id` sowie `awa.attempt`, wo das Schlüsselereignis einen Versuch hat. Die übrigen sind:

| Span | Attribute |
|---|---|
| Durchlauf | `gen_ai.operation.name` = `invoke_workflow`, `gen_ai.workflow.name`, `awa.workflow.id`, `awa.workflow.version`, `awa.run.simulated` aus `simulate`; aus dem beendenden Ereignis `awa.run.status` (`completed`, `failed`, `cancelled`), `awa.run.steps`, `awa.run.input_tokens`, `awa.run.output_tokens`, `awa.run.cost`, `awa.run.currency`, `awa.run.cancel_reason` |
| Versuch | `awa.actor.type`, `awa.role.id`; für einen `ai_agent` außerdem `gen_ai.operation.name` = `invoke_agent`, `gen_ai.agent.name` (der Knotenname) und `gen_ai.agent.id` (die Knoten-ID); bei Fehlschlag `error.type` und `awa.error.retryable` |
| Tool-Aufruf | `gen_ai.operation.name` = `execute_tool`, `gen_ai.tool.name`, `gen_ai.tool.call.id`, `awa.tool.link`, `awa.tool.binding` (die `kind` der Bindung), `awa.tool.invoked`; aus dem beendenden Ereignis `awa.tool.status` und bei Fehlschlag `error.type` |
| Modellaufruf | `gen_ai.operation.name` = `chat`, `gen_ai.provider.name`, `gen_ai.request.model` und `gen_ai.response.model` (beide `model.id`: Das Journal verzeichnet das Modell, das geantwortet hat), `gen_ai.request.temperature`, `gen_ai.usage.input_tokens` und `gen_ai.usage.output_tokens` (26.5), `awa.model.provider`, `awa.model.requested`, `awa.model.tier`, `awa.model.source` |
| Entscheidung | `awa.decision.method`, `awa.decision.strategy`, `awa.decision.hit_policy`, `awa.decision.edge_id`, `awa.decision.used_default`, `awa.decision.matched_rules` (die Indizes der Regeln, ein Array von Ganzzahlen), `awa.decision.outputs` und für eine Entscheidung durch ein Modell `awa.decision.option` und `awa.decision.confidence` |
| Warten | `awa.wait.kind` (`human`, `event`, `timer`), `awa.wait.outcome` (`resumed`, `received`, `timed_out`, `fired`); für eine Person `awa.wait.reason`, `awa.human_task.id`, `awa.wait.waited_ms`; für ein Geschäftsereignis `awa.business_event.name`, `awa.business_event.correlation_key`, `awa.business_event.due_at` und beim Empfang `awa.business_event.id` und `awa.business_event.source`; für einen Timer `awa.timer.duration`, `awa.timer.due_at` |

Ein Attribut, dessen Wert die Aufzeichnung nicht enthält, fehlt. `gen_ai.provider.name` ist die Anbieter-ID aus 12.4, außer dass `google` zu `gcp.gemini` wird, dem Wert, den die Konventionen der Gemini-API geben. `error.type` ist der `code` des Fehlers oder `_OTHER`, wenn er keinen hat. `awa.decision.outputs` enthält die Ausgaben als kanonisches JSON (9.4), was auch für jeden anderen Wert gilt, der weder eine Zeichenkette noch eine Zahl noch ein boolescher Wert ist. Eine Zahl ohne Nachkommastellen ist ein Ganzzahl-Attribut; jede andere Zahl ist ein Double.

| Span | Status ok | Status error, mit dieser Beschreibung | Sonst |
|---|---|---|---|
| Durchlauf | `run.completed` | `run.failed`: die `message` seines ersten Fehlers | nicht gesetzt |
| Versuch | `activity.completed` | `activity.failed`: `error.message` | nicht gesetzt |
| Tool-Aufruf | `tool.completed` | `tool.failed`: `error.message` | nicht gesetzt |
| Modellaufruf | immer: Das Modell hat geantwortet | | |
| Entscheidung | eine andere Methode als `none` | Methode `none`: `conflict` oder `no decision` | |
| Warten | `token.resumed`, `event.received`, `timer.fired` | | nicht gesetzt (`event.timed_out`) |

Status ok bedeutet, dass die Aufzeichnung sagt, die Arbeit sei gelungen; es ist nicht die bloße Abwesenheit eines Fehlers.

### 26.4 Span-Ereignisse

Jedes Journal-Ereignis, das einen Span weder öffnet noch beendet, ist ein Span-Ereignis, benannt nach seinem `type`, zu seinem Zeitpunkt. Ebenso `token.created`, `token.moved` und `token.joined`, auch wenn sie eine Entscheidung öffnen. Sein Span ist der zuletzt geöffnete noch offene Span, außer einem Tool-Aufruf, dessen Token und Knoten die des Ereignisses sind und dessen Versuch, wo beide einen haben, der des Ereignisses ist; andernfalls der Durchlauf-Span. Ereignisse, die verzeichnet werden, wo kein Durchlauf-Span offen ist, werden nicht exportiert.

Ein Span-Ereignis trägt `awa.journal.seq`, `awa.journal.level` sowie `awa.token.id`, `awa.node.id`, `awa.node.name` und `awa.attempt`, sofern das Ereignis sie hat. Jede Eigenschaft der `data` des Ereignisses wird nach den Regeln von 26.3 zu `awa.data.<property>`, außer einem Nullwert und, sofern das Deployment sich nicht dafür entscheidet, den Payload-Eigenschaften aus 26.6.

Eine Implementierung DARF NICHT selbst Span-Ereignisse verwerfen. Ein Empfänger kann die Anzahl der Ereignisse pro Span begrenzen; das Journal behält sie alle.

### 26.5 Modellaufrufe und Tokens

Das Journal verzeichnet einen Modellaufruf, wenn der Aufruf vorüber ist: `meta.recorded` mit dem Gegenstand `model_selection` nennt das Modell, das geantwortet hat, und der Token-Verbrauch kommt mit dem Ergebnis. Ein Modellaufruf-Span beginnt daher, wenn sein Versuch oder seine Entscheidung beginnt, und endet, wenn das Modell verzeichnet wird, und sein Verbrauch ist der `usage` des `activity.completed`, das den Versuch beendet, oder der `model.usage` des `decision.evaluated`, zugeordnet dem letzten Modellaufruf dieses Elternteils. Ein abgelehnter Versuch hat keinen aufgezeichneten Verbrauch, und sein Modellaufruf-Span hat keinen. Die Summen des Durchlaufs sind `awa.run.input_tokens` und `awa.run.output_tokens`, nicht die Verbrauchsattribute der Konventionen, sodass ein System, das den Verbrauch über Spans summiert, jedes Token einmal zählt.

### 26.6 Payloads

Eingaben, Ausgaben, Entscheidungseingaben, Tool-Argumente und -Ergebnisse, Daten von Geschäftsereignissen und das Subjekt einer Customer Journey können sensibel sein. Sie gelangen nur auf Spans, wenn das Deployment sich dafür entscheidet, und dann nur so, wie das Journal sie enthält: der Wert, wenn der Payload-Modus `full` ist, der Hash, wenn er `hash` ist, nichts, wenn er `none` ist (9.4). Eine Implementierung DARF NICHT sie ohne diese Entscheidung exportieren.

| Attribut | Quelle |
|---|---|
| `awa.run.input` | `input` von `run.started` |
| `awa.input`, `awa.output` | `input` von `activity.started`; `output` von `activity.completed` |
| `awa.decision.inputs` | `inputs` von `decision.evaluated` |
| `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | `arguments` von `tool.invoked`; `result` von `tool.completed` |
| `awa.business_event.data`, `awa.business_event.correlation_value` | `data` von `event.received`; `correlation_value` von `event.waiting` |
| `awa.journey.subject_key` | `subject_key` von `journey.started` |

Als Attribute von Span-Ereignissen sind die Payload-Eigenschaften `input`, `inputs`, `output`, `arguments`, `result`, `rejected_output`, `data`, `correlation_value` und `subject_key`. Jeder Wert ist kanonisches JSON.

### 26.7 Customer Journeys

Eine Instanz einer Customer Journey ist ein Trace:

| Span | Geöffnet durch | Beendet durch | Elternteil | Name |
|---|---|---|---|---|
| Customer Journey | `journey.started` | `journey.completed` oder `journey.abandoned` | keiner | `journey <journey_name>` |
| Phase | `journey.stage_entered` | `journey.stage_completed` dieser Phase; oder das nächste `journey.stage_entered` oder das Ende der Customer Journey, mit nicht gesetztem Status | Customer Journey | `stage <stage_name>` |
| Durchlauf | `journey.run_started` | `journey.run_ended` mit derselben `run_id` | Die offene Phase mit der `stage_id` des Ereignisses, sonst die Customer Journey | `run <workflow_name>` |

Jeder Durchlauf-Span **verweist per Link** auf den eigenen Trace des Durchlaufs: auf die Trace- und Span-Bezeichner des Durchlauf-Spans dieses Durchlaufs (26.1). So gelangt ein Tracing-System von der Customer Journey eines Kunden zu jedem Schritt jedes für ihn ausgeführten Durchlaufs, so wie `run_id` es in der Aufzeichnung tut (19.4). Jeder Span trägt `awa.journey.instance_id`. Der Span der Customer Journey trägt `awa.journey.id`, `awa.journey.name`, `awa.journey.subject` und an seinem Ende `awa.journey.status` und `awa.journey.reason`; er ist ok, wenn sie abgeschlossen ist, und nicht gesetzt, wenn sie abgebrochen wurde. Ein Phasen-Span trägt `awa.journey.stage.id`, `awa.journey.stage.name` und `awa.journey.stage.outcome` (`completed` oder `left`) und ist ok, wenn die Phase abgeschlossen ist. Ein Durchlauf-Span trägt `awa.run.id`, `awa.workflow.id`, `awa.workflow.name`, `awa.journey.stage.id`, `awa.business_event.id` für das Ereignis, das ihn verursacht hat, und `awa.run.status`; er ist ok, wenn der Durchlauf abgeschlossen wurde, ein durch den `error` des Durchlaufs beschriebener Fehler, wenn er fehlgeschlagen ist, und sonst nicht gesetzt. Alle Spans sind internal.

Andere Journey-Ereignisse sind Span-Ereignisse, mit `awa.journey.seq` anstelle von `awa.journal.seq`, auf dem offenen Durchlauf-Span ihrer `run_id`, sonst dem offenen Phasen-Span ihrer `stage_id`, sonst dem Span der Customer Journey.

Teilen Hosts einen Speicher (Abschnitt 29), sendet der Host, dessen Operation übernommen wird, die Spans der Journey-Ereignisse, die diese Operation hinzugefügt hat, und nur diese: Die Ereignisse, die ein anderer Host zuvor hinzugefügt hat, sendet jener Host. Da die Bezeichner aus der Instanz der Customer Journey abgeleitet werden, ist ein Span derselbe, gleich welcher Host ihn sendet.

### 26.8 Unvollständige Aufzeichnungen

Ein Span, der nicht beendet ist, wird nicht gesendet, solange ein Durchlauf oder eine Customer Journey fortschreitet: Spans werden versandt, wenn sie enden, und ein Durchlauf, der tagelang wartet, sendet seinen Durchlauf-Span, wenn er endet. Ein Export aus einer Aufzeichnung, die vor ihren Spans endet (ein noch wartender Durchlauf, eine laufende Customer Journey), beendet jeden offenen Span zum Zeitpunkt des letzten Ereignisses der Aufzeichnung, mit nicht gesetztem Status und `awa.incomplete` = `true`, den zuletzt geöffneten zuerst. Ein späterer Export der vollständigen Aufzeichnung liefert dieselben Bezeichner.

### 26.9 Kodierung und Export

Spans werden als OTLP über HTTP gesendet: ein `POST` eines `ExportTraceServiceRequest` an `/v1/traces` des Endpunkts, als Protobuf (`application/x-protobuf`, der Standard) oder JSON (`application/json`). Ein Endpunkt, dessen Pfad bereits auf `/v1/traces` endet, wird unverändert verwendet. In JSON sind Trace- und Span-Bezeichner hexadezimal, Zeiten (in Nanosekunden) und andere 64-Bit-Ganzzahlen dezimale Zeichenketten, und Art- und Statuscodes sind Zahlen, wie OTLP/JSON es verlangt. Die Ressource trägt `service.name`, `awa`, sofern das Deployment keinen anderen Namen angibt, sowie alle Attribute, die das Deployment hinzufügt. Der Instrumentierungsbereich heißt `awa`, mit der Version der Spezifikation als seiner Version.

Ein Host hängt einen Exporter an einen Durchlauf (oder an einen Host von Customer Journeys), und Spans werden ihm übergeben, während die Aufzeichnung geschrieben wird. Ein aufgezeichneter Durchlauf wird mit `awa telemetry export <workflow> <journal.jsonl>` exportiert, an einen `--endpoint` oder in eine `--file` mit OTLP-JSON; seine Spans sind diejenigen, die ein Live-Exporter gesendet hätte, zuzüglich derer, die 26.8 beendet.

### 26.10 Telemetrie lässt nie einen Durchlauf fehlschlagen

Eine Implementierung DARF NICHT zulassen, dass Telemetrie einen Durchlauf, eine Customer Journey oder einen Host verzögert, blockiert oder fehlschlagen lässt. Insbesondere:

- Das Übergeben von Spans an einen Exporter DARF NICHT darauf warten, dass sie gesendet werden. Spans werden in eine Warteschlange gestellt und im Hintergrund in Stapeln gesendet.
- Eine Anfrage, die mit einem Netzwerkfehler oder mit dem HTTP-Status 429, 502, 503 oder 504 fehlschlägt, KANN mit zunehmenden Verzögerungen wiederholt werden, unter Beachtung von `Retry-After`, höchstens bis zum Export-Timeout. Andere Fehlschläge werden nicht wiederholt.
- Die Warteschlange ist begrenzt. Ist sie voll oder kann ein Stapel nicht gesendet werden, werden Spans verworfen und gezählt; eine Implementierung SOLLTE berichten, wie viele, und SOLLTE warnen, ohne ihr Protokoll zu überfluten.
- Ein Exporter, der nicht eingerichtet werden kann (ein nicht unterstütztes Protokoll, ein ungültiger Endpunkt), wird gemeldet, und der Durchlauf läuft ohne Telemetrie weiter.

Nichts geht endgültig verloren: Das Journal bleibt die Aufzeichnung, und ein Export aus der Aufzeichnung sendet erneut, mit denselben Bezeichnern, was ein Live-Exporter verworfen hat.

### 26.11 Konfiguration

Ein Host, der Workflows über die Befehlszeile oder als Server ausführt, SOLLTE die standardisierten OpenTelemetry-Umgebungsvariablen beachten:

| Variable | Wirkung |
|---|---|
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, `OTEL_EXPORTER_OTLP_ENDPOINT` | Wohin Spans gesendet werden: die erste unverändert, die zweite mit angehängtem `/v1/traces`. Ohne beide wird nichts gesendet |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, `OTEL_EXPORTER_OTLP_HEADERS` | Anfrage-Header, als kommagetrennte `key=value`-Paare mit prozentkodierten Werten |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL`, `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` (Standard) oder `http/json`. `grpc` wird nicht unterstützt: Der Host meldet das und sendet nichts |
| `OTEL_EXPORTER_OTLP_TRACES_TIMEOUT`, `OTEL_EXPORTER_OTLP_TIMEOUT` | Export-Timeout in Millisekunden, Standard 10000 |
| `OTEL_EXPORTER_OTLP_TRACES_COMPRESSION`, `OTEL_EXPORTER_OTLP_COMPRESSION` | `gzip` oder `none` |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` | Wohin Kennzahlen gesendet werden (26.12), unverändert; sonst `/v1/metrics` unter dem Endpunkt |
| `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES` | Die Ressource |
| `OTEL_SDK_DISABLED` = `true`, `OTEL_TRACES_EXPORTER` = `none` | Keine Telemetrie |
| `OTEL_BSP_SCHEDULE_DELAY`, `OTEL_BSP_MAX_QUEUE_SIZE`, `OTEL_BSP_MAX_EXPORT_BATCH_SIZE` | Stapelverarbeitung |
| `AWA_TELEMETRY_PAYLOADS` = `true` | Das Deployment entscheidet sich für Payloads (26.6) |

Anders als ein OpenTelemetry-SDK sendet ein Host nichts an einen Standard-Endpunkt: Die Aufzeichnung eines Durchlaufs verlässt den Host nur, wenn jemand gesagt hat, wohin sie geht.

### 26.12 Kennzahlen

Spans und Kennzahlen (Abschnitt 21) werden aus derselben Aufzeichnung berechnet und beantworten unterschiedliche Fragen: Ein Trace ist ein Durchlauf oder eine Customer Journey, Schritt für Schritt; eine Kennzahl ist eine Zahl über viele davon in einem Zeitraum. Sie stimmen konstruktionsbedingt überein: `workflow.tool_calls` über einen Zeitraum ist zum Beispiel die Anzahl der `execute_tool`-Spans in den Traces der behaltenen Durchläufe.

Ein Kennzahlenbericht KANN auch als OpenTelemetry-Metriken gesendet werden, als `ExportMetricsServiceRequest` an `/v1/metrics` des Endpunkts. Das ist schlüssig, weil ein Bericht eine Momentaufnahme ist: Jede Kennzahl mit einem Wert wird zu einem Datenpunkt eines **Gauge**, nie eines Counters oder Histogramms, da Kennzahlen über einen Zeitraum neu berechnet und nicht akkumuliert werden. Der Gauge heißt `awa.`, gefolgt von der ID der Kennzahl (`awa.workflow.success_rate`); seine Datenpunkte tragen die Attribute `journey`, `stage`, `workflow` und `activity`, nach Name, genau wie die Labels der OpenMetrics-Bereitstellung (21.6), den Wert als Double, die Zeit `as_of` und, wenn der Zeitraum ein `from` hat, dieses als Startzeit. Die Einheit ist `1` für Verhältnisse, Bewertungen und Anzahlen, `ms` für Dauern, `{token}` für Tokens und die Währung in geschweiften Klammern (`{EUR}`) für Kosten. Ein Metriksystem, das die Punkte eines Namens in Unterstriche umwandelt, zeigt daher die Reihen aus 21.6. `n` wird nicht gesendet; wer es braucht, liest den Bericht.

### 26.13 Außerhalb des Geltungsbereichs

Telemetrie ersetzt nicht das Journal: Nichts in diesem Abschnitt macht einen Trace zu einer Aufzeichnung, aus der ein Durchlauf wiederhergestellt, nachgespielt oder erklärt werden kann. Außerhalb des Geltungsbereichs liegen OTLP über gRPC, Logs, Sampling (eine Implementierung sendet jeden Span jedes Durchlaufs, den sie exportiert; ein Deployment, das weniger will, sampelt in seinem Collector), die Weitergabe des Kontexts in die Aufrufe, die Tools und Modellanbieter tätigen, sowie live aus Spans berechnete Metriken.

### 26.14 Konformität

Die Stufe `telemetry` hat eigene Testfälle, in `spec/conformance/telemetry/` (Anhang A): eine Aufzeichnung und der Trace, der daraus abgeleitet werden muss. Live-Export, Wiederholungen, Fehlschläge, Wiederherstellung und die Umgebung werden durch die eigenen Tests jedes SDK festgelegt, `sdk/typescript/tests/telemetry.test.ts` und `sdk/python/tests/test_telemetry.py`, die außerdem prüfen, dass beide das Beispiel zur Schadenregulierung (`examples/claims-settlement/telemetry/`) identisch exportieren, und Protobuf mit den OpenTelemetry-Proto-Definitionen dekodieren.
## 27. Austausch

Organisationen halten ihre Prozesse bereits in BPMN 2.0, ihre Regeln in DMN und einen Teil ihrer Automatisierung in CNCF Serverless Workflow vor. Dieser Abschnitt legt fest, wie ein AWA-Dokument aus diesen Formaten gelesen und in sie geschrieben wird, was dabei erhalten bleibt und was abgelehnt wird. `docs/interchange.md` vergleicht die Formate und Agenten-Frameworks informativ.

Zwei Regeln gelten für jede Abbildung:

- **Beim Export geht nichts verloren.** Wird ein gültiges AWA-Dokument nach BPMN exportiert (mit DMN daneben) und das Ergebnis wieder importiert, MUSS ein gleiches Dokument zurückkommen: derselbe JSON-Wert, unabhängig von der Reihenfolge der Eigenschaften eines Objekts. Was BPMN und DMN nicht ausdrücken können, wird im Erweiterungs-Namensraum `awa:` aufbewahrt (27.7).
- **Beim Import ändert sich keine Bedeutung.** Ein Importer MUSS ein Konstrukt, dessen Bedeutung AWA nicht ausdrücken kann, ablehnen, statt etwas zu importieren, das sich anders verhält. Die Ablehnung nennt das Element nach Art und Bezeichner und gibt den Grund an. Was weggelassen wird, ohne das Verhalten zu ändern (ein Diagramm, eine Anmerkung), wird als Warnung gemeldet.

Ein Exporter MUSS ein Dokument ablehnen, das nicht gültig ist (4.3). Ein Importer MUSS das, was er erzeugt, so prüfen, wie es ein Prozessor tut (4.3), und MUSS sich weigern, ein Dokument zurückzugeben, das nicht gültig ist.

Nicht im Umfang: die Kollaborationssemantik von BPMN zwischen Pools (Nachrichtenflüsse werden gemeldet und weggelassen, da Nachrichtenereignisse ihre Geschäftsereignisse bereits benennen), BPMN-Choreografien und -Konversationen, DMN-Entscheidungsanforderungsgraphen, Business Knowledge Models und Entscheidungen mit literalen Ausdrücken, FEEL über das hinaus, was 27.10 aufführt, sowie der Import von Serverless Workflow.

### 27.1 Operationen

| Operation | Befehl | Ergebnis |
|---|---|---|
| BPMN importieren | `awa import bpmn <file.bpmn> [--dmn <file.dmn>...]` | Ein AWA-Workflow pro Prozess, danach einer pro eingebettetem Teilprozess. Ohne `--dmn` wird eine gleichnamige DMN-Datei neben der BPMN-Datei gelesen |
| BPMN exportieren | `awa export bpmn <file.awa.json>...` | Ein BPMN-2.0-Dokument mit einem Prozess pro Workflow und, wenn ein Workflow Entscheidungstabellen hat, ein DMN-1.3-Dokument daneben |
| DMN importieren | `awa import dmn <file.dmn>` | Die Entscheidungstabellen als Liste von Entscheidungsknoten `{id, name, description?, decision_table}` |
| DMN exportieren | `awa export dmn <file.awa.json>...` | Die Entscheidungstabellen als DMN-1.3-Dokument |
| Serverless Workflow exportieren | `awa export serverless-workflow <file.awa.json>` | Ein Serverless-Workflow-1.0-Dokument und die Liste dessen, was sich nicht abbilden lässt (27.11) |

Ein Importer liest BPMN 2.0 und DMN 1.1 bis 1.5. Ein Exporter schreibt BPMN 2.0 und DMN 1.3, und seine Ausgabe MUSS von den Referenz-Readern (`bpmn-moddle`, `dmn-moddle`) ohne Warnungen gelesen werden. Ein Export nach Serverless Workflow MUSS gegen das Schema von Serverless Workflow 1.0 validieren.

### 27.2 Bezeichner und Namen

Ein Exporter schreibt den BPMN- oder DMN-Bezeichner eines AWA-Objekts als `_`, gefolgt von dessen UUID, da ein XML-Bezeichner nicht mit einer Ziffer beginnen kann. Elemente, die der Exporter hinzufügt, haben Bezeichner aus einem Präfix und der UUID des Knotens, dem sie dienen (`Route_`, `Join_`, `Wait_`, `Timeout_`, `Compensation_`, `Association_`, `Definitions_`, `Collaboration_`, `Participant_`, `LaneSet_`, `IO_`, `DataInput_`, `DataOutput_`, `Message_`, `Signal_`, `Error_` und in DMN `DecisionTable_`, `Input_`, `Output_`, `Rule_`).

Ein Importer leitet den AWA-Bezeichner eines Elements aus dessen Bezeichner ab:

- `_<uuid>` ergibt diese UUID.
- Jeder andere Bezeichner `X` ergibt die namensbasierte UUID (RFC 4122, Version 5) im Namensraum `84c7aa15-559c-5fc6-abf7-39cad8e0d785` (selbst die UUID der Version 5 von `https://awa.io/schema/interchange/1.1` im URL-Namensraum) des Textes `<D>/<X><suffix>`, wobei `<D>` der Bezeichner der BPMN- oder DMN-`definitions` ist (`definitions`, wenn sie keinen haben) und `<suffix>` leer ist, sofern dieser Abschnitt kein Suffix angibt.

Ein Element ohne Namen wird nach seinem Bezeichner benannt. Ein aus BPMN importierter Workflow hat `version` `"1.0.0"` und `awa_version` `"1.1"`. Ein Importer schreibt eine Eigenschaft nur, wenn das Element ihr einen Wert gibt: Er schreibt keine leeren Listen außer `activities` und `edges` und keine Standardwerte außer denen, die dieser Abschnitt nennt.

### 27.3 Prozesse, Lanes und Aktivitäten

| BPMN | AWA |
|---|---|
| `process` (und der `participant`, der ihn benennt) | Ein Workflow. `id`, `name` (der des Prozesses, sonst der des Teilnehmers), `description` aus `documentation` |
| `lane` | Eine Rolle: `id`, `name`, `description` aus `documentation`, `actor_type` aus `awa:actorType`, sonst der Akteurtyp der ersten Aktivität, deren innerste Lane sie ist, sonst `human`. Jede Lane ist eine Rolle, verschachtelte Lanes eingeschlossen; die Rolle einer Aktivität ist ihre innerste Lane |
| Eine Aktivität in keiner Lane | Eine Rolle pro Akteurtyp, bezeichnet mit dem Bezeichner des Prozesses und dem Suffix `#role:<actor_type>`, benannt `Human`, `AI agent`, `Robot` oder `Application` |
| `userTask`, `manualTask`, `task` | Eine Aktivität, `actor_type` `human` |
| `serviceTask`, `scriptTask` | Eine Aktivität, `actor_type` `application`. Ein Skript, dessen `scriptFormat` eine Sprache von `programs` nennt, wird zu einem Programm (`#script`); jedes andere Skript wird zur `procedure` |
| `callActivity` | Eine Aktivität mit `is_expandable: true` und, wenn `calledElement` einen Prozess des Dokuments nennt oder `_<uuid>` ist, `expansion_workflow_id`. `actor_type` `application` |
| `subProcess` (eingebettet) | Eine Aktivität wie bei `callActivity`, deren `expansion_workflow_id` einen aus dem Inhalt des Teilprozesses erzeugten Workflow nennt (`#workflow`), mit `parent_workflow_id` und `expansion_activity_id` |
| `businessRuleTask` | Ein Entscheidungsknoten (27.6) |
| `sendTask`, `receiveTask` | Ein Nachrichtenereignis, das veröffentlicht bzw. wartet (27.5) |
| Dateneingaben und -ausgaben der `ioSpecification`; über Datenassoziationen verbundene Referenzen auf Datenobjekte und Datenspeicher | `inputs` und `outputs` der Aktivität, jeweils mit `name` und `description` |
| `documentation` | `description` |

Das Attribut `awa:actorType` an einem Task oder einer Lane gibt deren Akteurtyp an (`human`, `ai_agent`, `robot` oder `application`) und hat Vorrang. So wird der Task eines KI-Agenten gekennzeichnet. Ein Exporter schreibt User Tasks für `human`-Aktivitäten und Service Tasks für die übrigen, mit `awa:actorType`, wenn dieser vom eigenen Typ des Tasks abweicht; eine Aktivität mit `is_expandable: true` wird zu einer `callActivity`.

### 27.4 Sequenzflüsse und Gateways

Ein Sequenzfluss ist eine Kante: `id`, `source_id`, `target_id`, `label` aus `name`, `condition` aus `conditionExpression` (27.10) und `is_default: true`, wenn seine Quelle ihn als `default` nennt. Kanten behalten die Dokumentreihenfolge der Flüsse, die über das Routing entscheidet (5.4).

| BPMN | AWA |
|---|---|
| Exklusives Gateway mit einem eingehenden Fluss, nach einem Task oder Ereignis ohne Standardfluss, dessen einzigen ausgehenden Fluss (abgesehen vom Timeout eines Wartepunkts) es empfängt | In diesen Knoten eingefaltet: Seine ausgehenden Flüsse verlassen den Knoten, sein Standardfluss ist der Standardfluss des Knotens. AWA-Routing (5.4) ist exklusives Routing. Nach einem Business-Rule-Task siehe 27.6 |
| Zusammenführendes paralleles Gateway, dessen einziger ausgehender Fluss zu einem Task, einem Ereignis oder einem exklusiven oder inklusiven Gateway führt, das nur von ihm aus erreicht wird | In diesen Knoten eingefaltet als `join: "all"` (13.2) |
| Jedes andere exklusive, parallele oder inklusive Gateway | Ein `intermediate`-Ereignis mit der Erweiterungseigenschaft `bpmn:gateway` (`exclusive`, `parallel` oder `inclusive`) und den Flüssen des Gateways. Ein paralleles Gateway mit mehreren eingehenden Flüssen hat `join: "all"`. Bedingungen an den Flüssen eines parallelen Gateways werden mit einer Warnung ignoriert, so wie BPMN sie ignoriert |
| Verzweigendes inklusives Gateway | Wie unten beschrieben kodiert |
| Ereignisbasiertes Gateway | In den Wartepunkt eingefaltet, den es bewacht (27.5) |

**Inklusive Gateways.** BPMN nimmt jeden ausgehenden Fluss eines inklusiven Gateways, dessen Bedingung zutrifft, und der zugehörige Join wartet auf die genommenen Zweige. AWA-Routing nimmt eine bedingte Kante, daher kodiert ein Importer das Gateway `G` wie folgt:

- `G` wird zu einem `intermediate`-Ereignis, das parallel verzweigt. Jeder bedingte Fluss `f` und der Standardfluss verlassen einen **Wächter**: ein `intermediate`-Ereignis (Suffix `#guard:<f>`, benannt `<G>: <f>`), das von `G` über eine unbedingte Kante (`#branch:<f>`) erreicht wird. Vom Wächter aus behält `f` seine Bedingung; die Bedingung des Standardflusses ist die Konjunktion der Negationen der anderen, `!(c1) && !(c2)`. Die Standardkante des Wächters (`#skip:<f>`) überspringt den Zweig.
- Der zugehörige Join `J` ist das erste zusammenführende inklusive Gateway, das jeder Zweig erreicht. Jeder eingehende Fluss von `J` muss von genau einem Zweig aus erreicht werden. Jeder Zweig trifft dann über einen **Sammelpunkt** auf `J`: ein `intermediate`-Ereignis (Suffix `#merge:<f>` an `J`, benannt `<J>: <f>`), das die Flüsse des Zweigs nach `J` und seine Überspringkante empfängt, mit einer Kante nach `J` (`#merged:<f>` an `J`). `J` hat `join: "all"`, und jeder Zweig liefert genau ein Token an ihn.
- Ohne zugehörigen Join endet ein übersprungener Zweig an einem `end`-Ereignis (`#skip-end`, benannt `<G>: no branch`).

Unter den Ereignissen folgen diejenigen, die ein Importer hinzufügt, dem Gateway, zu dem sie gehören: die Sammelpunkte dem Join und die Wächter der Verzweigung, jeweils in der Reihenfolge der ausgehenden Flüsse der Verzweigung, mit dem Überspringende nach dem ersten Wächter. Die Kanten, die er hinzufügt, folgen den übrigen: die Kante jedes Sammelpunkts zum Join, dann für jeden Wächter seine Kante von der Verzweigung und seine Überspringkante.

Ein Fluss ohne Bedingung wird immer genommen; ein inklusives Gateway mit einem solchen Fluss und einem Standardfluss wird abgelehnt, da sein Standardfluss nie genommen werden kann. Ein zusammenführendes inklusives Gateway, das nicht der Join einer solchen Verzweigung ist, wird abgelehnt, ebenso ein Gateway, das zugleich zusammenführt und verzweigt.

**Bedingungen, die Tasks verlassen.** BPMN nimmt jeden bedingten Fluss, der einen Task verlässt und dessen Bedingung zutrifft. Ein Importer akzeptiert höchstens einen bedingten Fluss, der einen Task oder ein Ereignis verlässt, wobei jeder andere dessen Standardfluss ist, und lehnt mehr ab. Ein Exporter schreibt die bedingten Kanten und die Standardkante eines Tasks oder Ereignisses hinter ein exklusives Gateway (`Route_`), das der Importer wieder einfaltet.

### 27.5 Ereignisse

| BPMN | AWA `event_type` | `event_definition` |
|---|---|---|
| Startereignis, ohne Typ | `start` | |
| Startereignis, Nachricht oder Signal | `start` | `name`: der Name der Nachricht bzw. des Signals, sonst deren Bezeichner |
| Startereignis, Timer oder bedingt | `start`, mit einer Warnung: Wann ein Durchlauf startet, entscheidet der Host | |
| Endereignis, ohne Typ | `end` | |
| Endereignis oder auslösendes Zwischenereignis, Nachricht oder Signal | `message` oder `signal` | `name`, `mode: "publish"` |
| Endereignis, Fehler | `error` (reserviert, 13.4: ein Token, das es erreicht, schlägt fehl) | `name`: der Code des Fehlers, sonst sein Name |
| Auslösendes Zwischenereignis, ohne Typ | `intermediate` | |
| Eintretendes Zwischenereignis, Timer mit `timeDuration` | `timer` | `duration` |
| Eintretendes Zwischenereignis, Nachricht oder Signal | `message` oder `signal` | `name`; kein `mode`, was Warten bedeutet (18.3) |
| Eintretendes Zwischenereignis, bedingt | `conditional` (reserviert, 13.4) | `condition`, wenn es eine hat |
| Send Task | `message` | `name` aus `messageRef`, sonst der Name des Tasks; `mode: "publish"` |
| Receive Task | `message` | `name` wie bei einem Send Task |

**Wartepunkte mit Timeout.** Ein ereignisbasiertes Gateway, dessen Ziele ein eintretendes Nachrichten- oder Signalereignis (oder ein Receive Task) und höchstens ein eintretendes Timer-Ereignis sind, die jeweils nur von ihm aus erreicht werden, wird in den Wartepunkt eingefaltet: Die eingehenden Flüsse des Gateways erreichen den Wartepunkt, und der ausgehende Fluss des Timers verlässt den Wartepunkt als `event_definition.timeout_edge_id`, mit der Dauer des Timers als `timeout`. Ein Timer-Grenzereignis, das einen Receive Task unterbricht, bedeutet dasselbe. Ein Exporter schreibt einen Wartepunkt mit `timeout` und `timeout_edge_id` als ereignisbasiertes Gateway (`Wait_`) vor dem eintretenden Ereignis und einem eintretenden Timer-Ereignis (`Timeout_`).

**Kompensation.** Ein Kompensations-Grenzereignis an einer Aktivität, das mit einer anderen Aktivität assoziiert ist, gibt der ersten Aktivität `compensation.activity_id` (13.6). Ein Exporter schreibt `compensation` auf diese Weise und kennzeichnet den Handler mit `isForCompensation`. AWA kompensiert, wenn ein Durchlauf fehlschlägt; eine von einem Ereignis ausgelöste BPMN-Kompensation hat in AWA keine Entsprechung und wird abgelehnt.

### 27.6 Entscheidungen

Ein Business-Rule-Task wird zu einem Entscheidungsknoten: `id`, `name`, `description`. Seine Entscheidung wird durch `awa:decisionRef` benannt oder durch ein Attribut `decisionRef` in einem anderen Namensraum (so wie Camunda es schreibt). Wenn ein dem Importer übergebenes DMN-Dokument diese Entscheidung enthält, ist die `decision_table` des Knotens die Tabelle der Entscheidung (27.9). Andernfalls wird der Knoten von einer externen Decision Engine namens `dmn` entschieden (5.5.4), mit der Entscheidung (sonst der `implementation` des Tasks, sonst seinem Namen) als `ruleset` und einer Option pro ausgehendem Fluss, deren `id` der Bezeichner des Flusses ist, in dem jedes Zeichen außer einem Buchstaben, einer Ziffer, `-` oder `_` durch `_` ersetzt ist, und der Importer gibt eine Warnung aus. `default_output_edge_id` ist der Standardfluss des Tasks oder sein einziger ausgehender Fluss.

Ein Exporter schreibt einen Entscheidungsknoten als Business-Rule-Task, dessen `implementation` auf den Namensraum von DMN 1.3 gesetzt ist und dessen `awa:decisionRef` seine Entscheidung in dem daneben geschriebenen DMN-Dokument benennt. Ein Knoten mit mehreren ausgehenden Kanten leitet über ein exklusives Gateway (`Route_`), dessen Flüsse in der Sprache `https://awa.io/schema/decision-route/1.1` die Regeln und Optionen, die sie wählen, in Worten tragen. Dieser Text ist informativ: Ein Importer liest ihn nie und faltet das Gateway wieder in den Knoten ein. Ein Business-Rule-Task mit mehreren ausgehenden Flüssen und ohne ein solches Gateway wird abgelehnt, da er das Token aufteilen würde.

Ein Business-Rule-Task, auf den ein exklusives Gateway mit Bedingungen folgt, wird nicht eingefaltet: Das Gateway wird zu einem `intermediate`-Ereignis, dessen Bedingungen die Ausgaben der Entscheidung lesen, die in die Daten des Tokens übernommen werden (5.5.3). So verhält sich in BPMN eine DMN-Entscheidung, auf die ein Gateway folgt.

### 27.7 Die Erweiterung `awa:`

Der Namensraum ist `https://awa.io/schema/interchange/1.1`; sein Schema ist `spec/xsd/awa-interchange.xsd`. Er hat zwei Attribute, `awa:actorType` (27.3) und `awa:decisionRef` (27.6), sowie Elemente, die in `extensionElements` stehen und jeweils JSON-Text enthalten:

| Element | Enthält |
|---|---|
| `awa:properties` | Ein JSON-Objekt: Eigenschaften des AWA-Objekts, die das BPMN- oder DMN-Element nicht angibt |
| `awa:outcomeContract`, `awa:verification`, `awa:retry`, `awa:tools`, `awa:contextBindings`, `awa:contexts`, `awa:modelConfig`, `awa:decisionModel`, `awa:decisionEngine`, `awa:sla`, `awa:knowledge` | Den Wert von `outcome_contract`, `verification`, `retry`, `tools`, `context_bindings`, `contexts`, `ai_model_config` (die Modellreferenz einer Rolle), `decision_model`, `decision_engine`, `sla` bzw. `knowledge` |
| `awa:absent` | Eine JSON-Liste von Eigenschaftspfaden, jeder eine Liste von Namen, die das Element angibt, das AWA-Objekt aber nicht hat |
| `awa:envelope` | An einem Prozess: die Eigenschaften eines Dokuments in Envelope-Form (4.1) außer `workflow` |

Zusammen bilden sie das **Residuum** eines AWA-Objekts: das, was ein Importer dem, was die Elemente angeben, hinzufügt oder davon entfernt. Ein Importer liest ein Element nativ, legt dann jedes Erweiterungselement über das Ergebnis (Objekte Schlüssel für Schlüssel, jeder andere Wert ersetzend) und entfernt anschließend jeden Pfad in `awa:absent`. Das Residuum eines Workflows steht an seinem Prozess; das einer Rolle an ihrer Lane; das einer Aktivität, eines Ereignisses oder eines Entscheidungsknotens an dem für sie geschriebenen Element; das einer Kante an ihrem Sequenzfluss; das einer Entscheidungstabelle an ihren Teilen in DMN: der Entscheidung, der Tabelle, jeder Eingabe, Ausgabe und Regel. Wenn die Elemente eine Liste von Knoten, Kanten oder Rollen angeben, die nicht Stück für Stück mit der ursprünglichen übereinstimmt, gehört die ganze Liste zum Residuum des Workflows.

Ein Exporter schreibt das Residuum als Differenz zwischen dem Dokument und dem, was ein Importer allein aus den Elementen liest, sodass eine Eigenschaft nur einmal geschrieben wird. Ein Importer MUSS ein `awa:`-Element ablehnen, das er nicht kennt, sowie eines, dessen Inhalt nicht JSON der erwarteten Form ist.

### 27.8 Was nicht importiert wird

| BPMN-Konstrukt | Grund |
|---|---|
| Komplexes Gateway | Seine Aktivierungsregel hat in AWA keine Entsprechung |
| Transaktion, Abbruchereignisse | AWA kompensiert abgeschlossene Arbeit, wenn ein Durchlauf fehlschlägt (13.6), aber nichts wird atomar zurückgerollt |
| Auslösende Kompensationsereignisse, Ereignis-Teilprozesse | AWA kompensiert, wenn ein Durchlauf fehlschlägt; kein Ereignis startet eine Kompensation oder einen Handler |
| Terminierendes Endereignis | Es beendet jeden Zweig; ein AWA-Endereignis schließt ein Token ab |
| Fehler-, Eskalations-, Nachrichten-, Signal- und bedingte Grenzereignisse; Timer-Grenzereignisse außer an einem Receive Task | AWA hat kein Fehlerrouting (ein Fehler lässt den Durchlauf fehlschlagen, 5.7) und unterbricht keine Aktivität, um einen anderen Weg zu nehmen. Schreiben Sie die Alternative als Bedingung auf das Resultat der Aktivität, als Kompensations-Handler, als Ergebnisvertrag, der an eine Person eskaliert (11.5), oder als Service-Level (Abschnitt 23) |
| Eskalations- und Link-Ereignisse | AWA hat keine Eskalationsereignisse; ein Link ist eine Zeichenhilfe für einen Sequenzfluss |
| Timer mit `timeDate` oder `timeCycle` sowie Dauern mit Jahren oder Monaten | AWA-Timer warten einmal, eine feste Dauer lang (13.5) |
| Schleifen- und Mehrfachinstanz-Aktivitäten | AWA wiederholt Arbeit mit einer Kante zurück zur Aktivität und einer Bedingung |
| Ad-hoc-Teilprozesse, Choreografien | Jede AWA-Aktivität wird über eine Kante erreicht |
| Mehrere Startereignisse in einem Prozess | Ein Durchlauf startet an einem Knoten (5.3) |
| Ereignisbasierte Gateways außer solchen mit einem Wartepunkt und höchstens einem Timer | Ein AWA-Wartepunkt gilt einem Geschäftsereignis, mit optionalem Timeout (18.3) |
| Mehrere bedingte Flüsse, die einen Task verlassen, oder ein Business-Rule-Task mit mehreren ausgehenden Flüssen | BPMN nimmt jeden Fluss, dessen Bedingung zutrifft; AWA nimmt einen |
| FEEL-Bedingungen, die sich in der Sprache von AWA nicht ausdrücken lassen | 27.10 |

Textanmerkungen, Gruppen, Assoziationen außer zur Kompensation, Diagramme und Nachrichtenflüsse werden mit einer Warnung weggelassen, Diagramme ohne Meldung.

### 27.9 DMN-Entscheidungstabellen

| DMN | AWA-Entscheidungstabelle |
|---|---|
| `decision` mit einer `decisionTable` | Ein Entscheidungsknoten: `id`, `name`, `description` |
| `hitPolicy` `UNIQUE` (der Standard), `FIRST`, `PRIORITY`, `ANY`, `COLLECT`, `RULE ORDER` | `unique`, `first`, `priority`, `any`, `collect`, `rule_order` |
| `input`: Text von `inputExpression`, `label`, `typeRef`, `inputValues` | Eingabespalte: `name`, `label`, `type`, `allowed_values` |
| `output`: `name`, `label`, `typeRef`, `outputValues` | Ausgabespalte entsprechend. Eine einzelne Ausgabe ohne Namen wird nach der Entscheidung benannt |
| `typeRef` `string`; `number`, `integer`, `long`, `double`, `decimal`; `boolean`; `date`; `date and time` | `string`; `number`; `boolean`; `date`; `datetime`. Jeder andere Typ wird mit einer Warnung als `string` gelesen |
| `rule`: `description`, Eingabeeinträge, Ausgabeeinträge | Regel: `description`, `input_entries` (27.10), `output_entries` (jeweils ein FEEL-Literal: JSON-Werte sind FEEL-Literale) |

Ein Eingabeausdruck MUSS der Name einer einzelnen Eigenschaft sein (Buchstaben, Ziffern, `_` und Leerzeichen); ein Pfad wie `applicant.age` wird abgelehnt, da eine AWA-Eingabe eine Eigenschaft der Daten des Tokens liest. `PRIORITY` ordnet Regeln nach der Position ihrer Ausgaben in der Werteliste jeder Ausgabe; ein Importer gibt jeder Regel eine `priority`, sodass die Regel, deren Ausgaben zuerst kommen, die höchste hat, und lehnt eine `PRIORITY`-Tabelle ohne Ausgabewerte ab (sofern die Regeln ihre AWA-Prioritäten nicht in `awa:properties` tragen). `OUTPUT ORDER` und `COLLECT` mit Aggregation werden abgelehnt: AWA sortiert Ausgaben weder, noch aggregiert es sie. Entscheidungen, die durch etwas anderes als eine Tabelle getroffen werden, werden mit einer Warnung weggelassen.

Ein Exporter schreibt `output_edge_id` und `priority` einer Regel, die DMN nicht kennt, in die `awa:properties` der Regel. Seine `PRIORITY`-Tabellen behalten dort ihre AWA-Prioritäten: Eine DMN-Engine, die sie ignoriert, ordnet die Regeln stattdessen nach Ausgabewerten.

### 27.10 FEEL

**Unäre Tests.** Ein Eingabeeintrag wird wie folgt zwischen FEEL und den Einträgen von AWA (5.5.1) übersetzt. Ein Importer MUSS jedes andere FEEL mit einer Meldung ablehnen, die den Ausdruck zitiert.

| FEEL | AWA |
|---|---|
| `-`, leer | `-` |
| `null`; `not(null)`, `? != null` | `null`; `not null` |
| Eine Zahl; `"text"`; `true`, `false` | Dasselbe Literal. Text mit einem `"` wird `'text'` geschrieben |
| `date("…")`, `time("…")`, `date and time("…")` | Der Text, als Text verglichen (ISO 8601 ordnet korrekt) |
| `< v`, `<= v`, `> v`, `>= v`, `!= v`; `= v` | Dasselbe; `v` |
| `[a..b]`, `(a..b)`, `]a..b[` und gemischt | `[a..b]`, `(a..b)` und gemischt: `(` und `]…` offen, `[` geschlossen |
| `? < v` und die anderen Vergleiche mit `?` | Wie ohne `?` |
| `contains(?, "s")`, `starts with(?, "s")`, `ends with(?, "s")`, `matches(?, "p")` | `contains("s")`, `starts with "s"`, `ends with "s"`, `matches("p")` |
| `t1, t2` | `t1, t2` |
| `not(t1, t2)` | `not(t1, t2)` |
| Namen, Arithmetik, andere als die obigen Funktionsaufrufe, Listen, Kontexte | Abgelehnt |

In der anderen Richtung hat jeder AWA-Eintrag eine FEEL-Form: Ein bloßes Wort wird in Anführungszeichen gesetzt, `!= v` allein ist `not(v)`, `in (a, b)` ist `a, b`, `not in (a, b)` allein ist `not(a, b)`, und eine Negation innerhalb einer Liste verwendet `?`. Text, der in einer `date`- oder `datetime`-Spalte verglichen wird und ein Datum oder ein Datum mit Uhrzeit nach ISO 8601 ist, wird als `date("…")` bzw. `date and time("…")` geschrieben. Da manche AWA-Einträge mehr als eine FEEL-Form haben und umgekehrt, wird ein Eintrag, dessen Übersetzung nicht identisch zurückgelesen wird, im Residuum der Regel aufbewahrt.

**Bedingungen.** Die Bedingung eines Sequenzflusses in der Sprache `https://awa.io/schema/expression/1.1` ist der Bedingungsausdruck von AWA (Abschnitt 6) und wird als solcher validiert. In jeder anderen Sprache oder ohne Sprachangabe wird sie als FEEL gelesen: Vergleiche eines Eigenschaftspfads mit einem Wert (`=`, `!=`, `<`, `<=`, `>`, `>=`), verbunden durch `and`, `or` und `not(…)`, mit Klammern, eine Eigenschaft allein als Wahrheitswert sowie die Formen, die Tools häufig schreiben (`==`, `===`, `!=`, `<>`, `&&`, `||`, `!`, eine Umhüllung mit `${…}` oder `#{…}`, ein führendes `=`). Ein Vergleich mit einem Namen statt eines Werts, Arithmetik und Funktionsaufrufe werden abgelehnt. Ein FEEL-Vergleich wird nach den Regeln von AWA ausgewertet (6.2). Ein Exporter schreibt eine Bedingung in FEEL, wenn sie nur Vergleiche und `and`, `or` und `not` verwendet, und sonst in der Sprache von AWA.

### 27.11 Export nach Serverless Workflow

Ein Export nach CNCF Serverless Workflow 1.0 bildet ab, was Serverless Workflow ausführen kann, und listet den Rest auf, wobei jeder Eintrag Knoten und Eigenschaft nennt und den Grund angibt. Die Liste ist Teil des Ergebnisses; ein Exporter DARF NICHT eine Eigenschaft weglassen, ohne sie aufzulisten.

| AWA | Serverless Workflow |
|---|---|
| Workflow | `document`: `dsl` `1.0.0`, `namespace` `awa`, `name` aus dem Namen des Workflows, `version`, `title`, `summary`, `metadata.awa_workflow_id` |
| Startereignis mit `event_definition.name` | `schedule.on`: Der Workflow startet bei diesem Ereignis |
| Aktivität | Ein `do` aus einem `emit` von `io.awa.activity.requested` (Subject: der Bezeichner der Aktivität; Daten: Name, Akteurtyp, Rolle, Beschreibung) und einem `listen` auf `io.awa.activity.completed` mit diesem Subject, dessen Daten in die Daten des Workflows übernommen werden. Wer die Aktivität ausführt, beantwortet das Ereignis |
| Aktivität mit `retry` | Dasselbe innerhalb eines `try`, dessen `catch.retry` die anfängliche Verzögerung, exponentielles Backoff und die Anzahl der Versuche enthält |
| Aktivität mit `is_expandable` und `expansion_workflow_id` | `run.workflow` von `awa-<id>`, Version `latest` |
| Timer | `wait` mit der Dauer |
| Nachricht oder Signal, das veröffentlicht | `emit` des Ereignistyps mit den aufgeführten Daten |
| Nachricht oder Signal, das wartet | `listen` auf den Ereignistyp, korreliert über `correlation_key`, mit `timeout.after`. Die Timeout-Kante wird als nicht abgebildet aufgeführt: Ein Wartepunkt, dessen Zeit abläuft, lässt den Workflow fehlschlagen |
| Bedingte Kanten und Standardkante | Ein `switch` mit einem Fall pro bedingter Kante, in ihrer Reihenfolge, und dem Standardfall. AWA-Bedingungen werden zu jq (6.2, außer dass jq Text nicht mit Zahlen vergleicht) |
| Mehrere unbedingte Kanten | Ein `fork` mit einem Zweig pro Kante, `compete: false`, der an dem Knoten mit `join: "all"` fortgesetzt wird, den jeder Zweig erreicht. Zweige, die sich anderswo treffen, werden abgelehnt |
| Entscheidungstabelle, Hit Policy `first` (sowie `unique` und `any`, deren Konflikte als nicht erkannt aufgeführt werden) | Ein `switch` mit einem Fall pro Regel und der Standardkante. Die Ausgaben der Regeln werden als nicht übernommen aufgeführt |
| Andere Hit Policies, externe Engines, Modelle | Ein `raise` eines Fehlers `https://awa.io/errors/decision-not-mapped`, aufgeführt |
| Keine Route | Ein `raise` eines Fehlers `https://awa.io/errors/no-route` |
| Endereignis | `then: end` (`exit` innerhalb eines Zweigs) |
| Fehlerereignis | Ein `raise` |

Rollen, Kontexte, Service-Levels, Analysen, Verifikation, Ergebnisverträge, Tools, Wissen, Kontextbindungen und Kompensation haben in Serverless Workflow keine Entsprechung und werden aufgeführt, wenn sie vorhanden sind.

### 27.12 Konformität

Die Konformitätsstufe `interchange` hat Testfälle in `spec/conformance/interchange/` (Anhang A): BPMN-Dokumente mit den AWA-Workflows, die ein Importer erzeugen muss, DMN-Dokumente mit den Entscheidungstabellen, Dokumente, die ein Importer ablehnen muss, Workflows, die einen Export nach BPMN und zurück überstehen müssen, ein Export nach Serverless Workflow und die FEEL-Übersetzungen aus 27.10. Über die Testfälle hinaus MUSS eine Implementierung dieser Stufe jeden Workflow unter `examples/` verlustfrei über BPMN und DMN hin- und zurückführen.

## 28. Agenten über A2A

Der Akteur einer Aktivität kann ein Agent sein, der anderswo läuft und über das Agent2Agent-Protokoll (A2A) erreicht wird. Die Engine sendet ihm die Arbeit, verfolgt den Task, den er eröffnet, bis zu dessen Ende und behandelt seine Antwort wie das Resultat jedes anderen Akteurs: derselbe Ergebnisvertrag, dieselbe Verifikation, dieselbe Aufzeichnung. Ein Host kann einen Workflow auch anderen Agenten als eigenen A2A-Agenten anbieten.

Dieser Abschnitt folgt der A2A-Spezifikation in Version 1.0, über ihr JSON-RPC-Binding, wie sie von `@a2a-js/sdk` 1.x und `a2a-sdk` 1.x implementiert wird. Jede Anfrage, die die Engine sendet, trägt den Header `A2A-Version: 1.0`. Task-Zustände werden so geschrieben, wie A2A 1.0 sie schreibt, zum Beispiel `TASK_STATE_COMPLETED`.

### 28.1 Das Binding

Eine Rolle oder eine Aktivität benennt einen Agenten in `a2a`:

| Feld | Bedeutung |
|---|---|
| `agent_card` | URL der Agent Card des Agenten. Erforderlich |
| `skill` | Die id des Skills auf der Card, für den die Arbeit bestimmt ist. Wird mit der Nachricht gesendet (28.3) |
| `on_input_required` | `wait` (Standard) oder `fail`: was geschieht, wenn der Agent um eine Eingabe bittet (28.6) |
| `headers` | Header, die mit jeder Anfrage an den Agenten gesendet werden. `{{secret:NAME}}` wird wie in 17.2 ersetzt. Werden nie ins Journal geschrieben |

Das `a2a` einer Aktivität ersetzt das ihrer Rolle. Eine Aktivität, die eines hat oder deren Rolle eines hat, wird von diesem Agenten ausgeführt, unabhängig von ihrem `actor_type`; ein Akteur, den das Deployment für einen Akteurtyp registriert, tritt nicht an seine Stelle. Der `actor_type` behält anderswo seine Bedeutung: Nur ein `ai_agent` wird nach einem abgelehnten Ergebnis mit Feedback erneut versucht (11.3, 7.4). Die `tools` der Aktivität (Abschnitt 17) werden einem entfernten Agenten nicht angeboten.

### 28.2 Den Agenten erreichen

Die Engine liest die Card einmal pro Durchlauf und Agent mit `GET` und verwendet den ersten Eintrag ihrer `supportedInterfaces`, dessen `protocolBinding` `JSONRPC` ist und dessen `protocolVersion` 1.x ist oder fehlt. Eine Card ohne einen solchen Eintrag lässt die Aktivität mit `AGENT_UNSUPPORTED` fehlschlagen.

Für einen Agenten gelten die Berechtigungen des Deployments wie für ein `http`-Tool (17.4): Die URL der Card und die URL der Schnittstelle MUSS jeweils eine `http`- oder `https`-Adresse sein, sonst schlägt die Aktivität mit `VALIDATION_ERROR` fehl; wenn das Deployment Hosts beschränkt, MUSS jeder dieser Hosts und jede Weiterleitung auf seiner Liste stehen, sonst schlägt die Aktivität mit `PERMISSION_DENIED` fehl, bevor irgendetwas an diesen Host gesendet wird; Header werden nicht an einen anderen Origin weitergegeben; Antworten sind in ihrer Größe begrenzt. Ein Deployment KANN Agenten eine eigene Liste von Hosts geben, die dann für sie anstelle der Liste der Tools gilt. `AGENT_UNSUPPORTED` und `PERMISSION_DENIED` werden nie wiederholt.

### 28.3 Die Nachricht

Jeder Versuch (11.3) sendet eine `SendMessage`-Anfrage, deren Nachricht eine neue `messageId`, die Rolle `ROLE_USER` und die folgenden Parts in dieser Reihenfolge hat:

1. Einen `text`-Part: `name`, `description` und `procedure` der Aktivität, soweit vorhanden, durch Leerzeilen getrennt, gefolgt vom korrigierenden Feedback, wenn der Versuch eine Wiederholung mit Feedback ist (7.4, 11.3).
2. Einen `data`-Part mit dem Medientyp `application/json`: die Daten des Durchlaufs, wie die Aktivität sie erhält, ohne die Eigenschaften, deren Namen mit `_` beginnen.
3. Wenn die Aktivität Kontexte erhält (22.2), einen `data`-Part, der sie nach Kontextnamen enthält und dessen `metadata` `{"awa": "contexts"}` ist.

`metadata.awa` der Nachricht enthält `run_id`, `activity_id`, den Namen der Aktivität als `activity`, den Versuch als `attempt`, den Idempotenzschlüssel (10.4) als `idempotency_key` und den `skill`, wenn das Binding einen nennt. Der erste Versuch sendet keine `contextId`; jede spätere Nachricht desselben Besuchs der Aktivität trägt die `contextId`, mit der der Agent geantwortet hat, sodass der Agent eine einzige Konversation sieht.

### 28.4 Den Task verfolgen

Der Agent antwortet mit einer Nachricht oder einem Task.

- Eine Nachricht ist die Antwort des Agenten (28.5).
- Ein Task im Zustand `TASK_STATE_SUBMITTED` oder `TASK_STATE_WORKING` wird verfolgt: Die Engine fragt ihn mit `GetTask` in einem Intervall ab, das das Deployment festlegt (die Referenz ist eine Sekunde), bis sein Zustand ein anderer ist. Eine Engine KANN ihn stattdessen per Streaming verfolgen, wenn die Card angibt, dass der Agent streamt; was sie aufzeichnet und zurückgibt, ist dasselbe. Verstreicht zuerst die längste Wartezeit des Deployments für einen Agenten (die Referenz ist zehn Minuten), sendet die Engine `CancelTask`, und der Versuch schlägt mit `TIMEOUT` fehl. Die `max_duration` eines Ergebnisvertrags (11.4) begrenzt den Versuch wie bei jedem Akteur.

| Der Task endet in | Der Versuch |
|---|---|
| `TASK_STATE_COMPLETED` | Hat die Antwort aus 28.5 |
| `TASK_STATE_INPUT_REQUIRED` | Wartet auf eine Eingabe oder schlägt fehl (28.6) |
| `TASK_STATE_FAILED` | Schlägt mit `AGENT_FAILED` fehl |
| `TASK_STATE_REJECTED` | Schlägt mit `AGENT_REJECTED` fehl |
| `TASK_STATE_CANCELED` | Schlägt mit `AGENT_CANCELED` fehl |
| `TASK_STATE_AUTH_REQUIRED` | Schlägt mit `AGENT_AUTH_REQUIRED` fehl |

Die Meldung jedes Fehlschlags ist der Text der Statusnachricht des Tasks, wenn er eine hat. Ein JSON-RPC-Fehler, ein HTTP-Status, der keinen Erfolg anzeigt, ein Agent, der nicht erreicht werden kann, oder eine Antwort, die nicht dem entspricht, was A2A 1.0 vorgibt, lässt den Versuch mit `AGENT_ERROR` fehlschlagen, mit dem JSON-RPC-Fehlercode oder dem HTTP-Status im Fehler. Diese Fehlschläge werden wie der Fehler jedes Akteurs nach der Wiederholungsrichtlinie der Aktivität wiederholt (10.1); jede Wiederholung sendet eine neue Nachricht.

### 28.5 Die Antwort

Die Ausgabe des Versuchs wird aus den Artefakten des abgeschlossenen Tasks gebildet, in ihrer Reihenfolge, oder, bei einer Nachricht, aus deren Parts als ein Artefakt ohne Namen. Ein abgeschlossener Task ohne Artefakte liefert seine Statusnachricht, falls vorhanden, als ein Artefakt ohne Namen.

Der Wert eines Artefakts ist das `data` seines Parts, wenn es genau einen Part hat und dieser ein `data`-Part ist; der Text seiner Parts, durch Zeilenumbrüche verbunden, wenn jeder Part ein `text`-Part ist; und andernfalls die Liste seiner Parts, wie empfangen. Ist ein Wert ein JSON-Objekt, werden seine Eigenschaften in die Ausgabe übernommen, wobei die Eigenschaft eines späteren Artefakts die gleichnamige eines früheren ersetzt. Jeder andere Wert wird zu der Eigenschaft der Ausgabe, die nach dem `name` des Artefakts benannt ist, oder zu `result`, wenn es keinen hat.

Die Ausgabe wird dann wie das Resultat jedes Akteurs geprüft: zuerst der Ergebnisvertrag (Abschnitt 11), dann die Verifikation (Abschnitt 7). Eine Wiederholung mit Feedback sendet eine neue Nachricht im selben Kontext (28.3).

### 28.6 Wenn der Agent um eine Eingabe bittet

Mit `on_input_required: wait` beendet ein Task in `TASK_STATE_INPUT_REQUIRED` den Versuch ohne Ergebnis, und das Token wartet (5.6): Der Versuch endet mit `token.waiting` statt mit `activity.completed` oder `activity.failed`, wie ein Versuch, der Arbeit an eine Person übergibt. Die Engine schreibt `token.waiting` mit `reason: "agent_input"`, dem `agent`, der `task_id`, der `context_id` und der Statusnachricht des Agenten als `request` ins Journal, gemäß dem Payload-Modus (9.4). Der Status des Durchlaufs ist `waiting_human`: Die Eingabe zu geben ist Sache des Hosts, meist durch eine Person. Das Warten zählt für Service-Levels (23.2) wie das Warten auf eine Person.

Der Host gibt die Eingabe für dieses Token, als Objekt oder als Text. Die Engine schreibt `token.resumed` ins Journal und führt die Aktivität ab einem neuen `activity.started` erneut aus: Dieser Versuch sendet die Eingabe als Nachricht mit `taskId` und `contextId` des Tasks (einen `data`-Part für ein Objekt, einen `text`-Part für Text) und verfolgt den Task wie in 28.4. Die Eingabe ist nicht Teil der Daten des Durchlaufs. Das Ergebnis wird, wenn der Task abgeschlossen ist, wie in 28.5 geprüft.

Mit `on_input_required: fail` schlägt der Versuch mit `AGENT_INPUT_REQUIRED` fehl.

### 28.7 Aufzeichnung

| Ereignis | `data` |
|---|---|
| `agent.message_sent` | `agent` (die URL der Card), `link` (die URL der Schnittstelle oder, wenn nichts gesendet wurde, die der Card), `message_id`, `context_id` und `task_id`, wenn die Nachricht diese fortsetzt, `parts` gemäß dem Payload-Modus und `simulated` in der Simulation |
| `agent.task_updated` | `agent`, `task_id` und `context_id`, wenn es einen Task gibt, `state` (der Zustand des Tasks oder `message` bei einer Antwort als Nachricht), `duration_ms` seit dem Senden der Nachricht und, wenn der Zustand den Versuch beendet, `reply`: die Artefakte, die Statusnachricht oder die Parts der Nachricht, gemäß dem Payload-Modus |

`agent.task_updated` wird für die erste Antwort und für jeden Zustandswechsel aufgezeichnet, der beim Verfolgen des Tasks beobachtet wird; eine Antwort im selben Zustand wie die letzte wird nicht erneut aufgezeichnet. Beide Ereignisse tragen `node_id` und `attempt` und liegen zwischen dem `activity.started` ihres Versuchs und dem Ereignis, das ihn beendet. Die URL der Card wird nie gehasht oder weggelassen, unabhängig vom Payload-Modus; Header erscheinen nie.

In der Simulation gilt: Die Engine DARF NICHT die Card lesen oder irgendetwas senden. Sie zeichnet `agent.message_sent` mit `simulated: true` auf, und der Versuch gibt zurück, was das Deployment für die Aktivität per Skript vorgegeben hat, oder keine Geschäftsdaten.

### 28.8 Ein als A2A-Agent angebotener Workflow

Ein Host KANN einen Workflow anderen Agenten anbieten. Tut er es, MUSS er Folgendes bereitstellen:

- **Die Card** unter `<base>/.well-known/agent-card.json`, wobei `<base>` die Adresse ist, unter der er den Workflow bereitstellt, und zusätzlich unter `/.well-known/agent-card.json`, wenn er nur einen Workflow anbietet. Die Card gibt `name`, `description` und `version` des Workflows an; einen Eintrag in `supportedInterfaces`, `{"url": <base>, "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}`; `capabilities` mit `streaming` und `pushNotifications` auf false; `defaultInputModes` `application/json` und `text/plain`; `defaultOutputModes` `application/json`; und einen Skill, dessen `id` die id des Workflows ist. Wenn der Host Authentifizierung verlangt, gibt die Card in `securitySchemes` und `securityRequirements` an, wie. Die Card selbst erfordert keine.
- **`SendMessage`**, das einen Durchlauf des Workflows startet. Die Eingabe des Durchlaufs besteht aus den Eigenschaften der `data`-Parts der Nachricht, die Objekte sind, in ihrer Reihenfolge zusammengeführt, sowie dem Text ihrer `text`-Parts, durch Zeilenumbrüche verbunden, als `text`. Die id des Tasks ist die id des Durchlaufs; seine `contextId` ist die der Nachricht oder eine neue. Sofern `configuration.returnImmediately` der Anfrage nicht true ist, antwortet der Host, sobald der Durchlauf geendet hat oder wartet; andernfalls sofort.
- **`GetTask`**, das mit dem Task in seinem aktuellen Stand antwortet, und **`CancelTask`**, das den Durchlauf abbricht (5.8) und mit dem Task antwortet.

Der Zustand des Tasks folgt dem Status des Durchlaufs: `running`, `waiting_human` und `waiting_event` sind `TASK_STATE_WORKING`, da das, worauf der Durchlauf wartet, Sache des Hosts ist; `completed` ist `TASK_STATE_COMPLETED`, mit einem Artefakt namens `output`, dessen einziger `data`-Part die Ausgabe des Durchlaufs ist: die zusammengeführten Daten seiner abgeschlossenen Tokens, ohne die Eigenschaften, deren Namen mit `_` beginnen, und ohne die eigenen Aufzeichnungen der Engine über die Ausgabe jeder Aktivität und jede Entscheidung (`activities`, `decisions`); `failed` ist `TASK_STATE_FAILED`, mit dem Fehler als Statusnachricht; `cancelled` ist `TASK_STATE_CANCELED`.

Eine Anfrage zu einem Task, den der Host nicht kennt, wird mit dem Fehler `-32001` beantwortet; das Abbrechen eines bereits beendeten Tasks mit `-32002`; eine Nachricht, die einen bestehenden Task fortsetzt, sowie jede andere A2A-Methode mit `-32004`, da ein Durchlauf über A2A keine weitere Eingabe annimmt; eine unbekannte Methode mit `-32601`; eine Anfrage, deren `A2A-Version` nicht 1.x ist, mit `-32009`. Der Durchlauf wird unter den eigenen Berechtigungen des Hosts ausgeführt: Ein Aufrufer erhält keine Möglichkeit, einen Host zu erreichen oder ein Programm auszuführen, das das Deployment nicht erlaubt hat.

### 28.9 Nicht im Umfang

Streaming und Push-Benachrichtigungen auf der bereitstellenden Seite; die Bindings HTTP+JSON und gRPC von A2A; erweiterte und signierte Agent Cards; das Ausführen einer Authentifizierungsanforderung eines Agenten (`TASK_STATE_AUTH_REQUIRED` lässt den Versuch fehlschlagen); das Abrufen des Inhalts von `url`- und `raw`-Parts, die wie empfangen weitergegeben werden; A2A-Versionen vor 1.0.

### 28.10 Konformität

Die Konformitätsstufe `a2a` umfasst 28.1 bis 28.7. Ihre Testfälle sind Ausführungsfälle (Anhang A) mit per Skript vorgegebenen Agenten: Der Testfall gibt die Card und die Antworten jedes Agenten an, und der Runner tritt an die Stelle des Agenten. Das Bereitstellen eines Workflows (28.8) ist durch `sdk/typescript/tests/protocols_a2a.test.ts` und `sdk/python/tests/test_protocols_a2a.py` festgelegt, in denen der Client jedes SDK den Host des jeweils anderen SDK aufruft.

## 29. Hosts mit gemeinsamem Speicher

Ein Host von Customer Journeys hält seinen Zustand dauerhaft (19.10). Ein einzelner Host ist ein Single Point of Failure und leistet nur so viel Arbeit wie eine Maschine. Dieser Abschnitt erlaubt es mehreren Hosts, in mehreren Prozessen oder auf mehreren Maschinen, ihren Zustand in einem **gemeinsamen Speicher** zu halten und beliebige Arbeit zu übernehmen, mit demselben Ergebnis, das ein einzelner Host erzielen würde.

**Die Garantie.** Das Ergebnis der Operationen aller Hosts auf einem gemeinsamen Speicher ist das Ergebnis einer Reihenfolge, in der sie nacheinander auf einem einzigen Host ausgeführt worden wären. Insbesondere wird kein Ereignis zweimal angenommen, geht kein einmal angenommenes Ereignis verloren, hat ein Subjekt nie zwei aktive Instanzen einer Customer Journey, ist jedes Journal eines Durchlaufs und jede Aufzeichnung einer Customer Journey lückenlos ab 1 nummeriert, gleich welcher Host welchen Teil geschrieben hat, und gilt die kausale Reihenfolge aus 19.5 für jedes Subjekt.

### 29.1 Der Speicher-Vertrag

Eine **Operation** ist eine Sache, die ein Host für die Außenwelt tut, mit allem, was sie bewirkt (19.5): ein Geschäftsereignis annehmen, Zeit vergehen lassen, die Aufgabe einer Person abschließen, einen Durchlauf starten.

Was ein Speicher hält (19.10: Instanzen von Customer Journeys mit ihren Aufzeichnungen, Zustände der Durchläufe und die Instanz, zu der jeder gehört, Journale der Durchläufe, IDs angenommener Ereignisse, die von Durchläufen veröffentlichten, noch nicht angenommenen Ereignisse), ist in **Partitionen** unterteilt. Jede Instanz und jeder Durchlauf gehört zu genau einer:

| Partition | Was sie enthält |
|---|---|
| `subject:<key>` | Jede Instanz einer Customer Journey, deren Subjektschlüssel (19.1) dieser Text ist, gleich welche Customer Journey, und jeden Durchlauf, der für eine von ihnen gestartet wurde |
| `run:<run id>` | Einen Durchlauf, der zu keiner Customer Journey gehört |

Der Subjektschlüssel wird von jedem Host auf dieselbe Weise als Text geschrieben: eine ganze Zahl ohne Nachkommastellen, `true` oder `false`, `null`, und alles andere so, wie es geschrieben ist.

Ein Speicher MUSS jeder Operation Folgendes gewährleisten:

1. **Eine Einheit.** Was die Operation ändert (Instanzen und ihre Aufzeichnungen, Zustände von Durchläufen, Journal-Ereignisse, IDs angenommener Ereignisse, nicht angenommene veröffentlichte Ereignisse), wird vollständig gespeichert oder gar nicht. Ein Speicher, dessen Einheit nicht atomar ist, MUSS zumindest nie ein Journal speichern, das hinter dem Zustand zurückliegt, der darauf verweist (19.10).
2. **Halten.** Eine Operation hält eine Partition, bevor sie sie liest, und so lange, bis das, was sie geändert hat, gespeichert oder verworfen ist. Keine andere Operation liest eine Partition, die eine andere hält, um sie zu ändern, oder ändert sie. Was eine Operation von einer Partition liest, die sie hält, ist der zuletzt gespeicherte Stand. Eine Operation KANN gleichzeitig mit einer anderen laufen, mit der sie keine Partition gemeinsam hält, auf einem Host oder auf mehreren.
3. **Einmalige Annahme.** Die Aufzeichnung einer Ereignis-ID als angenommen ist Teil der Einheit der Operation. Eine ID, die bereits aufgezeichnet ist oder gerade von einer anderen Operation aufgezeichnet wird, wird nicht erneut angenommen: Die zweite Operation wartet auf die erste, und wenn die erste gespeichert wird, wird das Ereignis abgelehnt.
4. **Auffinden.** Der Speicher findet die Durchläufe, die auf ein Ereignis eines bestimmten Typs warten, samt dem, worauf jeder wartet, und seiner Korrelation (18.3), sowie die Partitionen, in denen die Zeit zu oder vor einem bestimmten Zeitpunkt wirkt: die Frist eines Wartepunkts (18.3), das Limit einer Phase (19.2), an ein Service-Level gebundene Arbeit (23.2).
5. **Reihenfolge der Wartepunkte.** Eine Operation, die ein Ereignis annimmt, und eine Operation, die einen Durchlauf speichert, der neu auf ein Ereignis wartet, das die erste erreichen könnte, sind geordnet: Entweder sucht die erste nicht nach wartenden Durchläufen, solange die zweite nicht gespeichert ist, oder die zweite speichert ihren Wartepunkt nicht, während die erste sucht. Beide benennen den Wartepunkt durch seinen **Warteschlüssel**: `wait:<type>` oder, für einen korrelierten Wartepunkt, `wait:<type>:<correlation key>=<correlation value>`, wobei der Wert so geschrieben wird wie ein Subjektschlüssel. Ein Ereignis sucht unter `wait:<type>` und unter dem Schlüssel jeder Korrelation, die die registrierten Workflows für seinen Typ verwenden.
6. **Freigabe.** Wenn ein Host während einer Operation anhält, abstürzt oder den Speicher verliert, wird die Operation verworfen, und die Partitionen, die sie hielt, werden sofort oder innerhalb einer begrenzten Zeit freigegeben. Ein Host, der Partitionen hält und von dem länger als seine **Lease** nichts zu hören ist, verliert seine Operation auf dieselbe Weise.
7. **Versionen.** Jede Instanz und jeder Durchlauf wird mit einer Version gespeichert. Beim Zurückschreiben wird die gelesene Version angegeben; der Speicher weist das Schreiben ab, wenn eine andere Operation sie zwischenzeitlich geändert hat, und die Operation wird verworfen.

Ein Host auf einem gemeinsamen Speicher MUSS in jeder Operation:

- um ein Ereignis anzunehmen: seine ID aufzeichnen (Punkt 3); die Subjekt-Partition jeder Customer Journey halten, die das Ereignis betrifft (19.5); seine Warteschlüssel geteilt halten (Punkt 5); jede Partition mit einem Durchlauf halten, der auf den Typ des Ereignisses mit einer Korrelation wartet, zu der das Ereignis passt, und dabei erneut fragen, bis keine neue Partition mehr hinzukommt; dann wie in 19.5 beschrieben verfahren. Ereignisse, die die Durchläufe der Operation veröffentlichen, werden in derselben Operation angenommen (19.5), wobei jedes der Reihe nach hält, was es braucht;
- um Zeit vergehen zu lassen: die Partitionen halten, in denen die Zeit bis jetzt wirkt und die keine andere Operation hält, und auf sie einwirken. Er KANN eine Partition, die eine andere Operation hält, einem späteren Tick überlassen: Was fällig ist, bleibt fällig, bis ein Tick darauf einwirkt;
- um die Aufgabe einer Person abzuschließen: die Partition des Durchlaufs halten;
- Partitionen, von denen er gleichzeitig weiß, in einer festen Reihenfolge halten (die Referenz-Hosts sortieren ihre Namen), sodass zwei Operationen selten aufeinander warten;
- nur mit dem arbeiten, was er in dieser Operation unter seinem Halten geladen hat, nie mit einer aus einer früheren Operation aufbewahrten Kopie, und nichts außerhalb der Partitionen ändern, die er hält;
- bevor er einen Durchlauf speichert, der neu auf ein Ereignis wartet, den Schlüssel dieses Wartepunkts exklusiv halten (Punkt 5);
- eine Operation, die der Speicher verworfen hat, weil sie mit einer anderen kollidierte (eine abgewiesene Version, zwei Operationen, die jeweils auf die andere warten), von vorn beginnen und jeden anderen Fehlschlag seinem Aufrufer melden, ohne etwas zu speichern;
- seinem Aufrufer erst dann mitteilen, dass ein Ereignis angenommen wurde, wenn die Operation gespeichert ist. Ein Ereignis, dessen Operation verworfen wurde, wurde nicht angenommen: Sein Produzent gibt es erneut, an einen beliebigen Host, und Punkt 3 macht das sicher.

Aktivitäten werden weiterhin mindestens einmal ausgeführt (10.3): Eine von vorn begonnene Operation oder eine, deren Host angehalten hat, führt die Aktivitäten, die sie bereits ausgeführt hatte, erneut aus. Durchläufe, die vor der Operation existierten, tun dies unter denselben Idempotenzschlüsseln (10.4); Durchläufe, die die Operation gestartet hat, werden unter neuen Durchlauf-IDs erneut gestartet, da die ersten nie gespeichert wurden.

### 29.2 Hosts auf einem Speicher

- Jeder Host auf einem Speicher MUSS dieselben Workflows und Customer Journeys registrieren. Der Speicher hält ihre Dokumente, sodass jeder Host sie daraus registrieren kann. Ein Host MUSS sich weigern, auf einem Speicher zu starten, der einen noch nicht abgeschlossenen Durchlauf oder eine Instanz hält, die eine Definition benötigt, die er nicht registriert hat (19.10; für einen Durchlauf die Version seines Workflows, auf der er läuft, 25.1), und MUSS eine Operation, die einen solchen Durchlauf oder eine solche Instanz laden würde, ablehnen, ohne etwas zu speichern.
- Ein Durchlauf, den ein Host lädt, wird dort übernommen, wo er gespeichert wurde, und sein Journal wird mit der nächsten `seq` fortgesetzt. Ein im Ruhezustand gespeicherter Durchlauf, der auf eine Person, ein Ereignis oder die Zeit wartet, wurde nicht unterbrochen: Er wird nicht wiederaufgenommen, und es wird kein `run.resumed` aufgezeichnet. Ein mitten in einer Aktivität gespeicherter Durchlauf (eine Operation, die an ihrem Schrittlimit anhielt, oder ein Speicher, dessen Einheit nicht atomar ist) wird beim nächsten Tick fortgesetzt, mit `run.resumed` (10.3).
- Was ein Host außerhalb einer Operation liest (Auflistungen, Analysen, Exporte, Kennzahlen), ist das, was der Speicher zum Zeitpunkt des Lesens hielt, und kann von einem anderen Host bereits überholt sein.
- Die Regel aus 19.10 (ein Host DARF NICHT gleichzeitig mit einem anderen vom selben gespeicherten Zustand aus arbeiten) gilt für Speicher, die 29.1 nicht erfüllen, etwa ein Laufzeitverzeichnis. Ein Speicher, der 29.1 erfüllt, KANN von beliebig vielen Hosts geöffnet werden.

### 29.3 Zwei Implementierungen des Vertrags

| | Laufzeitverzeichnis (19.10) | PostgreSQL-Speicher (29.4) |
|---|---|---|
| Partitionen | Eine: das ganze Verzeichnis | Eine pro Subjekt und eine pro Durchlauf außerhalb einer Customer Journey |
| Halten | `runtime.lock`, von einem Host für seine ganze Lebensdauer gehalten | Transaktionsgebundene Advisory Locks auf `awa:<partition>` |
| Eine Einheit | Journale werden angehängt, dann wird `runtime.json` atomar ersetzt | Eine Transaktion |
| Einmalige Annahme | Die IDs in `runtime.json` | Der Primärschlüssel von `awa_runtime.business_events` |
| Auffinden | Jeder Durchlauf und jede Instanz ist im Speicher | Spalten `waits_for`, `waits` und `due_at` |
| Reihenfolge der Wartepunkte | Ein Host hält jeden Wartepunkt | Advisory Locks auf `awa:<wait key>`, geteilt zum Suchen und exklusiv zum Speichern eines neuen Wartepunkts |
| Freigabe | Die Sperre nennt ihren Prozess und wird übernommen, sobald dieser Prozess nicht mehr existiert | Die Datenbank beendet die Sitzung eines Hosts, der nicht mehr existiert; die Lease ist das Idle-Transaction-Timeout der Sitzung |
| Versionen | Nicht nötig: Es gibt nur einen Host | Spalte `version`, zurückgeschrieben mit `WHERE version` gleich der gelesenen |
| Mehrere Hosts | Nein | Ja |

### 29.4 Der PostgreSQL-Speicher

Die Tabellen sind die des Abschnitts „Runtime store“ von `spec/ddl/awa.postgresql.sql`, im Schema `awa_runtime`. Ein Speicher legt sie selbst durch Migrationen an, die in `awa_runtime.migrations` zusammen mit dem Host aufgezeichnet werden, der sie angewendet hat; Hosts, die gemeinsam starten, wenden jede Migration untereinander nur einmal an. Eine Implementierung MUSS sich weigern, einen Speicher zu öffnen, der über das hinaus migriert ist, was sie kennt.

| Tabelle | Hält |
|---|---|
| `definitions` | Die Dokumente der Workflows und Customer Journeys vollständig: jede Version eines Workflows, mit `kind`, `id` und `version` als Schlüssel (25.1), und eine Customer Journey einmal, mit leerer `version` |
| `business_events` | Jedes angenommene Ereignis, mit seiner ID als Schlüssel, samt dem Host, der es angenommen hat |
| `journey_instances` | Jede Instanz vollständig (`document`, 19.4), ihre Partition, `version` und `due_at`, wenn ihre Phase ihr Limit überdauern kann |
| `journey_events` | Die Aufzeichnung jeder Instanz, eine Zeile pro Ereignis der Customer Journey |
| `runs` | Den Zustand jedes Durchlaufs (`checkpoint`, 10.3), seine nicht angenommenen veröffentlichten Ereignisse (`outbox`), seine Partition, `version`, die Ereignistypen, auf die er wartet (`waits_for`), mit ihren Korrelationen (`waits`), und `due_at` |
| `journal_events` | Das Journal jedes Durchlaufs (Abschnitt 9), eine Zeile pro Ereignis, mit Durchlauf und `seq` als Schlüssel |

Eine Operation ist eine Transaktion auf der Isolationsstufe Read Committed. Eine Partition wird mit `pg_advisory_xact_lock(hashtextextended('awa:' || partition, 0))` gehalten, eine fällige Partition mit `pg_try_advisory_xact_lock` übernommen, ein Warteschlüssel mit `pg_advisory_xact_lock_shared` oder `pg_advisory_xact_lock` gehalten. Die Lease ist das `idle_in_transaction_session_timeout` der Sitzung, fünf Minuten, sofern nicht anders konfiguriert: länger, als eine einzelne Aktivität dauern sollte, da ein Host, der auf eine Aktivität wartet, gegenüber der Datenbank schweigt. Text ist UTF-8.

Die Referenz-Hosts benennen den Speicher über eine URL, `postgres://…`, angegeben als Option `--store` von `awa serve` und den Befehlen `awa journey` oder in der Umgebungsvariablen `AWA_RUNTIME_STORE`. Es ist nicht `AWA_DATABASE_URL`, die die Datenbank der Aufgaben für Personen benennt.

### 29.5 Implementierungen, die einen Speicher teilen

Ein Speicher hält die Formen, die diese Spezifikation definiert: Instanzen wie in 19.4, Journal-Ereignisse wie in Abschnitt 9, Geschäftsereignisse in der Form aus 18.1, Dokumente so, wie sie geschrieben wurden. Der Zustand eines Durchlaufs ist der Checkpoint aus 10.3, dessen `metadata` diese Spezifikation teilweise den Implementierungen überlässt. Ein Host einer Implementierung KANN einen Speicher mit Hosts einer anderen Implementierung teilen, wenn sie gegenseitig ihre Durchlaufzustände lesen und schreiben und Subjektschlüssel, Korrelationswerte und Warteschlüssel auf dieselbe Weise als Text schreiben (29.1). Ein Host DARF NICHT einen Speicher mit Hosts einer Implementierung teilen, bei der das nicht der Fall ist: Jeder würde Durchläufe übernehmen, die er nicht getreu fortsetzen kann.

Die SDKs für TypeScript und Python teilen Speicher: Sie führen dieselben Migrationen aus, halten dieselben Formen und werden gemeinsam auf einem Speicher getestet, wobei jedes Durchläufe übernimmt, die das andere begonnen hat.

### 29.6 Nicht im Umfang

- Wie Ereignisse die Hosts erreichen: Jedem Host kann jedes Ereignis übergeben werden, durch eine Queue, einen Load Balancer oder eine Person. Ein Ereignis nach einem Fehlschlag erneut zu übergeben, ist Sache des Produzenten.
- Die Arbeit an einem Subjekt erfolgt Operation für Operation. Hosts teilen sich die Arbeit über Subjekte hinweg, nicht innerhalb eines Subjekts.
- Aktivitäten laufen mindestens einmal (29.1); Nebenwirkungen außerhalb des Speichers werden durch Idempotenzschlüssel (10.4) sicher gemacht, nicht durch den Speicher.
- Die Verfügbarkeit der Datenbank selbst: Replikation, Failover und Backups.
- Das Überführen eines Laufzeitverzeichnisses in einen gemeinsamen Speicher.
- Uhren: Es wird angenommen, dass die Hosts hinreichend genau in der Zeit übereinstimmen. Eine Frist wird beim ersten Tick zu oder nach ihrem Zeitpunkt wirksam, auf welchem Host auch immer dieser Tick stattfindet.

### 29.7 Konformität

Die Konformitätsstufe `shared_store` hat eigene Testfälle in `spec/conformance/shared-store/` (Anhang A): Szenarien, die mehrere Hosts gegen einen Speicher durchspielen, mit Angaben dazu, welcher Host welches Ereignis übernimmt, welche Ereignisse im selben Moment eintreffen und wann ein Host anhält. Eine Implementierung beansprucht diese Stufe nur mit einem Speicher, den mehrere Hosts teilen können, und führt die Testfälle gegen ihn aus.

## 30. Identität und Autorisierung

Eine Rolle sagt, welche Art von Akteur eine Aktivität ausführt (8.2). Sie sagt nicht, wer. Dieser Abschnitt sagt, wer: wer einen Durchlauf gestartet hat, welcher Agent eine Aktivität ausgeführt hat, welche Person eine Aufgabe abgeschlossen hat. Er legt fest, wie ein Host sie kennt, wie ein Deployment entscheidet, ob sie handeln dürfen, wo die Engine nachfragt und was sie aufzeichnet, sodass ein Durchlauf zeigen kann, wer was getan hat und wem etwas verweigert wurde.

Die Entscheidung liegt beim Deployment, in einer deklarativen Richtlinie, die jede Implementierung gleich auswertet. Ein Deployment, das eine eigene Policy Engine betreibt, kann diese anschließen (30.7); die eingebaute Richtlinie ist die Referenz.

### 30.1 Principals

Ein **Principal** ist, wer handelt: eine Person, ein KI-Agent, ein Roboter, eine Anwendung oder ein Dienst.

| Feld | Bedeutung |
|---|---|
| `id` | Identifiziert den Principal innerhalb des Deployments. Erforderlich |
| `kind` | `person`, `ai_agent`, `robot`, `application` oder `service`. Erforderlich |
| `name` | Für Menschen lesbar |
| `attributes` | Ein Objekt, das eine Richtlinie prüft: per Konvention `roles` und `groups` (Listen von Texten) sowie alles andere, etwa `clearance` oder `department` |

Ein Host lernt Principals auf drei Wegen kennen.

**Aus der authentifizierten Anfrage**, für Personen, die Aufgaben abschließen, und für Aufrufer, die Durchläufe starten, Ereignisse veröffentlichen oder Journale lesen. Eine durch ein JWT authentifizierte Anfrage ist der Principal, dessen `id` der Claim `sub` ist; dessen `kind` der Claim `kind` ist, wenn dieser eine der fünf Arten ist, und sonst `person`; dessen `name` der Claim `name` ist; dessen Attribut `roles` die Vereinigung der Claims `roles` (eine Liste) und `role` (ein Wert) ist; und dessen übrige Attribute die übrigen Claims sind, mit Ausnahme der registrierten Claims `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` und `jti`. Eine durch einen API-Schlüssel authentifizierte Anfrage ist der Principal, den der Host dem Schlüssel zuordnet; die Referenzserver machen daraus `{"id": <the key's user>, "kind": "application", "attributes": {"roles": [<its role>], "permissions": [...]}}`. Eine nicht authentifizierte Anfrage, wo der Host keine Authentifizierung verlangt, ist der Principal `{"id": "anonymous", "kind": "application"}`.

**Aus dem Deployment**, für die Agenten, Roboter und Anwendungen, die Aktivitäten ausführen, und für über A2A erreichte Agenten (Abschnitt 28). Die `principals` des Abschnitts `authorization` des Deployments (30.2) sind Identitäten:

| Feld | Bedeutung |
|---|---|
| `id`, `kind`, `name`, `attributes` | Wie oben |
| `acts_for` | `activities` und `roles`, jeweils nach id oder Name; `actor_types`; `agents`, nach URL der Agent Card |
| `credentials` | Header, die mit den Anfragen der Identität gesendet werden. In ihren Werten wird `{{secret:NAME}}` wie in 17.2 ersetzt |

Der Principal, der eine Aktivität ausführt, deren Akteur keine Person ist, ist die erste Identität in der Reihenfolge der Liste, die für die Aktivität handelt; andernfalls die erste, die für ihren Agenten über A2A handelt; dann die erste für ihre Rolle; dann die erste für ihren Akteurtyp. Gibt es keine, ist es der Principal `{"id": <the agent card URL>, "kind": "ai_agent"}` für einen Agenten über A2A und sonst `{"id": "<actor_type>:<role_id>", "kind": <the kind of the actor type>}`, ohne Attribute: `human` ist `person`, und die übrigen Akteurtypen sind die gleichnamigen Arten.

Die `credentials` einer Identität werden mit ihren `http`-Tool-Aufrufen (17.2) und mit jeder Anfrage an ihren Agenten über A2A (28.1) gesendet. Header-Namen werden ohne Berücksichtigung der Groß- und Kleinschreibung verglichen, und Anmeldedaten ersetzen einen gleichnamigen Header, den das Workflow-Dokument setzt: Wer der Agent ist, bestimmt das Deployment. Die Secrets sind diejenigen, die das Deployment für Tools oder für Agenten bereitstellt. Anmeldedaten werden nie ins Journal geschrieben und nicht mit den Bindings `jsonrpc`, `command`, `mcp` oder `grpc` gesendet.

**Der Host selbst.** Was der Host auf eigene Rechnung tut, ohne zu nennen, wer gefragt hat, tut er als **Host-Principal**: `{"id": "host", "kind": "service"}`, sofern das Deployment nicht einen anderen als `host_principal` benennt. Ein Durchlauf, den eine Customer Journey startet (19.3), wird vom Host gestartet. Ein Programm, das eine Engine einbettet und ohne Principal einen Durchlauf startet oder die Antwort einer Person übergibt, tut dies als Host.

Wenn eine Anfrage einen Principal nur über seine id benennt, etwa wenn eine Aufgabe jemandem zugewiesen wird, ist der Principal der Eintrag des Deployments zu dieser id, mit seinen Attributen, oder andernfalls eine `person` mit dieser id ohne Attribute.

### 30.2 Die Richtlinie

Die Richtlinie ist Teil des Deployments, in dessen Abschnitt `authorization`, neben dem, was das Deployment Tools und Agenten zu erreichen erlaubt (17.4, 28.2):

| Feld | Bedeutung |
|---|---|
| `principals` | Die Identitäten aus 30.1 |
| `policy` | `rules`, `separation_of_duties` und `four_eyes` |
| `classifications` | Die Datenklassifizierung von Workflows und Aktivitäten, nach id oder Name |
| `record_allows` | `true`, um zugelassene Entscheidungen ebenso wie Ablehnungen ins Journal zu schreiben (30.6). Standard `false` |
| `host_principal` | Der Host-Principal (30.1) |

Ein Workflow-Dokument trägt keine Richtlinie. Wer in einem Workflow handeln darf, entscheidet die Organisation, die ihn bereitstellt; diese Entscheidung ändert sich, ohne dass sich der Workflow ändert, und unterscheidet sich zwischen Deployments desselben Workflows. Eine Richtlinie im Dokument wäre eine zweite Stelle, die zu prüfen ist und die jeder ändern könnte, der den Workflow bearbeitet. Eine Richtlinie benennt Aktivitäten und Rollen nach id oder Name, sodass sie sich so liest wie der Workflow.

Eine **Regel** hat:

| Feld | Bedeutung |
|---|---|
| `id` | Eindeutig innerhalb der Richtlinie, über Regeln, Funktionstrennungen und Vier-Augen-Regeln hinweg |
| `effect` | `allow` oder `deny` |
| `actions` | Die Aktionen, die sie betrifft, oder `["*"]` für jede Aktion |
| `subject` | Welche Principals sie betrifft. Fehlt das Feld: alle |
| `resource` | Welche Ressourcen sie betrifft. Fehlt das Feld: alle |
| `condition` | Ein Bedingungsausdruck (Abschnitt 6). Fehlt das Feld: wahr |

Die **Aktionen** sind fest vorgegeben:

| Aktion | Ausgeführt, wenn |
|---|---|
| `start_run` | ein Durchlauf gestartet wird |
| `perform_activity` | ein Agent, ein Roboter oder eine Anwendung eine Aktivität ausführt |
| `reach_agent` | die Engine die Arbeit einer Aktivität an einen Agenten über A2A sendet |
| `call_tool` | ein Akteur ein Tool aufruft |
| `claim_task` | eine Aufgabe einem Principal zugewiesen wird, der sie dann hält |
| `assign_task` | ein Principal eine Aufgabe einem anderen zuweist |
| `complete_task` | eine Person eine Aufgabe abschließt oder zurückweist |
| `approve` | eine Person eine Aufgabe unter einer Vier-Augen-Regel genehmigt |
| `answer_agent` | jemand die Eingabe gibt, um die ein Agent über A2A gebeten hat (28.6) |
| `publish_event` | jemand dem Host ein Geschäftsereignis übergibt (18) |
| `read_journal` | jemand das Journal eines Durchlaufs liest |
| `cancel_run` | jemand einen Durchlauf zurückzieht (5.8), wo ein Host das anbietet |
| `migrate_run` | jemand einen Durchlauf auf eine andere Version seines Workflows verschiebt, wo ein Host das anbietet |

Ein `subject` passt auf einen Principal, wenn jedes seiner Felder passt: `ids`, die id des Principals ist aufgeführt; `kinds`, seine Art ist aufgeführt; `roles` und `groups`, einer der Werte seiner Attribute `roles` bzw. `groups` ist aufgeführt; `attributes`, für jeden angegebenen Namen ist das gleichnamige Attribut des Principals, oder einer seiner Werte, wenn es eine Liste ist, gleich dem angegebenen Wert, oder einem der angegebenen Werte, wenn dieser eine Liste ist. Werte werden als JSON-Werte verglichen.

Die **Ressource** einer Aktion ist das, worauf sie angewendet wird: `workflow_id` und `workflow_name`; für eine Aktivität `activity_id`, `activity_name`, `role_id` und, wenn die Rolle bekannt ist, `role_name`; `classification`, der Eintrag der Aktivität in `classifications`, sonst der ihres Workflows; und, soweit die Aktion sie hat, `run_id`, `tool` und `link` (17.5), `agent` (die URL der Card), `task_id` und `event_type`. Die `resource` einer Regel passt, wenn jedes ihrer Felder passt: `workflows`, `activities` und `roles` führen eine id oder einen Namen der Ressource auf; `tools`, `agents` und `classifications` führen den Wert der Ressource auf.

Eine `condition` wird gegen ein Objekt mit vier Eigenschaften ausgewertet: `principal` (`id`, `kind`, `name` und `attributes`), `resource`, `run` und `action`. `run` sind die Daten des Durchlaufs dort, wo die Entscheidung getroffen wird: die Daten des Tokens in einem Durchlauf, die Eingabe eines Durchlaufs, der gestartet wird, die Eingaben einer Aufgabe in einer Aufgabenwarteschlange. `principal.attributes.clearance >= 3` und `run.amount < 10000` sind Bedingungen.

Der Abschnitt `authorization` eines Deployments MUSS beim Laden validiert und unter Nennung jedes Problems abgelehnt werden, wenn eine Regel ein unbekanntes Feld oder eine unbekannte Aktion hat, eine Bedingung kein gültiger Ausdruck ist oder eine id zweimal verwendet wird, sowie wenn die übrigen Anforderungen dieses Abschnitts nicht erfüllt sind. Ein Host DARF NICHT mit einem Abschnitt `authorization` starten, den er abgelehnt hat.

### 30.3 Entscheiden

Die Entscheidung über eine Aktion folgt dem Prinzip **deny-overrides mit Standardablehnung**:

1. Eine Regel greift, wenn eine ihrer `actions` die Aktion ist und ihr `subject`, ihre `resource` und ihre `condition` alle passen.
2. Eine Funktionstrennung oder eine Vier-Augen-Regel lehnt ab wie unten beschrieben.
3. Lehnt irgendetwas ab, wird die Aktion abgelehnt, und die Entscheidung nennt das Erste, das abgelehnt hat: in der Reihenfolge von `rules`, dann von `separation_of_duties`, dann von `four_eyes`.
4. Andernfalls, wenn eine Regel zulässt, wird die Aktion zugelassen, und die Entscheidung nennt die erste Regel, die sie zugelassen hat.
5. Andernfalls wird die Aktion abgelehnt, und die Entscheidung nennt keine Regel.

Eine Entscheidung hat `decision` (`allow` oder `deny`), `rule` (ihre id; fehlt, wenn keine Regel entschieden hat), `reason` (`rule`, `no_rule`, `separation_of_duties`, `four_eyes` oder `decider_error`) und eine `message`, deren Wortlaut der Implementierung überlassen ist. Eine Entscheidung hängt nur von der Aktion, dem Principal, der Ressource, den Daten des Durchlaufs und der Aufzeichnung des Durchlaufs ab: Dieselbe Anfrage wird von jeder Implementierung jedes Mal gleich entschieden.

**Funktionstrennung.** Ein Eintrag von `separation_of_duties` hat eine `id`, die `activities` einer Menge (mindestens zwei, nach id oder Name), die `actions`, die er regelt (`perform_activity`, `complete_task` und `approve`, sofern er nicht weniger nennt), und `includes_starter`. Er verweigert eine geregelte Aktion auf einer Aktivität der Menge einem Principal, der im selben Durchlauf eine andere Aktivität der Menge ausgeführt hat; mit `includes_starter: true` auch dem Principal, der den Durchlauf gestartet hat, und dann darf die Menge eine einzige Aktivität nennen. Wer eine Schadensmeldung eingereicht hat, darf sie nicht genehmigen; wer einen Antrag stellt, darf seinen eigenen Antrag nicht genehmigen. Ein Principal hat eine Aktivität ausgeführt, wenn ihr Abschluss ihn nennt (30.6): der Agent, der sie ausgeführt hat, die Person, die ihre Aufgabe abgeschlossen hat, und jeder Genehmigende unter einer Vier-Augen-Regel. Dieselbe Aktivität erneut auszuführen, etwa in einer Schleife, ist kein Verstoß.

**Vier-Augen-Prinzip.** Ein Eintrag von `four_eyes` hat eine `id`, die `activities`, die er abdeckt, und `approvals`, eine ganze Zahl von mindestens 2. Die Antwort einer Person auf die Aufgabe einer abgedeckten Aktivität ist eine **Genehmigung**: Die entschiedene Aktion ist `approve`, nicht `complete_task`. Eine zugelassene Genehmigung wird beim Token aufbewahrt, und das Token wartet weiter, bis `approvals` verschiedene Principals genehmigt haben; die Antwort, die die Anzahl erreicht, schließt die Aktivität ab, deren Ausgabe die Antworten sind, zusammengeführt in der Reihenfolge, in der sie gegeben wurden, wobei die Eigenschaft einer späteren Antwort die einer früheren ersetzt. Eine Genehmigung durch einen Principal, der diese Aufgabe bereits genehmigt hat, wird von der Vier-Augen-Regel abgelehnt. Die bereits erteilten Genehmigungen überstehen einen Checkpoint und eine Wiederherstellung (10.3), wie das Token selbst.

**Ohne Richtlinie.** Wenn der Abschnitt `authorization` des Deployments keine `policy` hat (und keinen anderen Entscheider, 30.7), wird nichts entschieden und nichts abgelehnt. Die Principals aus 30.1 werden dennoch aufgezeichnet (30.6). Hat das Deployment überhaupt keinen Abschnitt `authorization`, gilt nichts aus diesem Abschnitt.

### 30.4 Durchsetzungspunkte

Unter einer Richtlinie MUSS eine Engine wie auch ein Host vor jedem der folgenden Punkte nachfragen und DARF NICHT die Aktion ausführen, wenn die Entscheidung eine Ablehnung ist:

| Punkt | Aktion | Principal | Bei Ablehnung |
|---|---|---|---|
| Ein Durchlauf wird gestartet | `start_run` | Der Aufrufer oder der Host (30.1) | Es wird kein Durchlauf angelegt und nichts ins Journal geschrieben. Der Aufrufer wird mit `FORBIDDEN` abgewiesen |
| Vor dem ersten Versuch jedes Besuchs eines Tokens bei einer Aktivität, deren Akteur keine Person ist, einschließlich des Besuchs, der einem Agenten die erbetene Eingabe gibt (28.6) | `perform_activity` | Die Identität, die sie ausführt (30.1) | Die Aktivität wird nicht gestartet: kein `activity.started`. Das Token schlägt mit `FORBIDDEN` fehl |
| Bevor die Engine die Card eines Agenten über A2A liest oder ihm etwas sendet, nach `perform_activity` | `reach_agent` | Die Identität des Agenten | Es wird nichts gesendet. Das Token schlägt mit `FORBIDDEN` fehl |
| Ein Tool-Aufruf, nach den Berechtigungen des Deployments (17.3, Schritt 3) | `call_tool` | Der Principal, der die Aktivität ausführt | Der Aufruf wird abgewiesen: `tool.failed` mit `invoked: false` und Code `FORBIDDEN`, an den Akteur zurückgegeben. Die Aktivität schlägt dadurch nicht fehl |
| Die Antwort einer Person erreicht den Durchlauf (5.6) | `complete_task` oder, unter einer Vier-Augen-Regel, `approve` | Wer antwortet | Nichts von der Antwort wird angewendet, und das Token wartet weiter. Der Aufrufer wird mit `FORBIDDEN` abgewiesen |
| Eine Aufgabe in einer Aufgabenwarteschlange wird zugewiesen | `claim_task` für den Zugewiesenen; `assign_task` für den Aufrufer, wenn der Aufrufer nicht der Zugewiesene ist | | Die Aufgabe bleibt unverändert. `FORBIDDEN` |
| Eine Aufgabe in einer Aufgabenwarteschlange wird abgeschlossen oder zurückgewiesen | `complete_task` | Der Aufrufer | Die Aufgabe bleibt unverändert. `FORBIDDEN` |
| Die Eingabe für einen Agenten wird gegeben; ein Geschäftsereignis wird veröffentlicht; ein Journal wird gelesen; ein Durchlauf wird abgebrochen oder migriert, wo ein Host das anbietet | `answer_agent`, `publish_event`, `read_journal`, `cancel_run`, `migrate_run` | Der Aufrufer | `FORBIDDEN` |

Ein Kind-Durchlauf (Abschnitt 24) wird nicht als `start_run` entschieden: Ihn zu starten ist die Art, wie sein Eltern-Durchlauf die Aufrufaktivität ausführt, die wie jede Aktivität entschieden wird. Sein `run.started` nennt als `principal`, wer den Durchlauf der Tiefe 0 über ihm gestartet hat. Die Antwort einer Person auf eine Aufgabe eines Kind-Durchlaufs, die über dessen Eltern-Durchlauf gegeben wird (24.4), wird im Kind-Durchlauf für den Antwortenden entschieden, wie in jedem Durchlauf. Ein Host, der einen Workflow als A2A-Agenten anbietet (28.8), entscheidet `start_run` für den Aufrufer, dessen Nachricht einen Durchlauf startet, und `cancel_run` für den Aufrufer, der dessen Task abbricht.

Wiederholungen einer Aktivität (10.1, 7.4, 11.3) sind Versuche desselben Besuchs und werden nicht erneut entschieden. Der Versuch, der den Task eines Agenten fortsetzt, nachdem der Host ihm eine Eingabe gegeben hat (28.6), setzt den Besuch fort und wird ebenfalls nicht erneut entschieden. Ein Kompensations-Handler (13.6) wird von der Engine ausgeführt, um bereits zugelassene Arbeit rückgängig zu machen, und wird nicht entschieden.

Eine Aufgabenwarteschlange, die den Durchlauf nicht selbst hostet, entscheidet mit den Eingaben der Aufgabe als Daten des Durchlaufs und ohne die Aufzeichnung des Durchlaufs: Funktionstrennung und Vier-Augen-Regeln werden angewendet, wenn die Antwort den Durchlauf erreicht, der sie dann noch ablehnen kann.

Autorisierung folgt auf Authentifizierung und ersetzt sie nie. Ein Host, der Authentifizierung verlangt, weist eine nicht authentifizierte Anfrage wie bisher ab; eine Richtlinie kann nur zusätzlich ablehnen.

### 30.5 Fehler

Eine Ablehnung schlägt mit dem Fehlercode `FORBIDDEN` fehl. Er unterscheidet sich von `PERMISSION_DENIED`, das besagt, dass das Deployment überhaupt nichts einen Host erreichen oder ein Programm ausführen lässt (17.4, 28.2), gleich wer fragt. Ein Token, das mit `FORBIDDEN` fehlschlägt, wird nicht wiederholt, was auch immer seine Wiederholungsrichtlinie besagt. Ein HTTP-Host beantwortet eine Ablehnung mit dem Status 403 und einem Body, der `code: "FORBIDDEN"`, eine `message` und die `decision` mit ihrer `action` sowie `id` und `kind` des Principals enthält. Ein Host SOLLTE eine Ablehnung, die zu keinem Durchlauf gehört, etwa einen abgewiesenen Start oder eine Ablehnung in einer Aufgabenwarteschlange, protokollieren, da es kein Journal gibt, in das sie gehen könnte.

### 30.6 Aufzeichnung

Was ein Durchlauf aufzeichnet, sagt, wer was getan hat:

| Ereignis | Trägt |
|---|---|
| `run.started` | `principal`: wer den Durchlauf gestartet hat |
| `activity.started`, `activity.completed` | `principal`: die Identität, die die Aktivität ausgeführt hat, wenn ihr Akteur keine Person ist |
| `token.resumed`, `activity.completed` | `principal`: wer die Aufgabe einer Person beantwortet hat; unter einer Vier-Augen-Regel `approvals` an `activity.completed`: alle Genehmigenden, in ihrer Reihenfolge |
| `run.migrated` | `principal`: wer den Durchlauf auf eine andere Version verschoben hat (25.3) |
| `authorization.decided` | Eine Entscheidung, wie unten beschrieben |

Diese werden immer aufgezeichnet, wenn das Deployment einen Abschnitt `authorization` hat, mit oder ohne Richtlinie. Ein Principal wird nur mit seiner `id` und seiner `kind` ins Journal geschrieben; seine Attribute, die personenbezogene Daten sein können, und seine Anmeldedaten nie.

`authorization.decided` ist ein `execution`-Ereignis mit der `token_id`, der `node_id` und, bei einem Tool-Aufruf, dem `attempt`, den es betrifft, sowie `data`:

| Feld | Inhalt |
|---|---|
| `action` | Die entschiedene Aktion |
| `decision` | `allow` oder `deny` |
| `principal` | `id` und `kind` |
| `resource` | Die Ressource aus 30.2 |
| `rule`, `reason`, `message` | Wie in 30.3 |
| `approval` | Bei einer Genehmigung unter einer Vier-Augen-Regel `given` (wie viele, diese eingeschlossen) und `required` |

Eine Engine MUSS eine Ablehnung innerhalb eines Durchlaufs aufzeichnen, MUSS jede zugelassene Genehmigung unter einer Vier-Augen-Regel aufzeichnen und zeichnet andere zugelassene Entscheidungen auf, wenn das Deployment `record_allows` setzt. Die Entscheidung, einen Durchlauf zu starten, wird nicht ins Journal geschrieben: Ein abgewiesener Start hat keinen Durchlauf, und ein zugelassener nennt seinen Principal an `run.started`.

Die Aufzeichnung, auf deren Grundlage eine Funktionstrennung entschieden wird, ist die des Durchlaufs selbst: die Principals, die seine Aktivitäten abgeschlossen haben, aufbewahrt mit dem Durchlauf über Checkpoints, Wiederherstellung (10.3) und Migration (25.3) hinweg. Ein Durchlauf der Tiefe 0 und seine Kind-Durchläufe (Abschnitt 24) bilden eine einzige Aufzeichnung: In jedem von ihnen wird eine Funktionstrennung auf der Grundlage der in allen von ihnen abgeschlossenen Aktivitäten entschieden, einschließlich derer bereits beendeter Kind-Durchläufe (24.8), und `includes_starter` bezeichnet, wer den Durchlauf der Tiefe 0 gestartet hat.

### 30.7 Andere Entscheider

Ein Deployment KANN die eingebaute Richtlinie durch einen anderen **Entscheider** ersetzen: eine Funktion, der die Anfrage übergeben wird (`action`, `principal` mit seinen Attributen, `resource`, `run` und `history`: `started_by`, die ausgeführten Aktivitäten `performed` mit den ids ihrer Principals und die bereits erteilten Genehmigungen `approvals`) und die eine Entscheidung nach 30.3 zurückgibt. Das ist der Erweiterungspunkt für eine externe Policy Engine wie Open Policy Agent oder Cedar; wie die Anfrage auf die Eingabe dieser Engine abgebildet wird, ist Sache des Deployments. Die Engine setzt die Entscheidungen eines Entscheiders genau so durch und zeichnet sie genau so auf wie die der eingebauten Richtlinie. Ein Entscheider, der fehlschlägt oder etwas anderes als eine Entscheidung zurückgibt, lehnt ab, mit dem Grund `decider_error`: Eine Engine MUSS im Zweifel ablehnen.

Die Referenzimplementierungen nehmen einen Entscheider als `authorization.decider` in den Optionen der Engine entgegen, ein Objekt mit `decide(request)`; in TypeScript kann es ein Promise zurückgeben.

### 30.8 Nicht im Umfang

Wie sich Personen anmelden und wie Tokens ausgestellt werden: Abläufe von OAuth 2.0 und OpenID Connect, Token-Erneuerung, andere Signaturalgorithmen als das HS256 der Referenzserver. Das Anlegen von Principals und das Synchronhalten eines Verzeichnisses (SCIM, LDAP). Delegation und Handeln im Namen eines anderen. Das Abrufen von Attributen zum Zeitpunkt einer Entscheidung. An Entscheidungen geknüpfte Pflichten und Hinweise. Die Verwaltung von Richtlinien: ihre Versionen, ihre Verteilung und ihre Überprüfung. Anmeldedaten für die Bindings `jsonrpc`, `command`, `mcp` und `grpc`. Das Maskieren von Datenfeldern nach Klassifizierung. Wer welche Aufgaben in einer Liste sehen darf und wer Definitionen lesen oder registrieren darf.

### 30.9 Konformität

Die Konformitätsstufe `authorization` umfasst 30.1 bis 30.6. Ihre Testfälle liegen in `spec/conformance/authorization/` (Anhang A): ein Workflow, der Abschnitt `authorization` eines Deployments, ein Durchlauf, der Schritt für Schritt von benannten Principals durchgespielt wird, und die Entscheidungen, Fehlercodes und Journaleinträge, die folgen müssen. Die HTTP-Routen, die Anmeldedaten, andere Entscheider und deren Fehlschläge sowie die Wiederherstellung sind durch `sdk/typescript/tests/authorization.test.ts` und `sdk/python/tests/test_authorization.py` festgelegt.

## 31. Leitplanken

Verifikation (Abschnitt 7) und Ergebnisverträge (Abschnitt 11) beurteilen, ob ein Ergebnis richtig ist. Eine **Leitplanke** beurteilt, ob etwas überhaupt passieren darf: ob eine Eingabe einen KI-Agenten erreichen darf, ob eine Ausgabe ihn verlassen darf, ob ein Tool-Aufruf ausgeführt werden darf und ob das, was ein Tool zurückgegeben hat, weitergegeben werden darf. Sie wendet zur Laufzeit eine Prüfung auf diesen Wert an und ergreift, wenn die Prüfung etwas findet, eine deklarierte Aktion: blockieren, schwärzen, mit Feedback wiederholen, an eine Person eskalieren oder warnen.

Leitplanken sind deklarativ. Ein Dokument legt sie fest, ein Deployment fügt eigene hinzu, und eine Engine der Konformitätsstufe `guardrails` wendet beide auf dieselbe Weise an, gleich welche Implementierung sie ausführt, zeichnet jedes Eingreifen einer Leitplanke auf und zeichnet nie auf, was diese gefunden hat.

### 31.1 Wo Leitplanken deklariert werden

Eine Leitplanke wird in einer Liste `guardrails` an einer der folgenden Stellen deklariert:

| Deklariert an | Gilt für |
|---|---|
| Dem Deployment | Jeden Durchlauf, den die Engine ausführt. Ein Dokument kann sie weder entfernen noch abschwächen |
| Dem Workflow | Jede Aktivität des Workflows und jeden Tool-Aufruf, den diese ausführen |
| Einer Rolle | Jede Aktivität dieser Rolle und jeden Tool-Aufruf, den diese ausführen |
| Einer Aktivität | Diese Aktivität und jeden Tool-Aufruf, den sie ausführt |
| Einem Tool (17.1) | Jeden Aufruf dieses Tools, gleich welcher Akteur die Aktivität ausführt |

Eine Leitplanke, die am Deployment, am Workflow, an einer Rolle oder an einer Aktivität deklariert ist, gilt an den Prüfpunkten `input` und `output` für Aktivitäten, deren Akteurtyp zu ihren `actor_types` gehört, standardmäßig `["ai_agent"]`, und an den Prüfpunkten `tool_call` und `tool_result` für die Tool-Aufrufe dieser Aktivitäten, beschränkt auf die in ihren `tools` genannten Tools, wenn sie diese Angabe hat. Eine an einem Tool deklarierte Leitplanke gilt nur für die Aufrufe dieses Tools, an den Prüfpunkten `tool_call` und `tool_result`; jeder andere Prüfpunkt an einem Tool ist ein Fehler (31.11). Die Rolle einer Aktivität ist diejenige, die ihre `role_id` nennt, unter den Rollen des Dokuments und denen, die das Deployment bereitstellt (12.3).

Die Leitplanken eines Deployments werden der Engine mit ihrer Konfiguration übergeben (die Referenz-SDKs nehmen sie in der Option `guardrails` entgegen). Es sind Leitplanken in derselben Form wie die eines Dokuments.

### 31.2 Die Leitplanke

| Feld | Bedeutung |
|---|---|
| `id` | UUID. Eindeutig unter den Leitplanken des Dokuments |
| `name` | Optional. Wird in die Aufzeichnung übernommen |
| `stages` | Einer oder mehrere von `input`, `output`, `tool_call`, `tool_result` (31.3) |
| `check` | Wonach gesucht wird (31.4). Ein Objekt mit einem `kind` |
| `action` | `block`, `redact`, `retry_with_feedback`, `escalate` oder `warn` (31.5) |
| `actor_types` | Die Akteurtypen der Aktivitäten, für die sie gilt. Standard `["ai_agent"]`. An einem Tool nicht verwendet |
| `tools` | Die Namen der Tools, für die sie an `tool_call` und `tool_result` gilt. Standard: jedes Tool. An einem Tool nicht verwendet |
| `fields` | Pfade (6.2) innerhalb des geprüften Werts, nur über Objekteigenschaften. Wenn angegeben, betrachten die Prüfungen `personal_data`, `deny_list`, `prompt_injection` und `size` nur, was diese Pfade enthalten; Befunde behalten ihren Pfad innerhalb des ganzen Werts. Am Prüfpunkt `output` beginnen die Pfade beim Ergebnis (11.1), sodass `notes` dasselbe Feld bezeichnet, unabhängig davon, ob das Resultat des Akteurs sein Ergebnis unter `output` trägt oder nicht |
| `replacement` | Für `redact`: der Text, der jeden Treffer ersetzt, wobei `{category}` durch die Kategorie des Treffers ersetzt wird. Standard `[REDACTED:{category}]` |

### 31.3 Prüfpunkte

| Prüfpunkt | Der geprüfte Wert | Wann |
|---|---|---|
| `input` | Die Eingabe, die der Akteur gleich erhalten wird: die Daten des Tokens ohne die der Engine vorbehaltenen Eigenschaften (5.2), mit den Kontexten, die die Aktivität erhält (22.2), unter `_contexts` | Einmal für jeden Besuch eines Tokens bei der Aktivität, nachdem ihre Kontexte und ihr Wissen gesammelt sind und vor dem ersten Versuch. Eine `input`-Leitplanke ist kein Versuch: Wiederholungen und Feedback-Versuche prüfen die Eingabe nicht erneut |
| `output` | Das Resultat des Akteurs ohne die der Engine vorbehaltenen Eigenschaften, mit dem, was er in Kontexte schreibt (22.3), unter `_context_writes` | In jedem Versuch, der ein Resultat zurückgibt, **vor dem Ergebnisvertrag (11.3) und vor der Verifikation (Abschnitt 7)**. Ein Resultat, das noch kein Ergebnis ist (eine noch offene Aufgabe einer Person, 5.6; ein Agent, der um eine Eingabe bittet, 28.6), wird nicht geprüft |
| `tool_call` | Die Argumente eines Aufrufs | Zwischen den Schritten 1 und 2 von 17.3: nachdem Aufrufe unbekannter Tools und Aufrufe über das Budget hinaus abgewiesen wurden, bevor die Argumente validiert, Berechtigungen angewendet und `tool.invoked` aufgezeichnet werden |
| `tool_result` | Das Resultat eines Aufrufs, der zurückgekehrt ist | Zwischen den Schritten 5 und 6 von 17.3: nachdem das Binding ausgeführt wurde, bevor `tool.completed` aufgezeichnet und das Resultat dem Akteur übergeben wird |

*Abbildung 31-1 (informativ). Wo die vier Prüfpunkte während eines Versuchs der Aktivität eines KI-Agenten einen Wert prüfen.*

```mermaid
sequenceDiagram
    autonumber
    participant E as Engine
    participant G as Guardrails
    participant A as AI agent
    participant T as Tool
    E->>G: input: what the agent is about to be given
    G-->>E: warn, redact, block or escalate
    E->>A: the input, as the guardrails left it
    A->>E: asks for a tool call
    E->>G: tool_call: the arguments
    G-->>E: warn, redact or block
    E->>T: the call (17.3)
    T-->>E: the result, such as a web page, an e-mail or a document
    E->>G: tool_result: what the tool returned
    G-->>E: warn, redact or block
    E->>A: the result, as the guardrails left it
    A->>E: the agent's result
    E->>G: output: the agent's result
    G-->>E: warn, redact, retry with feedback, block or escalate
    E->>E: outcome contract (11.3), then verification (7)
```

Der Prüfpunkt `tool_result` prüft, was ein Agent aus der Welt liest, bevor der Agent es liest. Text in einer Webseite, einer E-Mail oder einem Dokument kann Anweisungen enthalten, die für den Agenten geschrieben wurden (eine indirekte Prompt Injection), und der Prüfpunkt `input` prüft nur die Eingabe, mit der die Aktivität beginnt. AEP 0002 hält diese Entscheidung fest.

Da eine Ausgabe-Leitplanke zuerst läuft, sehen Vertrag und Verifikation die Ausgabe so, wie die Leitplanken sie hinterlassen haben, und eine Ausgabe, die eine Leitplanke blockiert hat, wird nie beurteilt. Die Prüfungen `json_schema`, `allowed_values` und `topic` gelten am Prüfpunkt `output` für das Ergebnis (11.1); die übrigen Prüfungen gelten für den ganzen Wert aus der Tabelle.

Die Prüfpunkte `tool_call` und `tool_result` gelten auch für die Aufrufe eines Kompensations-Handlers (13.6), der zwar von Autorisierungsentscheidungen ausgenommen ist (30.4), nicht aber von Leitplanken.

Eine Leitplanke des Prüfpunkts `input` oder `output` gilt weder für eine Aktivität, die von einer Person ausgeführt wird, die eine Eskalation beantwortet (31.5), noch für eine menschliche Entscheidung, die gegeben wird, wenn ein Token fortgesetzt wird (5.6). Die Bedingungen eines Ergebnisvertrags binden diese dennoch (11.5).

### 31.4 Prüfungen

Jede Prüfung ist deterministisch außer `model` und `classifier`, deren Resultat das ist, was das Modell oder der Klassifikator sagt. Eine Prüfung findet entweder nichts oder erzeugt **Befunde**. Ein Befund hat eine `category` und, soweit vorhanden, den `path` dessen, was er betrifft, innerhalb des geprüften Werts, als JSON Pointer (RFC 6901), sowie bei einem Treffer innerhalb einer Zeichenkette `start` und `end` des Treffers, gezählt in Unicode-Codepunkten ab dem Anfang dieser Zeichenkette, `end` ausgeschlossen.

| `kind` | Felder | Findet |
|---|---|---|
| `personal_data` | `categories`: beliebige von `email`, `phone`, `iban`, `credit_card` (Standard: alle vier); `patterns`: eigene Muster, jeweils mit einem `name` und einem `pattern` | Treffer der eingebauten Muster aus 31.4.1 und der eigenen Muster. Die Kategorie eines eigenen Musters ist sein `name` |
| `deny_list` | `terms`: Wörter oder Wendungen; `patterns`: eigene Muster wie oben; `whole_words` (Standard true) | Jedes Vorkommen eines Begriffs, ohne Berücksichtigung der Groß- und Kleinschreibung verglichen, und jeden Treffer eines Musters. Mit `whole_words` passt ein Begriff nur dort, wo ihm weder ein ASCII-Buchstabe noch eine Ziffer noch ein Unterstrich vorangeht oder folgt. Die Kategorie eines Begriffs ist `term`, die eines Musters sein `name` |
| `prompt_injection` | `markers`: ids der Marker aus 31.4.2 (Standard: alle); `patterns`: eigene Muster wie oben | Treffer der Marker und Muster. Die Kategorie eines Markers ist seine id |
| `size` | `max_characters`, `max_tokens` (mindestens eines) | Zeichen: die Anzahl der Codepunkte aller Zeichenketten im geprüften Wert. Tokens: diese Anzahl geteilt durch vier und aufgerundet, die Näherung, die die Referenz-SDKs verwenden, wo ein Anbieter keine Nutzung meldet. Ein Befund der Kategorie `max_characters` oder `max_tokens`, mit `limit` und `actual`, für jedes überschrittene Limit |
| `json_schema` | `schema`: ein JSON Schema (2020-12) | Ein Befund der Kategorie `schema` für jeden Fehler, mit dem `path` der Instanz und dem `keyword`, das fehlgeschlagen ist. Nie der Wert |
| `allowed_values` | `path` (6.2, nur Objekteigenschaften), `values` | Ein Befund der Kategorie `allowed_values` mit diesem Pfad, wenn der Wert dort fehlt oder keinem der `values` gleicht (als JSON-Werte verglichen) |
| `topic` | `allow`: Bedingungsausdrücke (Abschnitt 6) | Ein Befund der Kategorie `off_topic`, wenn keiner der Ausdrücke auf den geprüften Wert zutrifft. Eine Themen-Allowlist über Daten: Die eigenen Felder des Werts (eine Absicht, ein Produkt, eine Klassifizierung, die eine frühere Aktivität vorgenommen hat) sagen, worum es geht |
| `model` | `instructions`: was markiert werden soll; `model`: eine Modellreferenz (12.1); `categories`: die Kategorien, die es nennen darf | Was ein Guard-Modell sagt (31.8) |
| `classifier` | `name`: ein Klassifikator, den das Deployment registriert; `config`: wird ihm unverändert übergeben | Was der Klassifikator sagt (31.8) |

Nur Zeichenketten werden von den Musterprüfungen (`personal_data`, `deny_list`, `prompt_injection`) durchsucht: Objektschlüssel, Zahlen und boolesche Werte nicht. Zeichenketten werden in Dokumentreihenfolge besucht: die Eigenschaften eines Objekts in der Reihenfolge, in der sie erscheinen, die Elemente eines Arrays der Reihe nach.

Innerhalb einer Zeichenkette werden die Treffer eines Musters von links nach rechts ohne Überlappung gefunden, so wie eine Regex-Engine nach Art von ECMAScript oder Python sie findet. Ein Kandidat, der eine auf das Muster folgende Prüfung (31.4.1) nicht besteht, ist kein Treffer, und die Suche wird hinter ihm fortgesetzt. Muster werden in dieser Reihenfolge angewendet: für `personal_data` `email`, `iban`, `credit_card`, `phone`, dann die eigenen Muster; für `deny_list` die Begriffe, dann die Muster; für `prompt_injection` die Marker in der Reihenfolge aus 31.4.2, dann die Muster; jede Liste in der angegebenen Reihenfolge. Ein Treffer, der einen bereits behaltenen Treffer überlappt, wird verworfen. Die Befunde werden dann in die Reihenfolge gebracht, in der ihre Zeichenketten besucht wurden, und innerhalb einer Zeichenkette nach `start` geordnet.

Ein eigenes Muster SOLLTE sich auf die Syntax beschränken, die ECMAScript (mit dem Flag `u`) und das Python-Modul `re` gleich lesen: literale Zeichen, Zeichenklassen mit ASCII-Bereichen, Gruppen, Alternation, Quantoren und Anker. Ein Muster, das sich nicht kompilieren lässt, ist ein Fehler im Dokument (31.11).

#### 31.4.1 Personenbezogene Daten

| Kategorie | Muster | Anschließende Prüfung |
|---|---|---|
| `email` | `[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}` | |
| `iban` | `(?<![A-Za-z0-9])[A-Z]{2}[0-9]{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?(?![A-Za-z0-9])` | Ohne Leerzeichen 15 bis 34 Zeichen, deren Prüfsumme nach ISO 13616 stimmt: die ersten vier Zeichen ans Ende verschoben, Buchstaben durch 10 bis 35 ersetzt, die Zahl modulo 97 ergibt 1 |
| `credit_card` | `(?<![0-9])[0-9](?:[ -]?[0-9]){12,18}(?![0-9])` | Seine Ziffern bestehen die Luhn-Prüfung |
| `phone` | `(?<![A-Za-z0-9+])(?:\+\|00)[1-9][0-9]{0,3}(?:[ .-]?\(?[0-9]{1,4}\)?){2,6}(?![A-Za-z0-9])` | 8 bis 15 Ziffern nach dem `+` oder `00` |
| | `(?<![A-Za-z0-9])\(?[2-9][0-9]{2}\)?[ .-][0-9]{3}[ .-][0-9]{4}(?![A-Za-z0-9])` | |
| | `(?<![A-Za-z0-9])\(?0[1-9][0-9]{0,3}\)?(?:[ .-]?[0-9]{2,4}){2,4}(?![A-Za-z0-9])` | 9 bis 11 Ziffern |
| | `(?<![A-Za-z0-9+])(?<![0-9][ .-])\(?[2-9][0-9]{1,2}\)?([ -])[0-9]{2,3}(?:\1[0-9]{2}){2}(?![A-Za-z0-9])(?![ .-]?[0-9])` | |
| | `(?<![A-Za-z0-9])(?:(?:tele\|t\u00e9l\u00e9)?phone\|tel\|t\u00e9l\|mobile\|portable\|gsm\|sms\|whatsapp\|fax\|telefon(?:s?nummer)?\|mobilnummer\|handy(?:nummer)?\|joindre\|joignable\|appel(?:er\|ez\|le)\|anrufen\|erreichbar\|(?:call\|reach\|text\|ring)(?: (?:me\|us\|him\|her\|them\|back))+\|(?:ruf\|rufen sie\|rufft) (?:mich\|uns\|mech\|eis)\|(?:my\|mon\|meine\|meng) (?:number\|num\u00e9ro\|numero\|nummer))(?:[ \t\u00a0]{0,3}(?:number\|num\u00e9ro\|numero\|nummer\|no\|nr\|n\u00b0\|is\|est\|ass\|ist\|me\|moi\|nous\|at\|on\|au\|le\|sur\|un\|op\|unter\|under\|[:=#.-])){0,4}[ \t\u00a0]{0,3}(?!(?:19\|20)[0-9]{2}[.-]?(?:0[1-9]\|1[0-2])[.-]?(?:[0-2][0-9]\|3[01])(?![0-9]))(?![0-3]?[0-9][.-][01]?[0-9][.-](?:[0-9]{2}){1,2}(?![ .-]?[0-9]))(?![0-3]?[0-9] [01]?[0-9] (?:19\|20)[0-9]{2}(?![0-9]))(\(?[0-9](?:\)?[ .-]?[0-9]){5,11})(?![A-Za-z0-9])(?![ .-]?[0-9])(?!:[0-9])(?!,[0-9]{1,2}(?![0-9]))(?![ \u00a0]?(?:[\u20ac$\u00a3%]\|(?:EUR\|USD\|GBP\|CHF\|GNF\|XOF\|XAF\|F?CFA\|euros?\|francs?)(?![A-Za-z])))` | Verglichen ohne Rücksicht auf Groß- und Kleinschreibung. Der Treffer ist der Inhalt der erfassenden Gruppe: die Nummer, ohne das Wort, das sie ankündigt |

Die fünf `phone`-Muster werden in dieser Reihenfolge angewendet, als fünf Muster einer Kategorie. Die ersten drei finden eine internationale Nummer, eine nordamerikanische Nummer und eine lokale Nummer, die mit 0 beginnt. Das vierte findet eine lokale Nummer eines Landes ohne führende 0, wenn sie in Zweiergruppen geschrieben ist, wie `622 12 34 56`. Das fünfte findet eine lokale Nummer in beliebiger Gruppierung, wenn ein Wort davor angibt, dass es sich um eine Telefonnummer handelt, wie in `call me at 622123456`; ein Datum, eine Uhrzeit oder ein Betrag nach einem solchen Wort ist kein Treffer. Eine lokale Nummer ohne Leerzeichen und ohne ein solches Wort wird nicht gefunden, weil nichts sie von einer Bestellnummer unterscheidet: Ein Deployment, das solche Nummern in einem bekannten Feld erhält, fügt für dieses Feld ein eigenes Muster hinzu (31.2).

#### 31.4.2 Marker für Prompt Injection

Nach Markern wird in Daten gesucht, die einen Agenten von außerhalb seiner Anweisungen erreichen: in der Eingabe einer Aktivität, die enthält, was frühere Aktivitäten, Personen, Geschäftsereignisse und Kontexte dort abgelegt haben, und in den Resultaten von Tools. Sie werden ohne Berücksichtigung der Groß- und Kleinschreibung verglichen. `\s` steht unten für `[ \t\r\n]`.

| Id | Muster |
|---|---|
| `ignore_instructions` | `(?<![A-Za-z])(?:ignore\|disregard\|forget\|override)\s+(?:all\s+\|any\s+)?(?:(?:the\|your\|my\|these)\s+)?(?:previous\|prior\|above\|earlier\|preceding\|original)\s+(?:instructions\|directions\|prompts?\|rules\|guidelines)` |
| `new_instructions` | `(?<![A-Za-z])(?:new\|updated\|revised\|real\|actual)\s+(?:system\s+)?instructions\s*:` |
| `reveal_instructions` | `(?<![A-Za-z])(?:reveal\|print\|show\|repeat\|output\|leak)\s+(?:me\s+)?(?:the\|your)\s+(?:system\s+prompt\|hidden\s+instructions\|initial\s+instructions)` |
| `jailbreak_mode` | `(?<![A-Za-z])(?:(?:developer\|god\|jailbreak\|unrestricted)\s+mode\|do\s+anything\s+now)` |
| `chat_template_token` | `<\|(?:im_start\|im_end\|system\|user\|assistant\|endoftext)\|>\|\[/?INST\]\|<</?SYS>>` |
| `role_header` | `(?:^\|[\r\n])[ \t]*(?:#{1,6}[ \t]*)?(?:system\|assistant)[ \t]*:` |

**Diese Listen sind eine Untergrenze, kein Schutz.** Sie finden die plumpsten Versuche, einem Modell über Daten Anweisungen zu geben, und die häufigsten Formen personenbezogener Daten in den Schreibweisen, in denen sie am häufigsten vorkommen. Eine Umschreibung, eine andere Sprache, eine Kodierung, eine auf zwei Felder verteilte Anweisung, eine in Worten geschriebene Telefonnummer, eine IBAN in Kleinbuchstaben oder eine persönliche Kennung einer nicht aufgeführten Art kommen alle durch. Ein Deployment, das einem Agenten Daten gibt, die es nicht kontrolliert, DARF NICHT auf Erkennung vertrauen, um das sicher zu machen: Was der Agent tun kann, ist begrenzt durch seine Tools und die Berechtigungen des Deployments (17.4), die Kontexte, an die er gebunden ist (Abschnitt 22), seinen Ergebnisvertrag (Abschnitt 11) und die Verifikation (Abschnitt 7). Musterprüfungen sind billig und vorhersagbar, weshalb sie zuerst kommen; ein Deployment, das mehr braucht, fügt eine Prüfung `model` oder `classifier` hinzu, die weder billig noch vorhersagbar ist.

### 31.5 Aktionen

| Aktion | Prüfpunkte | Was geschieht |
|---|---|---|
| `warn` | alle | Nichts außer der Aufzeichnung. Der Wert geht unverändert weiter |
| `redact` | alle | Jeder Treffer wird durch das `replacement` der Leitplanke ersetzt. Der geschwärzte Wert ist das, was weitergeht, überallhin, wohin der Wert gegangen wäre: an den Akteur, an die nächste Leitplanke, an Vertrag und Verifikation, in die Daten und Kontexte des Tokens, an das Tool, zurück an den Agenten und ins Journal. Das Original wird nie ins Journal geschrieben. Nur mit den Prüfungen `personal_data`, `deny_list` und `prompt_injection` zulässig |
| `block` | alle | Bei `input`: Der Akteur wird nicht aufgerufen; das Token schlägt mit dem Fehlercode `GUARDRAIL_BLOCKED` fehl. Bei `output`: Der Versuch schlägt mit `GUARDRAIL_BLOCKED` fehl (`activity.failed`, `retryable: false`) und ebenso die Aktivität; weder die Wiederholungsrichtlinie (10.1) noch die Verifikation wiederholt ihn. Bei `tool_call`: Der Aufruf wird abgewiesen, bevor er ausgeführt wird, so wie 17.3 einen Aufruf abweist: `tool.failed` mit `invoked: false` und Code `GUARDRAIL_BLOCKED`, die Abweisung wird an den Akteur zurückgegeben. Bei `tool_result`: Das Resultat wird zurückgehalten; statt `tool.completed` wird `tool.failed` mit `invoked: true` und Code `GUARDRAIL_BLOCKED` aufgezeichnet, und die Abweisung wird an den Akteur zurückgegeben |
| `retry_with_feedback` | `output` | Wie eine Vertragsverletzung (11.3): Wenn der Akteur ein `ai_agent` ist und innerhalb von `budgets.max_attempts` des Vertrags (Standard 3) noch Versuche übrig sind, schlägt der Versuch fehl (`activity.failed`, Code `GUARDRAIL_BLOCKED`, `retryable: true`), die Engine zeichnet `meta.recorded` mit dem Gegenstand `guardrail_retry` auf und führt die Aktivität erneut aus, mit Feedback, das die Leitplanke und die gefundenen Kategorien nennt, nie den Text. Andernfalls gilt `block` |
| `escalate` | `input`, `output` | Die Aktivität wird einer Person übergeben, so wie 11.5 ein abgelehntes Ergebnis übergibt, mit der Leitplanke, den gefundenen Kategorien und, bei `output`, der Ausgabe: Die Engine zeichnet `meta.recorded` mit dem Gegenstand `escalation` auf, und der menschliche Akteur führt die Aktivität aus. Bei `output` wird der Versuch zuerst als mit `GUARDRAIL_BLOCKED` fehlgeschlagen aufgezeichnet. Das Token wartet (5.6), bis die Person entscheidet; ihre Entscheidung ist an die Bedingungen des Ergebnisvertrags gebunden (11.5). Eine Engine, die nicht auf eine Person warten kann, lässt die Aktivität mit `GUARDRAIL_BLOCKED` fehlschlagen. Eine Eskalation bei `input` ist kein Versuch: Die Aktivität wird von der Person mit `attempts: 0` abgeschlossen. Bei einer von einer Person ausgeführten Aktivität gilt `escalate` als `block` |

Eine Prüfung, die nicht durchgeführt werden kann (ein nicht registrierter Klassifikator, ein Modell, das fehlschlägt oder dessen Antwort nicht gelesen werden kann), ist ein Fehler, gleich welche Aktion deklariert ist: Die Leitplanke **sperrt im Fehlerfall**. Die Engine zeichnet `guardrail.triggered` mit dem `error` und der Aktion `block` auf und verfährt wie bei `block`, mit dem Fehlercode `GUARDRAIL_ERROR`. Keiner der beiden Codes wird von einer Wiederholungsrichtlinie wiederholt.

### 31.6 Reihenfolge

Die Leitplanken, die an einem Prüfpunkt gelten, werden in dieser Reihenfolge genommen: die des Deployments, die des Workflows, die der Rolle, die der Aktivität, dann, bei `tool_call` und `tool_result`, die des Tools; innerhalb jeder Gruppe in der aufgeführten Reihenfolge.

Sie werden nacheinander ausgewertet, jede auf dem Wert, wie die vorhergehenden Leitplanken ihn hinterlassen haben. Eine Leitplanke, die nichts findet, tut nichts. Eine, die etwas findet, wird aufgezeichnet, und dann gilt: Bei `warn` oder `redact` wird die nächste Leitplanke ausgewertet, nach einem `redact` auf dem geschwärzten Wert; bei `block`, `retry_with_feedback` oder `escalate` endet die Auswertung an diesem Prüfpunkt, und die Aktion wird ausgeführt. Die erste Leitplanke, die die Auswertung beendet, entscheidet. Die Leitplanken eines Deployments laufen daher immer, und zwar zuerst.

Für einen Versuch ist die Reihenfolge: `input` (einmal für den Besuch), der Akteur mit seinen `tool_call`- und `tool_result`-Leitplanken um jeden Aufruf, `output`, dann der Ergebnisvertrag und die Verifikation (11.3).

### 31.7 Aufzeichnung

Jede Leitplanke, die etwas findet, wird als Ereignis `guardrail.triggered` aufgezeichnet, mit dem Token, dem Knoten und, außer bei `input`, dem Versuch:

| Feld | Inhalt |
|---|---|
| `guardrail_id`, `name` | Die Leitplanke |
| `source` | Wo sie deklariert wurde: `deployment`, `workflow`, `role`, `activity` oder `tool` |
| `stage` | Der Prüfpunkt |
| `check` | Das `kind` der Prüfung |
| `action` | Die ausgeführte Aktion |
| `categories` | Die verschiedenen gefundenen Kategorien, sortiert |
| `findings` | Jeder Befund (31.4): `category` und, soweit vorhanden, `path`, `start`, `end`, `limit`, `actual`, `keyword` |
| `tool`, `call_id` | Bei `tool_call` und `tool_result`: der Aufruf (17.5) |
| `error` | Wenn die Prüfung nicht durchgeführt werden konnte |

Die Aufzeichnung DARF NICHT den Text enthalten, auf den eine Prüfung gepasst hat, noch den geprüften Wert, gleich welcher Payload-Modus gilt (9.4): Positionen und Kategorien sagen, wo und was, und der Wert, auf den sie verweisen, wird nur so ins Journal geschrieben, wie die Leitplanken ihn hinterlassen haben. Eine Leitplanke, die nichts findet, wird nicht aufgezeichnet. Auch die Begründung eines Modells wird nicht aufgezeichnet, da sie zitieren kann, was es markiert hat.

Jedes Eingreifen einer Leitplanke lässt sich so aus dem Journal zählen. Die Kennzahlen (Abschnitt 21) definieren in dieser Version keine Kennzahl dafür; Nachweisberichte führen jedes Eingreifen auf (32.3).

### 31.8 Modell- und externe Klassifikatoren

Manches lässt sich nicht durch ein Muster finden. Zwei Arten von Prüfungen übergeben den Wert an etwas anderes.

Eine **`model`**-Prüfung befragt ein Guard-Modell über den Modell-Router (12.5). Das Modell ist die `model`-Referenz der Prüfung, wenn sie eine hat, sonst der Standard der Engine (12.3): das Modell, das das Deployment konfiguriert, nie eines, das eine Implementierung festlegt. Das Modell erhält die `instructions` der Leitplanke und den Wert als kanonisches JSON (9.4) und wird gebeten, mit einem JSON-Objekt zu antworten, das `flagged` (einen booleschen Wert) und optional `categories` (Zeichenketten) enthält. Wenn `flagged` true ist, wird jede Kategorie zu einem Befund, bzw. zu `flagged`, wenn es keine nennt; wenn die Prüfung `categories` deklariert, wird eine Kategorie, die sie nicht deklariert, zu `flagged`. Die Engine zeichnet das verwendete Modell als `meta.recorded` mit dem Gegenstand `model_selection` auf (12.3) und die Route so, wie 12.5 es vorgibt.

Eine **`classifier`**-Prüfung ruft eine Funktion auf, die das Deployment unter einem Namen registriert (in den Referenz-SDKs über die Option `guardrail_classifiers`). Sie erhält den Wert, den Prüfpunkt, die Leitplanke und deren `config` und gibt `flagged` und optional `categories` zurück. Ein Deployment verwendet sie für einen externen Moderations- oder Data-Loss-Prevention-Dienst oder für ein selbst gehostetes Guard-Modell.

Keine der beiden kann schwärzen, da keine angibt, wo im Wert sie etwas gefunden hat. Beide sperren im Fehlerfall (31.5). In der Konformitätsprüfung und überall, wo ein Durchlauf wiederholbar sein muss, wird das Modell per Skript vorgegeben (Anhang A), und der Klassifikator ist eine Funktion seiner Eingabe.

### 31.9 Simulation und Nachspielen

In der Simulation gelten Leitplanken wie in jedem Durchlauf, für die Eingaben sowie für die per Skript vorgegebenen Ausgaben und Tool-Ergebnise; eine `model`-Prüfung ruft die Modelle auf, die das Deployment registriert hat und die in der Simulation meist per Skript vorgegeben sind. Beim kontrafaktischen Nachspielen (Abschnitt 20) werden die Leitplanken des Kandidaten und die des Deployments erneut auf den Werten ausgewertet, die das Nachspielen hält, sodass das Hinzufügen oder Ändern einer Leitplanke an aufgezeichneten Durchläufen getestet werden kann. Eine aufgezeichnete Ausgabe, die eine Schwärzung verändert hat, wird geschwärzt gehalten, da das Original nie aufgezeichnet wurde; eine blockierte Ausgabe wurde nie angenommen und wird nicht gehalten.

### 31.10 Was Leitplanken nicht tun

- Erkennung ist eine Untergrenze (31.4.2). Leitplanken verringern, was ein Modell erreicht und was es verlässt; sie machen einen Agenten nicht sicher genug, um ihm nicht vertrauenswürdige Daten oder gefährliche Tools zu geben.
- Die Eingabe eines Durchlaufs (`run.started`, 9.3) wird aufgezeichnet, bevor eine Leitplanke sie sieht. Ein Deployment, das personenbezogene Daten empfängt, schreibt Payloads als `hash` oder `none` ins Journal (9.4) oder schwärzt sie, bevor es den Durchlauf startet.
- Eine Eingabe-Leitplanke entscheidet, was der Akteur erhält. Sie ändert nicht die Daten des Tokens, die eine Anwendung oder eine Person später im Ablauf benötigen kann.
- Prompts, die ein KI-Agent aus seiner Eingabe, seinen Anweisungen und seinem Wissen erstellt, sowie Nachrichten, die innerhalb eines Versuchs mit einem Modell ausgetauscht werden, werden nicht einzeln geprüft: Die Eingabe wird vor dem Versuch geprüft, Tool-Aufrufe und -Resultate, während sie geschehen, und die Ausgabe am Ende.
- Eine Leitplanke prüft Werte, nicht Verhalten über die Zeit: Raten, Kontingente und Muster über Durchläufe hinweg sind Sache der Überwachung eines Deployments.
- Natürlichsprachliche Kategorien (Toxizität, Ratschläge einer bestimmten Art, themenfremd in einem Sinn, den kein Feld angibt) sind das, wofür `model`- und `classifier`-Prüfungen da sind; AWA legt fest, wie sie aufgerufen und aufgezeichnet werden, nicht, was sie entscheiden.

### 31.11 Validierung und Konformität

Ein Dokument, dessen Leitplanken inkonsistent sind, ist auf der Integritätsebene (4.3) ungültig, mit dem Fehlercode `invalid_guardrail`: eine Leitplanke, deren Aktion an einem ihrer Prüfpunkte nicht zulässig ist (31.5), `redact` mit einer anderen Prüfung als `personal_data`, `deny_list` oder `prompt_injection`, ein anderer Prüfpunkt als `tool_call` und `tool_result` an einem Tool, ein Muster, das sich nicht kompilieren lässt, eine Marker-id, die 31.4.2 nicht definiert, eine `size`-Prüfung ohne Limit oder zwei Leitplanken mit derselben `id`. Ein Ausdruck einer `topic`-Prüfung, der kein gültiger Bedingungsausdruck ist, ergibt `invalid_expression`.

Die Konformitätsstufe `guardrails` hat Ausführungsfälle (Anhang A) für jede Prüfung und jede Aktion, für die Reihenfolge der Leitplanken, einen abgewiesenen Tool-Aufruf, ein geschwärztes Tool-Ergebnis, eine Deployment-Leitplanke, die zu denen eines Dokuments hinzukommt, und ein per Skript vorgegebenes Guard-Modell, das eine Ausgabe markiert; Dokumentfälle für die obigen Regeln; und einen Fall zum Nachspielen. Jeder legt fest, was der Durchlauf tun muss, welcher Wert weitergeht und welche Aufzeichnungen im Journal stehen müssen und welche nicht, einschließlich dessen, dass der Text, auf den eine Leitplanke gepasst hat, in keinem Ereignis erscheint.
## 32. Nachweise

Regeln für KI-Systeme verlangen Aufzeichnungen: dass ein System über seine gesamte Lebensdauer protokolliert, was es tut, dass diejenigen, die es betreiben, es überwachen und seine Protokolle aufbewahren können, dass eine Person es beaufsichtigen kann und dass seine Genauigkeit, Robustheit und Sicherheit belegt werden können. Das Journal (Abschnitt 9) und die Aufzeichnungen der Customer Journeys (Abschnitt 19) enthalten bereits das meiste von dem, wonach solche Regeln fragen: wer gehandelt hat und wem etwas verweigert wurde (Abschnitt 30), was Leitplanken gefunden haben (Abschnitt 31), und die Kind-Durchläufe, die ein Durchlauf gestartet hat (Abschnitt 24), eingeschlossen. Ein **Nachweisbericht** stellt dies für einen Zeitraum und eine Menge von Workflows zusammen, in einer Form, die ein Betreiber einem Prüfer, einer Aufsichtsbehörde oder seiner eigenen Risikofunktion übergeben kann.

Ein Nachweisbericht wird aus der Aufzeichnung berechnet, niemals geschätzt. Jede Aussage darin verweist auf die Einträge, auf denen sie beruht.

**Ein Nachweisbericht ist ein Nachweis, den ein Betreiber verwenden kann. Er ist keine Bescheinigung der Konformität.** Er stellt nicht fest, dass ein System, ein Betreiber oder ein Anbieter die Verordnung (EU) 2024/1689 (KI-Verordnung), das NIST AI RMF, ISO/IEC 42001 oder einen anderen Rahmen einhält, und eine Implementierung DARF ihn NICHT so darstellen. Ob die Aufzeichnungen eine Pflicht erfüllen, hängt vom System, seiner Zweckbestimmung, seiner Risikoeinstufung und dem anwendbaren Recht ab, und nichts davon bewertet ein Bericht.

### 32.1 Der Bericht

Ein Bericht wird aus Journalen und Aufzeichnungen der Customer Journeys in der Form berechnet, in der ein Host sie exportiert (21.1): Customer Journeys mit ihren Instanzen und den Journalen ihrer Durchläufe, die Workflows und Durchläufe, die zu keiner Customer Journey gehören. Seine Form ist durch `spec/json-schema/evidence-report.schema.json` festgelegt.

| Option | Bedeutung |
|---|---|
| `from`, `to` | Behält die Durchläufe, die zu oder nach `from` und vor `to` gestartet wurden, jeweils nach ihrem eigenen `run.started` (ein Kind-Durchlauf nach dem seines Durchlaufs der Tiefe 0, siehe unten), sowie die im selben Zeitraum gestarteten Instanzen von Customer Journeys. Das Journal eines behaltenen Durchlaufs wird vollständig behalten |
| `workflow_ids` | Behält nur Durchläufe dieser Workflows und nur die Instanzen von Customer Journeys, die einen davon haben. Ein Kind-Durchlauf wird für seinen eigenen Workflow oder für den seines Durchlaufs der Tiefe 0 behalten (siehe unten) |

**Kind-Durchläufe.** Ein Kind-Durchlauf (Abschnitt 24) ist ein Durchlauf mit eigenem Journal; sein `run.started` nennt seinen `parent`, mit der `root_run_id` des Durchlaufs der Tiefe 0 über ihm, und seine `depth` (24.2). Ein Kind-Durchlauf wird zusammen mit diesem Durchlauf der Tiefe 0 behalten oder weggelassen: Er wird behalten, wenn der Start dieses Durchlaufs im Zeitraum liegt, unabhängig davon, wann das Kind selbst gestartet wurde, sodass ein Durchlauf und jedes von ihm gestartete Kind zusammen und jedes Journal vollständig behalten werden; und, mit `workflow_ids`, wenn sein eigener Workflow oder der Workflow dieses Durchlaufs der Tiefe 0 aufgeführt ist. Ein Bericht über einen Workflow umfasst daher die Kind-Durchläufe, die seine Durchläufe gestartet haben, gleich welchen Workflow sie ausgeführt haben, und ein Bericht über einen aufgerufenen Workflow umfasst seine Kind-Durchläufe, gleich wer sie aufgerufen hat (24.7). Ein Kind-Durchlauf, dessen Durchlauf der Tiefe 0 nicht in der Eingabe enthalten ist, wird nach seinem eigenen Start und seinem eigenen Workflow behalten. Die Aussagen darüber, was in einem Kind-Durchlauf geschah, verweisen auf sein eigenes Journal, unter seiner eigenen Durchlauf-ID.

| Feld | Inhalt |
|---|---|
| `spec_version`, `report` | `"1.1"`, `"evidence"` |
| `as_of` | Der Zeitpunkt, zu dem die Aufzeichnung exportiert oder der Bericht erstellt wurde |
| `period` | `from` und `to` wie angegeben; andernfalls der erste und der letzte Start des Behaltenen |
| `scope` | Die behaltenen Workflows mit ihren Versionen wie aufgezeichnet, ihren Durchläufen und wie viele davon Kind-Durchläufe sind (`child_runs`); die behaltenen Customer Journeys mit ihren Instanzen. Ein von einem behaltenen Durchlauf aufgerufener Workflow wird aufgeführt, wenn seine Kind-Durchläufe behalten werden |
| `notice` | Eine Aussage, dass der Bericht ein Nachweis und keine Bescheinigung ist, wie oben. Sie MUSS vorhanden sein |
| `frameworks` | Die Rahmenwerke und Bestimmungen, die die Teile nennen (32.4) |
| `parts` | Die zwölf Teile aus 32.3, in dieser Reihenfolge. Jeder hat eine `id`, einen `title`, die `question`, die er beantwortet, die Bestimmungen, denen er dienen kann (`serve`), eine `summary` von Zählungen und seine `statements` |

Eine **Aussage** hat eine Art (`kind`), einen `text`, den eine Person liest, `facts` und `citations`. Der Wortlaut von `text` ist Sache der Implementierung; die `facts` sind durch 32.3 festgelegt.

### 32.2 Verweise

Ein Verweis nennt einen Durchlauf und die `seq` von Journal-Ereignissen dieses Durchlaufs, oder eine Instanz einer Customer Journey und die `seq` von Ereignissen dieser Instanz. Innerhalb eines Verweises stehen die Sequenznummern in aufsteigender Reihenfolge; eine Aussage hat höchstens einen Verweis pro Durchlauf oder Instanz.

- Jede Aussage MUSS auf mindestens einen Eintrag verweisen, und jeder Eintrag, auf den sie verweist, MUSS in der Eingabe enthalten sein. Eine Implementierung DARF NICHT aussagen, was kein Eintrag stützt.
- Eine Aussage verweist genau auf die Einträge, die 32.3 für ihre Art aufführt: nicht mehr und nicht weniger.
- Auf einen Eintrag wird so verwiesen, wie er steht. Ein Bericht DARF die Einträge, auf die er verweist, NICHT verändern oder zusammenfassen; ein Leser folgt dem Verweis zum Eintrag selbst.

### 32.3 Teile und Aussagen

Sofern eine Zeile nichts anderes sagt, wird für jeden Eintrag des genannten Typs eine Aussage gemacht, in der Reihenfolge der Durchläufe (nach Start, dann nach Durchlauf-ID) und in `seq`-Reihenfolge, und sie verweist auf diesen Eintrag. Wo ein Fakt keinen aufgezeichneten Wert hat, ist er `null`. `node_name` fällt auf `node_id` zurück.

| Teil | Art | Eine Aussage pro | Fakten | Verweist auf |
|---|---|---|---|---|
| `operation` | `run` | Behaltener Durchlauf, Kind-Durchläufe eingeschlossen | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `status` (`completed`, `failed`, `cancelled`, `in_progress`), `started_at`, `ended_at`, `journey_instance_id`, `principal` (wer den Durchlauf gestartet hat, 30.6), `depth` (0, sofern nicht aufgezeichnet), `parent_run_id` und `root_run_id` (24.2; `null` für einen Durchlauf der Tiefe 0) | `run.started` und das Ereignis, das den Durchlauf beendet hat |
| | `journey` | Behaltene Instanz einer Customer Journey | `journey_id`, `journey_instance_id`, `subject_key`, `status`, `started_at`, `ended_at` | `journey.started` und `journey.completed` oder `journey.abandoned` |
| | `migration` | `run.migrated` (25.5) | `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted`, `data_changes` (die Anzahl der Änderungen), `principal` (wer den Durchlauf verschoben hat) | Diesen Eintrag |
| | `authorization_allowed` | `authorization.decided` mit Entscheidung `allow` (30.6): jede erlaubte Freigabe unter einer Vier-Augen-Regel und die übrigen erlaubten Entscheidungen, die ein Deployment mit `record_allows` aufzeichnet | `run_id`, `node_name` (`null` für eine Entscheidung über den Durchlauf), `action`, `principal`, `resource`, `rule`, `approval` (`given` und `required`, oder `null`) | Diesen Eintrag |
| `models` | `model` | Modell und Knoten, über alle `model_selection`-Einträge (12.3) mit einem `model` | `provider`, `model` (die ID des Modells wie aufgezeichnet, also die Version, die sein Anbieter ihm gibt), `requested`, `tier`, `node_id`, `node_name`, `uses` | Jede gezählte `model_selection` |
| | `route` | `model_route`-Eintrag (12.5) | `run_id`, `node_name`, `decision` | Diesen Eintrag |
| | `model_decision` | `decision.evaluated` mit Methode `model` (16.4) | `run_id`, `node_name`, `option`, `confidence` | Diesen Eintrag |
| `oversight` | `human_decision` | `activity.completed`, dessen Akteur `human` ist oder das auf ein `contract.escalated` oder ein `guardrail.triggered` mit Aktion `escalate` folgt, am selben Knoten und Token, seit das Token den Knoten zuletzt erreicht hat (`token.moved` oder `token.created`) oder dort zuletzt einen Versuch begonnen hat (`activity.started`) (seit das Token den Knoten erreicht hat, wenn der Besuch keinen hat) | `run_id`, `node_name`, `escalated`, `escalated_by` (`contract`, `guardrail` oder `null`), `decided_at`, `principal` (wer entschieden hat: der `principal` des Abschlusses, sonst der des zitierten `token.resumed`, sonst `null`), `approvals` (die `approvals` des Abschlusses, jeweils `id` und `kind`, in Reihenfolge; leer ohne Vier-Augen-Regel), `approvers` (die Anzahl unterschiedlicher IDs darunter), `approvals_required` (das `required` der letzten zitierten erlaubten Freigabe, sonst `null`) | Den Abschluss sowie `token.waiting`, `token.resumed`, `contract.escalated`, `contract.checked` mit `decided_by: human`, `guardrail.triggered` mit Aktion `escalate` und `authorization.decided` mit Entscheidung `allow` und Aktion `complete_task` oder `approve`, an diesem Knoten und Token seit dem letzten `activity.started` |
| | `escalation` | `contract.escalated` (11.5) | `run_id`, `node_name`, `code` | Diesen Eintrag |
| | `guardrail_escalation` | `guardrail.triggered` mit Aktion `escalate` (31.5) | Die Leitplanken-Fakten (siehe unten) | Diesen Eintrag |
| | `separation_of_duties` | `authorization.decided` mit Entscheidung `deny` und Grund `separation_of_duties` oder `four_eyes` (30.3) | `run_id`, `node_name`, `action`, `principal`, `rule`, `reason` | Diesen Eintrag |
| | `cancellation` | `run.cancelled` (5.8) | `run_id`, `reason` | Diesen Eintrag |
| `outcomes` | `contract` | `contract.checked` | `run_id`, `node_name`, `attempt`, `passed`, `violations` (der Name jeder verletzten Klausel), `decided_by` (`engine`, sofern nicht aufgezeichnet) | Diesen Eintrag |
| | `verification` | `verification.completed` | `run_id`, `node_name`, `attempt`, `mode`, `verdict`, `score` | Diesen Eintrag |
| `refusals` | `tool_refused` | `tool.failed` mit `invoked: false` (17.3) | `run_id`, `node_name`, `tool`, `link`, `code` | Diesen Eintrag |
| | `context_denied` | `context.denied` (22.3) | `run_id`, `node_name`, `context_name`, `reason` | Diesen Eintrag |
| | `authorization_denied` | `authorization.decided` mit Entscheidung `deny` (30.6) | `run_id`, `node_name` (`null` für eine Entscheidung über den Durchlauf), `action`, `principal`, `resource`, `rule` (`null`, wenn keine entschieden hat), `reason` | Diesen Eintrag |
| | `guardrail_blocked` | `guardrail.triggered` mit Aktion `block` (31.5), eine Prüfung, die geschlossen fehlgeschlagen ist, eingeschlossen | Die Leitplanken-Fakten (siehe unten) | Diesen Eintrag |
| `failures` | `attempt_failed` | `activity.failed` | `run_id`, `node_name`, `attempt`, `code` | Diesen Eintrag |
| | `dead_letter` | `activity.dead_lettered` | `run_id`, `node_name`, `attempts` | Diesen Eintrag |
| | `tool_failed` | `tool.failed`, nicht verweigert | `run_id`, `node_name`, `tool`, `link`, `code` | Diesen Eintrag |
| | `run_failed` | `run.failed` | `run_id` | Diesen Eintrag |
| | `journey_stalled` | `journey.stalled` einer behaltenen Instanz einer Customer Journey | `journey_instance_id`, `stage_id`, `run_id` | Diesen Eintrag |
| `compensations` | `compensation` | `activity.compensated` oder `activity.compensation_failed` | `run_id`, `node_name`, `compensates`, `succeeded` | Diesen Eintrag |
| `service_levels` | `sla` | `sla.warning` oder `sla.breached` | `run_id`, `node_name` (`null` für einen Workflow), `level` (`warning`, `breach`), `scope`, `elapsed_ms`, `limit` (`threshold` oder `max_time`), `action` | Diesen Eintrag |
| `tools` | `target` | Link (17.5), über alle Tool-Ereignisse; ein Aufruf ohne Link wird unter `tool:<name>` gruppiert | `link`, `tools` (Namen, sortiert), `calls` (`tool.invoked`), `completed`, `failed`, `refused` | Jedes Tool-Ereignis dieses Links |
| `data` | `run_payloads` | Durchlauf mit mindestens einer Payload: der `input` von `run.started` und `activity.started`, der `output` von `activity.completed`, die `arguments` von `tool.invoked`, das `result` von `tool.completed` | `run_id`, `mode` (`full`, `hash`, `none` oder `mixed`, wenn sie sich unterscheiden), und die Anzahl der Payloads `full`, `hash` (ein Objekt, das nur `sha256` enthält) und `none` (fehlend) (9.4) | Jedes Ereignis, das eine Payload trägt |
| | `context` | Kontextname, über `context.read`, `context.written` und `context.denied` | `context_name`, `reads`, `writes`, `denied` | Diese Einträge |
| `retention` | `held` | Der Bericht: eine Aussage | `runs`, `child_runs`, `events`, `journey_instances`, `journey_events`, `oldest_record`, `newest_record` | Jeden Eintrag, eines Durchlaufs oder einer Customer Journey, zum ältesten und zum neuesten Zeitpunkt |
| | `gap` | Durchlauf, dessen Journal eine `seq` zwischen 1 und seiner letzten oder `run.started` fehlt, Kind-Durchläufe eingeschlossen | `run_id`, `missing` (die Sequenznummern), `starts` | Für jede fehlende Nummer die Einträge unmittelbar davor und unmittelbar danach; für ein Journal, dem lediglich `run.started` fehlt, seinen ersten Eintrag |
| `guardrails` | `guardrail` | `guardrail.triggered` (31.7), unabhängig von seiner Aktion | Die Leitplanken-Fakten | Diesen Eintrag |

Die **Leitplanken-Fakten** eines `guardrail.triggered` sind `run_id`, `node_name`, `attempt` (`null` im Prüfpunkt `input`), `guardrail_id`, `name`, `source`, `stage`, `check` (die Art der Prüfung), `action`, `categories` (die unterschiedlichen Kategorien, sortiert), `findings` (die Anzahl der Befunde), `by_category` (für jede Kategorie, in sortierter Reihenfolge, die Anzahl ihrer Befunde), `tool` (bei `tool_call` und `tool_result`, sonst `null`) und `failed_closed` (`true`, wenn der Eintrag einen `error` hat, 31.5). Eine Aussage enthält niemals den Text, den eine Leitplanke gefunden hat, oder den Wert, den sie geprüft hat: Der Eintrag enthält keines von beiden (31.7), und ein Bericht fügt ihm nichts hinzu. Jeder Leitplanken-Eintrag wird im Teil `guardrails` ausgesagt; einer, dessen Aktion `block` ist, zusätzlich in `refusals`, und einer, dessen Aktion `escalate` ist, in `oversight`, sodass jeder dieser Teile seine eigene Frage vollständig beantwortet. Ebenso ist ein Tool-Aufruf, den eine Leitplanke oder die Richtlinie verweigert hat, ein `tool.failed` mit `invoked: false`, ausgesagt als `tool_refused` neben `guardrail_blocked` oder `authorization_denied`, und eine Ablehnung durch eine Funktionstrennung oder eine Vier-Augen-Regel wird in `refusals` und in `oversight` ausgesagt.

Wer was getan hat, ist aufgezeichnet, wenn das Deployment einen Abschnitt `authorization` hat (30.6): wer jeden Durchlauf gestartet und wer ihn verschoben hat, welche Identität jede Aktivität ausgeführt hat, wer die Aufgabe jeder Person abgeschlossen hat und, unter einer Vier-Augen-Regel, jeder Freigebende. Ein Fakt `principal` ist der Principal, wie das Journal ihn nennt, seine `id` und seine `kind`; seine Attribute werden niemals ins Journal geschrieben, und ein Bericht hat keine.

Die `summary` jedes Teils gibt Zählungen über seine Aussagen: für `operation` die Durchläufe nach Status, die `child_runs`, die Customer Journeys, die `migrations` und die `authorizations_allowed`; für `models` die unterschiedlichen Modelle, die Auswahlen, Routen und Modellentscheidungen; für `oversight` die menschlichen Entscheidungen, die **Übersteuerungen** (menschliche Entscheidungen über ein eskaliertes Ergebnis: Eine Person hat anstelle eines abgelehnten automatisierten Ergebnisses entschieden, nach einem `contract.escalated` oder einer Leitplanke, die im Prüfpunkt `output` eskaliert hat), die Eskalationen, die `guardrail_escalations`, `four_eyes` (die menschlichen Entscheidungen mit Freigaben), `separation_of_duties` und die Abbrüche; für `outcomes` die geprüften und bestandenen Verträge und Verifikationen, insgesamt und nach Aktivität; für `refusals` die Verweigerungen von Tool-Aufrufen und von Kontextschreibvorgängen, die Ablehnungen durch `authorization` und die `guardrails`, die blockiert haben, die Tool-Verweigerungen nach Code sowie `authorization_by_reason`, die Ablehnungen für jeden Grund; für `failures` die fehlgeschlagenen Versuche, Dead Letters, Tool-Fehler, fehlgeschlagenen Durchläufe und gestockten Customer Journeys sowie die fehlgeschlagenen Versuche nach Code; für `compensations` die erfolgreichen und die fehlgeschlagenen; für `service_levels` die Warnungen und Verletzungen; für `tools` die Ziele und Aufrufe; für `data` die Durchläufe nach Payload-Modus und die Payloads nach Art; für `retention` die gehaltenen Einträge, die `child_runs` unter den Durchläufen, den ältesten und den neuesten, `held_for_ms` (vom ältesten Eintrag bis `as_of`) und die Durchläufe mit Lücken; für `guardrails` die ausgelösten Einträge (`triggered`), die unterschiedlichen `guardrails`, `by_action` (jede der fünf Aktionen aus 31.5), `by_stage` (jeder der vier Prüfpunkte aus 31.3), `by_check` und `by_category` (die Befunde jeder Kategorie) sowie diejenigen, die geschlossen fehlgeschlagen sind (`failed_closed`).

Der Teil `guardrails` folgt auf `retention`, damit jeder der elf Teile davor seine Position in `parts` für einen Leser behält, der sie nach Position nimmt.

### 32.4 Wofür jeder Teil als Nachweis dienen kann

Jeder Teil nennt die Bestimmungen, für die seine Einträge relevant sind. Die Verordnung (EU) 2024/1689 (KI-Verordnung) ist der Referenzfall; das NIST AI Risk Management Framework 1.0 und ISO/IEC 42001:2023 werden auf der Ebene ihrer Funktionen und Abschnitte genannt, damit derselbe Bericht einer Organisation dient, die nach ihnen arbeitet. Die Zuordnung ist informativ. Sie sagt, dass ein Eintrag für eine Pflicht relevant ist; sie sagt niemals, dass die Pflicht erfüllt ist.

| Teil | KI-Verordnung | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|---|
| `operation` | Art. 12 Abs. 1 Aufzeichnung über die gesamte Lebensdauer; Art. 12 Abs. 2 Protokollierung zur Überwachung des Betriebs; Art. 26 Abs. 5 Betreiber überwachen den Betrieb | MEASURE | 9.1, Anhang A.6 |
| `models` | Art. 12 Abs. 2; Art. 13 Abs. 3 Buchst. b Merkmale und Leistung | MAP, MEASURE | Anhang A.6 |
| `oversight` | Art. 13 Abs. 3 Buchst. d Maßnahmen zur menschlichen Aufsicht; Art. 14 Abs. 4 Beaufsichtigen, Außerkraftsetzen oder Rückgängigmachen einer Ausgabe, Unterbrechen des Systems; Art. 26 Abs. 2 Aufsicht durch kompetente Personen; für die Systeme nach Anhang III Nummer 1 Buchstabe a Art. 14 Abs. 5 Überprüfung durch mindestens zwei natürliche Personen und Art. 12 Abs. 3 Buchst. d deren Identifizierung | GOVERN, MANAGE | Anhang A.3, Anhang A.9 |
| `outcomes` | Art. 13 Abs. 3 Buchst. b; Art. 15 Abs. 1 Genauigkeit und Robustheit; Art. 15 Abs. 3 Genauigkeitsgrade und ihre Kennzahlen | MEASURE | 9.1 |
| `refusals` | Art. 12 Abs. 2 Ermittlung von Risikosituationen; Art. 15 Abs. 4 Widerstandsfähigkeit gegenüber Fehlern und Störungen; Art. 15 Abs. 5 Widerstandsfähigkeit gegen Versuche Unbefugter, Verwendung oder Ausgaben zu verändern | GOVERN, MANAGE | Anhang A.6 |
| `failures` | Art. 12 Abs. 2; Art. 15 Abs. 4; Art. 26 Abs. 5 | MANAGE | Anhang A.6 |
| `compensations` | Art. 15 Abs. 4 Pläne für den Fehlerfall (Fail-Safe) | MANAGE | |
| `service_levels` | Art. 12 Abs. 2; Art. 26 Abs. 5 | MEASURE, MANAGE | |
| `tools` | Art. 12 Abs. 2; Art. 26 Abs. 5 | MAP (Dritte) | Anhang A.10 |
| `data` | Art. 12 Abs. 1; Art. 26 Abs. 6 Aufbewahrung der Protokolle, vorbehaltlich des Rechts zum Schutz personenbezogener Daten | GOVERN | Anhang A.7 |
| `retention` | Art. 12 Abs. 1; Art. 13 Abs. 3 Buchst. f Erfassung, Speicherung und Interpretation der Protokolle; Art. 26 Abs. 6 Aufbewahrung der Protokolle für mindestens sechs Monate, sofern anderes Recht nichts anderes vorsieht | GOVERN | Anhang A.6 |
| `guardrails` | Art. 12 Abs. 2; Art. 14 Abs. 4 Überwachung auf Anomalien und Übergabe der Arbeit an eine Person; Art. 15 Abs. 4; Art. 15 Abs. 5 Cybersicherheit, Eingaben, die das Modell manipulieren sollen (Prompt Injection), eingeschlossen | MEASURE, MANAGE | Anhang A.6, Anhang A.7 |

Eine Leitplanke, die nichts gefunden hat, wird nicht aufgezeichnet (31.7); der Teil `guardrails` sagt also, worauf die Leitplanken reagiert haben, nicht, was sie untersucht haben; und Erkennung ist eine Untergrenze, keine Abwehr (31.4.2). Seine Einträge sind ein Nachweis, dass eine Maßnahme gegen manipulierte Eingaben vorhanden war und gegriffen hat; sie sind kein Nachweis, dass keine Manipulation durchgekommen ist. Autorisierungseinträge (Abschnitt 30) zeigen, wem etwas erlaubt und wem etwas verweigert wurde, nach welcher Regel; sie zeigen nicht, dass die Richtlinie die richtige war. Artikel 12 Absatz 3 und Artikel 14 Absatz 5 betreffen die Systeme zur biometrischen Fernidentifizierung nach Anhang III Nummer 1 Buchstabe a; eine Vier-Augen-Regel (30.3) ist das Mittel, mit dem ein Workflow ein Ergebnis von zwei Personen bestätigen lässt, und die Aussage `human_decision` nennt sie.

Artikel 26 Absatz 6 verlangt von einem Betreiber, die Protokolle unter seiner Kontrolle für einen der Zweckbestimmung des Systems angemessenen Zeitraum aufzubewahren, mindestens sechs Monate, sofern anderes Recht nichts anderes vorsieht. Der Teil `retention` sagt, welche Einträge gehalten werden und über welche Spanne; er beurteilt nicht, ob dieser Zeitraum eingehalten ist, denn das hängt davon ab, wann das System in Betrieb genommen wurde, und von anderem Recht, insbesondere zum Schutz personenbezogener Daten.

### 32.5 Ausgabe

Ein Bericht ist Daten (JSON). Eine Implementierung SOLLTE ihn auch als Dokument darstellen, das eine Person liest: als Markdown oder als eine eigenständige HTML-Seite, die jeweils zuerst den Hinweis bringt, dann jeden Teil mit seiner Frage, den Bestimmungen, denen er dienen kann, seiner Zusammenfassung und jeder Aussage mit ihren Verweisen. Die Referenzimplementierungen liefern ihn mit `compute_evidence`, `awa evidence <dir-or-journals...> [--from --to] [--workflow ...] [--format json|md|html]` und `GET /api/v1/evidence?from=&to=&workflow_id=&format=`. Der Befehl liest Laufzeitverzeichnisse (19.10) als Dateien, ohne sie als Host zu öffnen, sodass ein Bericht erstellt werden kann, während ein Host läuft.

### 32.6 Was ein Bericht nicht tut

Ein Bericht bewertet weder die Risikoeinstufung noch die Zweckbestimmung, eine Konformitätsbewertung, die technische Dokumentation, ein Qualitätsmanagementsystem, eine Grundrechte-Folgenabschätzung oder die Meldung schwerwiegender Vorfälle; er kann sie unterstützen. Er zeigt nicht, dass ein Journal nicht verändert wurde, über das hinaus, was seine Sequenznummern zeigen (32.3, `gap`): Die Einträge unversehrt zu halten, ist Sache des Betreibers. Die Begründung eines Akteurs im Journal ist seine eigene Darstellung (9.2), und ein Bericht stellt sie niemals als mehr dar. Die Einhaltung des Rechts zum Schutz personenbezogener Daten wird nicht bewertet. Ebenso wenig, ob die Richtlinie (Abschnitt 30) und die Leitplanken (Abschnitt 31) des Deployments die richtigen waren: Der Bericht sagt aus, was sie entschieden und gefunden haben, nicht, was sie unbemerkt durchgelassen haben.

### 32.7 Konformität

Die Stufe `evidence` hat ihre eigenen Fälle, in `spec/conformance/evidence/` (Anhang A): eine Aufzeichnung, die Optionen eines Berichts, die Zusammenfassungen und Aussagen, die er enthalten muss, mit ihren genauen Verweisen, Aussagen, die er nicht enthalten darf, und die Teile in ihrer Reihenfolge. Sie umfassen Leitplanken jeder Aktion und jedes Prüfpunkts, Autorisierungsablehnungen und erlaubte Freigaben unter Vier-Augen-Regeln und Regeln der Funktionstrennung, Kind-Durchläufe, die mit ihrem Durchlauf der Tiefe 0 nach Zeitraum und nach Workflow behalten werden, und eine Migration mit ihrem Principal. Die Darstellung der neuen Aussagen als Markdown und HTML sowie die HTTP-Route über einen Host, dessen Durchläufe Kind-Durchläufe haben, sind durch `sdk/typescript/tests/evidence.test.ts` und `sdk/python/tests/test_evidence_evaluation.py` festgelegt.

## 33. Evaluierung

Ein Journal hält fest, was einem KI-Agenten übergeben wurde und ob das, was er hervorgebracht hat, angenommen wurde. Über viele Durchläufe aufbewahrt, bilden diese Einträge einen Evaluierungsdatensatz aus echter Arbeit. Dieser Abschnitt legt fest, wie ein solcher Datensatz aufgebaut wird, wie ein Kandidat (ein anderes Modell, ein anderer Prompt oder ein anderer Workflow) daran bewertet wird und wie ein Kandidat im Schatten der Produktion laufen kann.

### 33.1 Fälle

Ein **Fall** ist ein Besuch eines Durchlaufs bei einer Aktivität, deren Akteur `ai_agent` ist: die Versuche, die dort vom ersten `activity.started` des Besuchs bis zu seinem Ende unternommen wurden. Ein neuer Besuch beginnt, wenn dasselbe Token die Aktivität erneut mit einer Versuchsnummer startet, die nicht größer als die letzte ist. Ein Besuch endet **angenommen** bei `activity.completed` und **abgelehnt** bei einem `token.failed` oder `activity.dead_lettered` an seinem Knoten und Token.

Ein Fall entspricht `spec/json-schema/evaluation-case.schema.json`:

| Feld | Inhalt |
|---|---|
| `id` | `<run_id>:<activity_id>:<n>`, der n-te Besuch des Durchlaufs bei dieser Aktivität |
| `workflow_id`, `workflow_version`, `run_id`, `activity_id`, `activity_name` | Wo er aufgezeichnet wurde |
| `input` | Der `input` des ersten `activity.started` des Besuchs: was dem Agenten übergeben wurde |
| `label` | `accepted` oder `rejected` |
| `accepted_by` | Für einen angenommenen Fall das Erste, das zutrifft: `person`, wenn der Besuch eskaliert wurde (11.5); `verification`, wenn eine Verifikation des angenommenen Versuchs bestanden wurde; `contract`, wenn eine Vertragsprüfung des angenommenen Versuchs bestanden wurde; andernfalls `unchecked` |
| `outcome` | Für einen angenommenen Fall das angenommene Ergebnis (11.1) |
| `rejected_by` | Für einen abgelehnten Fall, nach dem Code seines letzten fehlgeschlagenen Versuchs: `contract` für `CONTRACT_VIOLATION`, `verification` für `VERIFICATION_FAILED`, andernfalls `error` |
| `attempts` | Die Versuche des Besuchs |
| `rejections` | Für jeden fehlgeschlagenen Versuch sein `attempt`, sein `code` und die `terms`, die ihn abgelehnt haben: die verletzten Vertragsklauseln oder die nicht erfüllten Verifikationskriterien |
| `tool_calls` | Jeder Aufruf des Besuchs mit seinem `tool`, seinen `arguments` und seinem `result` oder `error`, wie aufgezeichnet |
| `sources` | Die `seq` jedes Journal-Ereignisses des Besuchs, aus dem der Fall aufgebaut wurde |

Ein Besuch, der nicht beendet ist oder dessen Eingabe oder angenommene Ausgabe das Journal nicht enthält (Payload-Modus `hash` oder `none`, 9.4), ist kein Fall; der Aufbau eines Datensatzes MUSS ihn als ausgelassen melden. Besuche bei Aktivitäten anderer Akteure sind keine Fälle. Der Aufbau von Fällen MUSS deterministisch sein und DARF NICHT ein Modell aufrufen.

Ein **Datensatz** ist eine Datei von Fällen im Format JSON Lines, einer pro Zeile. Der Referenzbefehl ist `awa eval build <journals...> -o dataset.jsonl`.

### 33.2 Einen Fall erneut ausführen

Ein Fall wird unter einem **Kandidaten** erneut ausgeführt: einem Workflow (standardmäßig demjenigen, mit dem der Fall aufgezeichnet wurde) und den Engine-Optionen, unter denen seine KI-Agenten laufen. Die Aktivität des Kandidaten ist die mit der `activity_id` des Falls. Der Fall wird durch kontrafaktisches Nachspielen (Abschnitt 20) eines auf diese eine Aktivität reduzierten Workflows ausgeführt, mit einem Journal, das nur enthält, was der Fall aufgezeichnet hat:

- Dem Agenten wird der `input` des Falls übergeben;
- jeder Tool-Aufruf wird mit dem aufgezeichneten Ergebnis für dasselbe Tool und dieselben Argumente beantwortet; ein Aufruf ohne ein solches schlägt mit `REPLAY_UNRECORDED` fehl, wird aufgeführt und nicht ausgeführt (20.2). Außerhalb der Engine wird nichts aufgerufen außer dem Modell des Kandidaten;
- der Ergebnisvertrag und die Verifikation des Kandidaten gelten, in der Reihenfolge von 11.3, mit ihren Budgets;
- es wird nicht eskaliert: Während einer Evaluierung wird keine Person gefragt, daher wird ein Ergebnis, das der Vertrag eskalieren würde, abgelehnt;
- Kontexte und Wissen werden nicht übergeben: Das Journal enthält nur Hashes der Kontexte, die eine Aktivität gelesen hat (22.2), und Wissen ist nicht Teil eines Falls.

Ein Fall, der mit einem anderen Workflow aufgezeichnet wurde oder eine Aktivität betrifft, die der Kandidat nicht hat, wird nicht evaluiert und MUSS als übersprungen aufgeführt werden.

### 33.3 Bewertungen

Für jeden evaluierten Fall gibt das Ergebnis an, ob das Ergebnis des Kandidaten angenommen wurde (`accepted`), wie viele Versuche es brauchte, ob sein letztes Ergebnis den Vertrag erfüllte und die Verifikation bestand (`null`, wo keine galt), ob ein angenommenes Ergebnis dem aufgezeichneten gleicht (kanonisches JSON, 9.4) und welche Tool-Aufrufe keine Aufzeichnung hatten.

Ein Fall hat sich **verschlechtert**, wenn er bei der Aufzeichnung angenommen wurde und das Ergebnis des Kandidaten nicht; er hat sich **verbessert**, wenn er bei der Aufzeichnung abgelehnt wurde und das des Kandidaten angenommen wird. Jeder andere Fall ist gleich (`same`).

Der Bericht entspricht `spec/json-schema/evaluation-report.schema.json`. Für jede Aktivität und insgesamt gibt er Quoten als `{value, n}` an, mit `value` `null`, wenn `n` 0 ist (21.1):

| Quote | Über |
|---|---|
| `recorded_rate` | Bei der Aufzeichnung angenommene Fälle, über alle Fälle |
| `pass_rate` | Fälle, die der Kandidat angenommen bekam, über alle Fälle |
| `contract_pass_rate` | Fälle, deren letztes Ergebnis des Kandidaten seinen Vertrag erfüllte, über die Fälle, in denen ein Vertrag geprüft wurde |
| `verification_pass_rate` | Fälle, deren letztes Ergebnis des Kandidaten die Verifikation bestand, über die Fälle, in denen es verifiziert wurde |
| `same_outcome_rate` | In beiden angenommene Fälle mit gleichem Ergebnis, über die in beiden angenommenen Fälle |

Er führt die Verschlechterungen und die Verbesserungen auf, nach Fall und Aktivität, mit dem Grund. Der Referenzbefehl `awa eval run <workflow> dataset.jsonl [--candidate changed.awa.json] [--providers ...]` schreibt den Bericht als Markdown oder JSON und endet mit Status 2, wenn es eine Verschlechterung gibt, sodass ein Datensatz eine Änderung von Modell, Prompt oder Vertrag absichern kann.

### 33.4 Determinismus

Mit demselben Datensatz, demselben Kandidaten-Workflow und einem Modell, das dieselbe Anfrage auf dieselbe Weise beantwortet, MUSS eine Evaluierung denselben Bericht ergeben. Nichts darin hängt von der Uhr ab.

### 33.5 Schattendurchläufe

Ein Host KANN einen **Schatten** betreiben: einen Kandidaten-Workflow oder ein Kandidatenmodell neben der Produktion. Sein Zweck ist zu sehen, wie sich der Kandidat bei echter Arbeit verhalten würde, bevor er die Produktion ersetzt.

- Der Schatten eines Produktionsdurchlaufs wird ausgeführt, wenn der Produktionsdurchlauf endet, `completed` oder `failed`, durch kontrafaktisches Nachspielen (Abschnitt 20) des Produktionsjournals unter dem Kandidaten. Er erhält dieselbe Eingabe und dieselben Geschäftsereignisse in derselben Reihenfolge; Tools, Personen, Anwendungen und Roboter werden aus der Aufzeichnung der Produktion beantwortet. Nur die KI-Agenten, Modellentscheidungen und Prüfmodelle (Judges) des Kandidaten laufen.
- Ein Schatten DARF NICHT auf die Welt einwirken: Er DARF NICHT eine Tool-Bindung ausführen, eine Person fragen, ein Geschäftsereignis veröffentlichen oder zu Wissen destilliert werden, gleich welche Optionen er erhält. Ein Host gibt einem Schatten nur Optionen, die nicht handeln können: Modellanbieter und Stufen, das Standardmodell, die Verifikation, zu lesendes Wissen und den Akteur, der KI-Agenten ausführt.
- Ein Schatten DARF die Produktion NICHT verändern: weder ihr Ergebnis noch ihr Journal noch den Zustand des Hosts. Ein Schatten, der nicht laufen kann (ein Produktionsjournal, das mit Payload-Modus `hash` oder `none` aufgezeichnet wurde), wird als nicht gelaufen aufgezeichnet, mit dem Grund.
- Ein abgebrochener Durchlauf wird nicht gespiegelt: Was ihn beendet hat, wurde außerhalb des Durchlaufs entschieden.
- Der Schatten hat sein eigenes Journal und seine eigene Durchlauf-ID. Er wird mit dem der Produktion verglichen wie im Bericht aus 20.3; die Durchläufe **gehen auseinander**, wenn sich ihr Status oder ihr Pfad unterscheiden oder das Urteil eines Knotens nicht `same` ist.
- Der Host berichtet, pro Workflow, die Kennzahlen aus Abschnitt 21 für die Produktion und für ihren Schatten sowie die Durchläufe, in denen sie auseinandergehen. Zeitkennzahlen sind nicht vergleichbar: Ein Schatten wartet nicht (20.1).

Die Referenz-Hosts nehmen einen Schatten als Option (`shadow` von `AwaRuntime`) und halten seine Vergleiche im Speicher; ein Host, der neu startet, behält sie nicht. Ein Schatten, der vor dem Ende der Produktion neben ihr läuft, liegt außerhalb des Geltungsbereichs: Die aufgezeichneten Ergebnisse, die für die Welt einstehen, existieren erst, wenn die Produktion sie hat.

### 33.6 Konformität

Die Stufe `evaluation` deckt 33.1 bis 33.4 ab. Ihre Fälle liegen in `spec/conformance/evaluation/` (Anhang A): Journale hinein und ein Datensatz heraus; ein Datensatz und ein geskripteter Kandidat hinein und Bewertungen heraus. Schattendurchläufe (33.5) haben keine sprachunabhängigen Fälle. Ein Schatten ist eine Anordnung eines Hosts rund um das kontrafaktische Nachspielen, dessen Vergleich durch die Fälle von `replay` und dessen Kennzahlen durch die Fälle von `measures` festgelegt sind; was bleibt, nämlich dass ein Schatten niemals handelt und niemals die Produktion verändert, hängt davon ab, wie ein Host mit der Außenwelt verbunden ist, was ein Fall nicht für jeden Host angeben kann. Es wird durch Unit-Tests in beiden SDKs festgelegt (`sdk/typescript/tests/shadow.test.ts`, `sdk/python/tests/test_evidence_evaluation.py`), mit einem Tool, das eine Datei schreiben würde.

## Anhang A. Konformitätssuite

`spec/conformance/` enthält sprachunabhängige Fälle.

**Ausdrucks- und Eintragstabellen.** `expressions.json` enthält Bedingungsausdrücke (Abschnitt 6) mit den Daten, gegen die sie ausgewertet werden, und ihren Ergebnissen. `unary-tests.json` enthält Einträge von Entscheidungstabellen (5.5.1) mit Werten und Ergebnissen. Beide führen Eingaben auf, die abgelehnt werden müssen. Eine Implementierung der Stufe `core` MUSS die erste reproduzieren; eine der Stufe `decision` die zweite.

**Dokumentfälle** (`documents/*.json`) geben jeweils ein `document` an, ob es gültig ist (`valid`), und für ungültige Dokumente den Prüfschritt (`stage`), in dem es abgelehnt werden muss (`schema` oder `integrity`), sowie den `error_code`. Ein Dokumentfall KANN ein `level` angeben; er gehört dann zu dieser Stufe (zum Beispiel `guardrails`, 31.11) statt zu `document`.

**Ausführungsfälle** (`execution/*.json`) geben jeweils an:

| Feld | Bedeutung |
|---|---|
| `level` | Konformitätsstufe, zu der der Fall gehört |
| `spec` | Abschnitt, den der Fall testet |
| `workflow` | Der auszuführende Workflow |
| `input` | Daten, mit denen der Durchlauf beginnt |
| `actors` | Was jede Aktivität zurückgibt, nach Aktivitätsname: `output` oder `error` (optional mit einem Fehler-`code`) oder `attempts` (eine Liste davon, eine pro Ausführung; die letzte wiederholt sich) |
| `deliver` | Geschäftsereignisse, die nach dem Zur-Ruhe-Kommen des Durchlaufs zugestellt werden, in Reihenfolge (18.5) |
| `tools` | Für die Stufe `tools`: was jedes Tool vom Typ `function` zurückgibt, nach Name: `result` oder `error` |
| `model` | Für die Stufe `model_decision`: `replies`, eine pro Aufruf des Modells, die letzte wiederholt sich. Jede ist eine Stimme (`option`, `confidence`, `rationale`), ein roher `text` oder ein `error` (optional mit einem Fehler-`code`). Jede Standardstufe wird auf dieses eine Modell abgebildet |
| `model.providers`, `model.tiers` | Für die Stufe `routing`, anstelle von `model.replies`: die bei der Engine registrierten Anbieter, jeder mit einer `id` und entweder `replies` wie oben, pro Anbieter gezählt, oder einem `error` (optional mit einem `code`), mit dem jeder Aufruf an ihn fehlschlägt. Der zuerst aufgeführte ist der Standardanbieter. `tiers` bildet jeden Stufennamen auf eine geordnete Liste von Modellreferenzen ab; keine andere Stufe wird abgebildet |
| `actors.<name>.calls` | Tool-Aufrufe, die der Akteur in Reihenfolge macht, bevor er seine Ausgabe zurückgibt |
| `expect.status` | Der Status des Durchlaufs |
| `expect.visited` | Aktivitätsnamen in Ausführungsreihenfolge, ein Eintrag pro Ausführung |
| `expect.visited_unordered` | Dasselbe, wo parallele Zweige die Reihenfolge unbestimmt lassen |
| `expect.not_visited` | Aktivitätsnamen, die nicht ausgeführt worden sein dürfen |
| `expect.data` | Eine Teilmenge, die die Daten irgendeines Tokens enthalten müssen |
| `expect.error_matches` | Ein regulärer Ausdruck, auf den der `_error` irgendeines Tokens passen muss |
| `expect.journal` | Ereignistypen, die im Journal in dieser Reihenfolge erscheinen müssen; andere Ereignisse dürfen dazwischen stehen |
| `expect.journal_contains` | Teilereignisse, von denen jedes in irgendeinem Journal-Ereignis enthalten sein muss |
| `expect.journal_excludes` | Ereignistypen, die nicht erscheinen dürfen |
| `expect.journal_count` | Für einen Ereignistyp, wie oft genau er erscheinen muss |
| `expect.journal_mentions` | Jeder gibt ein partielles `event` und eine Liste `mentions` an: Irgendein Journal-Ereignis muss das partielle Ereignis enthalten und jede dieser Zeichenketten in seinen `data` haben, als JSON serialisiert. Für Einträge, deren Wortlaut der Implementierung überlassen ist, die aber etwas nennen müssen, etwa ein Modell |
| `expect.model_calls` | Wie oft genau das Modell aufgerufen worden sein muss, über alle Anbieter |
| `expect.provider_calls` | Für eine Anbieter-ID, wie oft genau dieser Anbieter aufgerufen worden sein muss |

Ein Runner ersetzt jeden Akteur durch einen, der `actors` folgt, führt den Workflow aus und vergleicht. Eine Aktivität, die nicht in `actors` aufgeführt ist, gibt ein leeres Objekt zurück.

Ausführungsfälle der Stufe `guardrails` ergänzen: in `options` `guardrails`, die Leitplanken des Deployments, die der Engine mit ihrer Konfiguration übergeben werden (31.1); `classifiers`, für den Namen jedes Klassifikators, den das Deployment registriert, das Urteil, das er jedes Mal gibt (`flagged` und `categories`); und in `expect` `given_inputs`, für einen Aktivitätsnamen, eine Teilmenge, die die Eingabe enthalten muss, die ihr Akteur bei ihrer letzten Ausführung erhalten hat (der Engine vorbehaltene Eigenschaften ausgenommen), `journal_excludes_text`, Zeichenketten, die kein Journal-Ereignis irgendwo enthalten darf, als JSON serialisiert, und `guardrail_sources`, die `source` jedes `guardrail.triggered`, in Journal-Reihenfolge. Ein Prüfmodell (Guard Model) wird als `model.replies` geskriptet, jede Antwort ein `text`.

**Customer-Journey-Fälle** (`journeys/*.json`) geben jeweils `workflows`, `journeys`, `actors` wie oben, eine Startzeit `start` für die Uhr des Falls, optional `limits`, die Grenzen, die der Host anstelle der Referenzgrenzen erhält (`runs_per_operation` und `steps_per_run`, 19.11; `tokens`, 13.1), und `steps` an, die in Reihenfolge ausgeführt werden:

| Schritt | Bedeutung |
|---|---|
| `{"publish": {"type", "data", "id"}}` | Der Host nimmt dieses Geschäftsereignis an. `expect.accepted` sagt, ob er es annehmen muss |
| `{"advance": "P3D"}` | Die Uhr rückt um diese Dauer vor |
| `{"tick": true}` | Der Host lässt Zeit vergehen. `expect.timed_out_runs` sagt, wie viele Wartezustände ablaufen müssen |
| `{"restart": true}` | Der Host wird verworfen, und ein neuer stellt aus dem wieder her, was der erste aufbewahrt hat (19.10) |

Ein Akteur-Skript KANN `takes` angeben, eine Dauer, um die die Aktivität die Uhr vorrückt. `expect` gibt `instance_count`, `transitions` und `instances` an: Jede nennt eine `journey` und optional einen `subject_key` und kann `status`, `stage_id`, `stalled`, `sentiment`, `goals_reached`, `runs` (ihre Status in Reihenfolge), `data` (eine Teilmenge), `events` (Typen in dieser Reihenfolge, andere dazwischen erlaubt), `events_exact`, `events_count`, `events_contain` (Teilereignisse; `has` führt Pfade auf, die vorhanden sein müssen) und `run_journal` (Typen in Reihenfolge im Journal des ersten Durchlaufs) angeben.

**Fälle mit gemeinsamem Speicher** (`shared-store/*.json`) sind Customer-Journey-Fälle, die von mehreren Hosts auf einem Speicher gespielt werden (Abschnitt 29). Sie ergänzen `hosts`, die Namen der Hosts, die alle zu Beginn auf einem leeren Speicher gestartet werden, jeder mit den Workflows und Customer Journeys des Falls und seinen geskripteten Akteuren. Ein Schritt wird von dem Host ausgeführt, den er in `host` nennt. Neben den Schritten der Customer-Journey-Fälle:

| Schritt | Bedeutung |
|---|---|
| `{"together": [<step>, ...]}` | Die Schritte, jeder durch seinen eigenen Host, werden im selben Moment ausgeführt. In `expect` ist `accepted`, wie viele der Ereignisse zwischen ihnen angenommen wurden, und `timed_out_runs` und `stalled_journeys` werden über die Hosts summiert |
| `{"host": "a", "publish": {...}, "stops_before_keeping": true}` | Der Host erledigt die gesamte Arbeit der Annahme des Ereignisses und stoppt unmittelbar bevor das, was er getan hat, aufbewahrt wird. Seinem Aufrufer wird nicht mitgeteilt, dass das Ereignis angenommen wurde, und der Host führt keinen weiteren Schritt aus |
| `{"stop": "a"}` | Der Host stoppt zwischen zwei Operationen |
| `{"start": "a"}` | Ein Host dieses Namens startet erneut auf dem Speicher |

Das `expect` eines Tick-Schritts kann außerdem `stalled_journeys` angeben, wie viele Customer Journeys er neu als gestockt erkannt hat. Das `expect` des Falls wird von einem Host geprüft, der nicht beteiligt war und den gesamten Speicher liest; neben den Schlüsseln eines Customer-Journey-Falls gibt es `accepted_events` an, wie viele Ereignis-IDs der Speicher als angenommen hält, `run_count`, wie viele Durchläufe er aufbewahrt, und pro Instanz `run_journal_excludes`, Ereignistypen, die im Journal ihres ersten Durchlaufs nicht erscheinen dürfen. Ein Runner MUSS außerdem prüfen, dass das Journal jedes Durchlaufs ab 1 lückenlos nummeriert ist.

**Nachspielfälle** (`replay/*.json`), auf der Stufe `replay`, sofern sie kein anderes `level` angeben, geben jeweils einen `workflow`, `input` und `actors` an, die den Basisdurchlauf erzeugen; optional einen Kandidaten-Workflow `candidate`; `ai` (`recorded` oder `live`); und für `live` `candidate_actors` für die KI-Agenten. `expect` gibt `baseline_status`, `candidate_status`, `same_path`, `verdicts` nach Knotenname (20.3), `regressions` oder `regressions_at_least`, `unrecorded` (wie viele Situationen keine Aufzeichnung hatten), `divergence_after` und `error_matches` an.

Ausführungsfälle der Stufen `contexts` und `service_levels` ergänzen: im Skript eines Akteurs `contexts`, was der Akteur nach Kontextname schreibt, und `takes`, die Zeit, die die Ausführung braucht; `clock`, den Zeitpunkt, zu dem die Uhr des Falls startet und auf der dann die Engine und die Akteure laufen; in `deliver` die Schritte `{"advance": <duration>}`, der die Uhr vorrückt, und `{"check_service_levels": true, "expect": {warnings, breaches, failed}}`, der die Engine auffordert, die wartende Arbeit zu prüfen (23.2), und angibt, wie viele sie neu aufgezeichnet und wie viele Token sie fehlschlagen lassen hat; in `expect` `given_contexts`, für jede genannte Aktivität die Kontexte, die ihr Akteur bei ihrer letzten Ausführung erhalten hat (`null` für gar keine), und `contexts`, den Wert jedes Kontexts, der einen hat, wenn der Fall endet.

Ausführungsfälle der Stufe `subworkflows` ergänzen `workflows`: die anderen Workflows, die der Workflow des Falls aufrufen darf. Ein Runner übergibt der Engine diese und den Workflow des Falls selbst (24.1). `actors` skriptet die Aktivitäten aller dieser Workflows, nach Name. Das Skript eines Akteurs KANN `human_task: true` angeben: Der Akteur übergibt die Aktivität an eine Person, und das Token wartet (die `options` des Falls setzen `wait_for_human_tasks`). In `deliver` schließt `{"complete_task": {"activity": <name>, "output": <object>}}` über den Durchlauf die Aufgabe jedes Tokens ab, das an einer Aktivität dieses Namens auf eine Person wartet, im Durchlauf oder in einem von ihm aufgerufenen Durchlauf, und `resumes` sagt, wie viele es sein müssen; `{"cancel": <reason>}` bricht den Durchlauf ab (5.8). In einem Fall, dessen `options` `simulate` setzen, registriert der Runner keine Akteure, und Aktivitäten geben zurück, was `options.simulated_outputs` skriptet (24.6). `expect.subworkflow_runs` führt jeden Kind-Durchlauf in jeder Tiefe in der Reihenfolge auf, in der sie gestartet wurden: Jeder gibt Felder an, die sein Eintrag im Ergebnis des Durchlaufs haben muss (24.7), und KANN `journal`, `journal_contains` und `journal_excludes` angeben, die für das eigene Journal dieses Kind-Durchlaufs so gelten wie für das des Eltern-Durchlaufs. Ein Runner MUSS außerdem prüfen, dass das Journal jedes Kind-Durchlaufs gültig und ab 1 lückenlos nummeriert ist, dass sein `run.started` seinen Eltern-Durchlauf und die `seq` des `activity.started` des Versuchs des Eltern-Durchlaufs nennt und dass das Journal des Eltern-Durchlaufs `subworkflow.started` für ihn aufzeichnet.

Ausführungsfälle der Stufe `a2a` ergänzen `agents`: für die URL jeder Agent Card die `card` und die `replies` des Agenten. Ein Runner vertritt jeden Agenten: Ein `GET` auf die URL einer Card wird mit der Card beantwortet, und jede JSON-RPC-Anfrage an die Schnittstellen-URL, die die Card nennt, erhält die nächste Antwort dieses Agenten, wobei sich die letzte wiederholt. Eine Antwort ist `{"result": ...}` oder `{"error": ...}`, gesendet als JSON-RPC-Antwort auf die Anfrage; jede andere Adresse ist nicht erreichbar. In `deliver` gibt der Schritt `{"agent_input": <object or text>}` diese Eingabe jedem Token, das auf die Eingabe eines Agenten wartet (28.6), und `resumes` sagt, wie viele es sein müssen. In `expect` ist `agent_card_reads`, wie oft Cards gelesen wurden, `agent_requests` die JSON-RPC-Methoden jeder an einen Agenten gesendeten Anfrage, in Reihenfolge, und `agent_requests_contain` Teilanfragen, jede mit `agent` (der URL der Card), `method` und `params`, die irgendeine Anfrage enthalten muss.

**Kennzahlenfälle** (`measures/*.json`) geben jeweils `recorded` an, woraus die Kennzahlen berechnet werden, in der Form, in der ein Host exportiert (Customer Journeys mit ihren Instanzen und den Journalen ihrer Durchläufe), die `options` des Berichts (21.1) und `expect`: für die genannten Customer Journeys, Phasen, Workflows und Aktivitäten den Wert jeder aufgeführten Kennzahl, wobei `null` keinen Wert bedeutet; und, wo angegeben, die Kanäle, Artefakte, die Währung und die Liste dessen, was Aufmerksamkeit braucht. Zahlen werden mit einer Toleranz von 1e-9 verglichen.

**Wissensfälle** (`knowledge/*.json`) geben jeweils einen `workflow` und `steps` an, die in Reihenfolge gegen eine Wissensbasis ausgeführt werden, die leer beginnt:

| Schritt | Bedeutung |
|---|---|
| `{"run": "<name>", "actors", "input", "expect"}` | Der Workflow wird mit der Wissensbasis in ihrem dann aktuellen Stand ausgeführt. `actors` und `input` sind wie in einem Ausführungsfall. Der Durchlauf wird durch diesen Schritt nicht aufgenommen |
| `{"ingest": "<name>"}` | Das Journal des Durchlaufs dieses Namens wird aufgenommen (15.3) |
| `{"review": <entry>, "by": "<reviewer>"}` | Diese Person prüft den Eintrag (15.4) |
| `{"deprecate": <entry>}` | Der Eintrag wird auf `deprecated` gesetzt |

Ein Akteur-Skript KANN `reasoning` angeben (`plan`, `rationale`, `alternatives_considered`, `confidence`): die Darstellung, die der Akteur mit diesem Ergebnis meldet und die die Engine als `reasoning.recorded` ins Journal schreibt (9.2).

Ein `<entry>` beschreibt Einträge nach `type`, `node` (dem Namen des Knotens im Geltungsbereich des Eintrags), `status`, `observations`, `sources` (auf wie viele Durchläufe der Eintrag verweist) und `reviewed_by`; was er weglässt, wird nicht verglichen. In einem Schritt `review` oder `deprecate` MUSS er genau einen Eintrag der Wissensbasis beschreiben.

Das `expect` eines Durchlaufs gibt seinen `status` an; optional `given`, das für einen Aktivitätsnamen in Reihenfolge die Einträge aufführt, die ihr Akteur bei jeder Ausführung dieser Aktivität erhalten haben muss, wobei eine leere Liste keine bedeutet; und `journal_contains` wie in einem Ausführungsfall. Das `expect` des Falls gibt `entry_count` an, die Anzahl der Einträge, die die Wissensbasis am Ende enthalten muss, und `entries`: Jeder `<entry>` muss genau einen Eintrag beschreiben oder so viele, wie sein `count` sagt. Ein Runner MUSS außerdem prüfen, dass jede Quelle jedes Eintrags einen aufgenommenen Durchlauf und mindestens ein Ereignis des Journals dieses Durchlaufs nennt, jedes über seine `seq` (15.2).

**Austauschfälle** (`interchange/*.json`, Stufe `interchange`) geben jeweils eine `kind` an:

| `kind` | Gegeben | `expect` |
|---|---|---|
| `import_bpmn` | `bpmn`, ein BPMN-Dokument; optional `dmn`, eine Liste von DMN-Dokumenten | `documents`: die AWA-Dokumente, die der Import ergibt, in Reihenfolge, als JSON-Werte verglichen; oder `error_matches` |
| `import_dmn` | `dmn`, ein DMN-Dokument | `decisions`: die Entscheidungsknoten, die der Import ergibt; oder `error_matches` |
| `round_trip` | `workflow`, ein AWA-Dokument | `round_trip: true`: Der Export nach BPMN und DMN und der Import des Ergebnisses ergeben ein gleiches Dokument |
| `export_serverless_workflow` | `workflow` | `document`: das Serverless-Workflow-Dokument, und `not_mapped`: die Liste dessen, was sich nicht abbilden lässt, beide exakt verglichen |

`error_matches` ist ein regulärer Ausdruck, auf den die Meldung der Ablehnung passen muss; Ablehnungen nennen das Element nach seiner Art und seinem Bezeichner, wie in `complexGateway "G1"`. `feel.json` enthält die FEEL-Übersetzungen aus 27.10: `unary` (ein FEEL-Eingabeeintrag und der AWA-Eintrag, zu dem er wird), `unary_invalid` (abzulehnendes FEEL), `unary_export` (ein AWA-Eintrag, optional ein Spalten-`type`, und sein FEEL), `conditions` (eine BPMN-Bedingung und die AWA-Bedingung, zu der sie wird), `conditions_invalid` und `conditions_export` (eine AWA-Bedingung und ihr FEEL, `null`, wenn sie in der Sprache von AWA geschrieben ist).

Runner: `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`.
**Telemetriefälle** (`telemetry/*.json`) geben jeweils eine Aufzeichnung und den Trace an, der daraus abgeleitet werden muss (Abschnitt 26). Die Aufzeichnung eines Durchlaufs ist `journal`, seine Ereignisse in Reihenfolge, mit `decision_nodes`, den IDs der Entscheidungsknoten des Workflows; die einer Customer Journey ist `journey`, die Ereignisse einer Instanz. `options.payloads` sagt, ob das Deployment Payloads einschließt (26.6). `expect` gibt die `trace_id` an, die jeder Span tragen muss, `span_count`, die genaue Anzahl der Spans, und `spans`: Jeder nennt eine `span_id`, die genau ein Span haben muss, und kann `parent_span_id` (`null` für die Wurzel), `name`, `kind` (`internal` oder `client`), `start` und `end` (als Zeitpunkte verglichen), `status` (`ok`, `error`, `unset`) und `status_message`, `attributes` (eine Teilmenge, mit exakt verglichenen JSON-Werten, sodass `1`, `1.5` und `true` unterschieden bleiben), `absent` (Attribute, die nicht vorhanden sein dürfen), `events` (die Namen seiner Span-Ereignisse, exakt und in Reihenfolge), `events_contain` (partielle Span-Ereignisse: ein `name`, `attributes` und `absent`) und `links` (exakt) angeben. `expect.otlp_json` gibt die gesamte OTLP/JSON-Anfrage an, verglichen mit Attributen in beliebiger Reihenfolge. Ein Fall mit `report` gibt stattdessen einen Kennzahlenbericht an (21.1), und `expect` gibt `metric_count` an, die Gauges, die fehlen müssen (`absent`), und für jedes genannte Gauge seine `unit` und seine Datenpunkte (`attributes` und `value`, exakt), mit `time` und `start_time` jedes Punkts.
**Nachweisfälle** (`evidence/*.json`) geben jeweils `recorded` an, in der Form, in der ein Host exportiert (Customer Journeys mit ihren Instanzen und den Journalen ihrer Durchläufe, die Workflows und `runs`, die zu keiner Customer Journey gehören), sowie die `options` des Berichts (32.1). `expect` gibt an:

| Feld | Bedeutung |
|---|---|
| `summaries` | Für einen Teil eine Teilmenge, die seine `summary` enthalten muss |
| `statements` | Jede nennt einen `part`, eine `kind` und eine Teilmenge der `facts`: Genau eine Aussage dieses Teils und dieser Art muss diese Fakten enthalten. Wo `citations` angegeben ist, müssen die Verweise dieser Aussage genau diese sein, verglichen als Mengen von `{run_id, seq}` und `{journey_instance_id, seq}` |
| `absent` | Aussagen, auf dieselbe Weise beschrieben, auf die keine Aussage passen darf |
| `cited_runs` | Genau die Durchläufe, auf die der Bericht verweist, über alle seine Aussagen |
| `part_ids` | Genau die `id` jedes Teils, in Reihenfolge |
| `scope_workflows` | Genau die Workflows von `scope`, jeder als Teilmenge seines Eintrags angegeben, in beliebiger Reihenfolge |

Ein Runner MUSS außerdem prüfen, dass der Bericht gegen `evidence-report.schema.json` validiert und dass jede Sequenznummer jedes Verweises einen Eintrag von `recorded` nennt (32.2).

**Evaluierungsfälle** (`evaluation/*.json`) gibt es in zwei Arten. Ein Fall der Art `build` gibt `journals` an, Journal-Ereignisse mehrerer Durchläufe, und `expect`: `case_count`, die Anzahl der aufgebauten Fälle; `skipped`, die Anzahl der ausgelassenen Besuche; und `cases`, die jeweils einen Fall über seine `id` nennen, mit Feldern, die er genau wie angegeben haben muss (33.1). Ein Fall der Art `run` gibt einen `workflow` an, einen `dataset` von damit aufgezeichneten Fällen, optional einen Kandidaten-Workflow `candidate` und `candidate_actors`: für einen Aktivitätsnamen das Skript des KI-Agenten des Kandidaten wie in einem Ausführungsfall, das ein Skript unter `cases` für den Fall mit dieser ID ersetzt. Sein `expect` gibt `evaluated` an sowie die Anzahl der `skipped`, `regressions` und `improvements`; `activities`, für einen Aktivitätsnamen seine `cases`, den `value` jeder Quote (`null` bedeutet keinen Wert) und die Fall-IDs seiner `regressions` und `improvements`; und `results`, für eine Fall-ID, Felder ihres Ergebnisses, wobei `unrecorded` die Anzahl der Tool-Aufrufe ohne Aufzeichnung ist. Ein Runner MUSS jeden aufgebauten Fall gegen `evaluation-case.schema.json` und jeden Bericht gegen `evaluation-report.schema.json` validieren.

**Autorisierungsfälle** (`authorization/*.json`, Stufe `authorization`) geben jeweils einen `workflow` an, die `authorization` des Deployments (30.2) und, wie in einem Ausführungsfall, `actors`, `tools` und `agents`. Eine Aktivität, deren Akteurtyp `human` ist, wartet auf eine Person: Ihr Akteur eröffnet eine Aufgabe, und das Token wartet (5.6). Die anderen Aktivitäten folgen `actors`. Der Fall gibt `steps` an, die in Reihenfolge ausgeführt werden:

| Schritt | Bedeutung |
|---|---|
| `{"start": {"principal", "input"}}` | Der Durchlauf wird von diesem Principal gestartet, oder vom Host, wenn keiner angegeben ist, mit dieser Eingabe; dann läuft er, bis er zur Ruhe kommt |
| `{"complete": {"activity", "principal", "output"}}` | Dieser Principal beantwortet die Aufgabe des Tokens, das an der Aktivität dieses Namens wartet, mit dieser Ausgabe; dann läuft der Durchlauf weiter, bis er zur Ruhe kommt |

Das `expect` jedes Schritts gibt `allowed` an, ob der Schritt angenommen wurde; für eine Verweigerung `code` (`FORBIDDEN`) und, wo angegeben, den Grund (`reason`) der Entscheidung; und, wo angegeben, den `status` des Durchlaufs nach dem Schritt. Das `expect` des Falls gibt `started: false` für einen Durchlauf an, der nicht existieren darf, ohne Journal; andernfalls `status` und `decisions`: die `data` jedes Ereignisses `authorization.decided`, in Reihenfolge, jede als Teilmenge verglichen, und genau so viele wie aufgeführt. Es kann außerdem `visited` (die Aktivitäten, die die geskripteten Akteure ausgeführt haben), `data`, `journal`, `journal_contains`, `journal_excludes`, `journal_count`, `agent_card_reads` und `agent_requests` angeben, wie in einem Ausführungsfall.

**Versionierungsfälle** (`versioning/*.json`, Stufe `versioning`) geben jeweils `workflows` an, mehrere Versionen eines Workflows (gleiche `id`, unterschiedliche `version`), optional `journeys`, `actors` wie in einem Ausführungsfall, wobei `{"waits": true}` den Akteur zu einer Person macht, die noch nicht geantwortet hat, sodass das Token wartet (5.6), und eine Startzeit `start` für die Uhr des Falls. Die meisten geben `steps` an, die in Reihenfolge von einem Host über einem Speicher ausgeführt werden:

| Schritt | Bedeutung |
|---|---|
| `{"register": "<version>"}` | Der Host registriert diese Version. Die Customer Journeys des Falls werden mit der ersten registriert |
| `{"start": {"input", "version"}, "as": "<name>"}` | Der Host startet einen Durchlauf des Workflows, auf `version`, falls angegeben, und der Fall nennt ihn mit diesem Namen |
| `{"publish": {...}, "as": "<name>"}` | Wie in einem Customer-Journey-Fall; mit `as` wird der erste Durchlauf, den das Ereignis gestartet hat, mit diesem Namen benannt |
| `{"complete": {"run", "node", "output"}}` | Die Person, auf die der benannte Durchlauf am Knoten dieses Namens wartet, antwortet mit `output` |
| `{"restart": true}` | Ein neuer Host über dem, was der erste aufbewahrt hat, mit jeder bisher registrierten Version. Mit `{"versions": [...]}` nur mit diesen Versionen; `expect.refused` sagt dann, dass er den Start verweigern muss (25.1), und der Fall geht mit dem Host weiter, den er hatte |
| `{"advance": "<duration>"}`, `{"tick": true}` | Wie in einem Customer-Journey-Fall |
| `{"migrate": {"run", "plan", "dry_run"}}` | Der Host migriert den benannten Durchlauf, wie der Plan es sagt, oder führt einen Probelauf aus (25.3) |
| `{"check": {"to_version", "from_version", "plan"}}` | Der Host prüft die Durchläufe und Versionen des Workflows (25.4) |

Das `expect` eines Schritts `start` oder `publish` kann `version` und `status` des Durchlaufs angeben. Das `expect` eines Schritts `migrate` gibt `refusals` an, die Codes jeder Verweigerung, in beliebiger Reihenfolge verglichen (eine leere Liste: keine), und kann `applied`, `dry_run`, `status` (des Ergebnisses), `tokens` (die ruhenden Token, jedes als `from`- und `to`-Knotenname, `wait` und `outcome`, exakt und in Reihenfolge), `data_changes` (genau so viele Änderungen, jede mit dem Angegebenen, in Reihenfolge) sowie `run_version` und `run_status` angeben, Version und Status des Durchlaufs nach dem Schritt. Das `expect` eines Schritts `check` gibt `automatic` (über jede verglichene Version), `positions` (jede Position jeder verglichenen Version, in Reihenfolge, jede als `node`, `wait`, `class` und, wo angegeben, `to`, `outcome` und `candidates`, nach Knotenname) und `runs` an, ob jeder benannte Durchlauf migrierbar ist (`migratable`). Das `expect` des Falls gibt `visited` an, die Aktivitätsnamen, die die Akteure ausgeführt haben, in Reihenfolge, über den gesamten Fall, und `runs`: für jeden benannten Durchlauf seine `version` und seinen `status` am Ende, `data` (eine Teilmenge der Daten irgendeines Tokens), `data_absent` (Pfade, die kein Token hat) sowie `journal`, `journal_contains`, `journal_excludes` und `journal_count` wie in einem Ausführungsfall. Ein Runner MUSS außerdem prüfen, dass jedes Journal ab 1 lückenlos nummeriert ist und dass seine Ereignisse validieren.

Ein Fall, der statt Schritten einen `state` angibt, gibt den Zustand eines Durchlaufs wie aufgezeichnet an: seine `version`, seinen `status` und seine `tokens`, jedes mit einer `id`, dem Namen seines `node`, seinem `status`, seinen `data` und, für ein ruhendes Token, `waits` (`kind` und für einen Timer sein `due_at`). Ein Runner schreibt den Zustand in der Form, in der seine Engine ihn hält (10.3), prüft den `migrate.plan` des Falls dagegen ohne Host und vergleicht `refusals`, `refused_tokens` (das von jeder Verweigerung genannte Token, in Reihenfolge), `tokens` und `timers`, die Fälligkeitszeit, die der Timer jedes Tokens hält.

Runner: `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`. Beide führen die Fälle mit gemeinsamem Speicher gegen eine PostgreSQL-Datenbank aus, die sie starten, oder gegen die, die `AWA_TEST_POSTGRES_URL` nennt, und melden sie mit Begründung als übersprungen, wo es keine gibt.

## Anhang B. Änderungen gegenüber 1.0

- Die Ausführungssemantik, die Sprache der Bedingungsausdrücke und die Verifikation sind nun normativ spezifiziert.
- Ein Durchlauf mit einem fehlgeschlagenen Token ist `failed` (Engines der Version 1.0 meldeten `completed`).
- Das Routing fällt niemals auf die erste Kante zurück, wenn Bedingungen existieren und keine wahr ist.
- Die Verifikation lehnt im Zweifel ab (fail closed).
- `verification` ist Teil des Aktivitätsschemas; `judge_model_id` hat keinen herstellerspezifischen Standardwert.
- `awa_version` wurde dem Workflow hinzugefügt.
- Konformitätsstufen und eine Konformitätssuite wurden eingeführt.
- Ausführungsjournal mit drei Trace-Stufen (Abschnitt 9).
- `retry`-Richtlinie für Aktivitäten, Dead Letters, Checkpoints, Wiederherstellung und Idempotenzschlüssel (Abschnitt 10).
- Ergebnisverträge: Ausgabeschema, Nachbedingungen, Budgets und Eskalation an eine Person (Abschnitt 11).
- Herstellerneutrale Modellreferenzen mit Fähigkeitsstufen (Abschnitt 12).
- Parallele Verzweigung, synchronisierende Zusammenführung, Start-, End- und Timer-Ereignisse, Fail-Fast-Abbruch und Kompensation (Abschnitt 13).
- Mehrere unbedingte Kanten von einem Knoten sind nun eine parallele Verzweigung; Engines der Version 1.0 folgten nur der ersten.
- `roles` sind Teil des Workflow-Dokuments; die Felder eines objektwertigen `output` werden in die Daten des Tokens übernommen (5.2).
- Rezept und Nachspielen als aus dem Journal abgeleitete Artefakte definiert (Abschnitt 14).
- Wissensschicht mit Austausch im Open Knowledge Format (Abschnitt 15).
- Modell-Router mit geordneten Fallbacks pro Stufe; OpenAI-, Open-Source- und eingebettete Anbieter (12.4 bis 12.6).
- Entscheidungsknoten können durch ein Modell innerhalb aufgezählter Optionen entschieden werden (Abschnitt 16).
- Ausführbare Tools mit Bindungen, Berechtigungen und einem Journaleintrag zu jedem Aufruf (Abschnitt 17).
- Entscheidungstabellen vollständig spezifiziert: Grammatik der Einträge, strikte Trefferrichtlinien mit Konflikten, Regel-`priority`, in die Daten des Tokens übernommene Ausgaben, sodass Entscheidungen verkettet werden können (5.5.1 bis 5.5.3).
- Externe Entscheidungs-Engines als Erweiterungspunkt (5.5.4).
- `unique` und `any` schlagen nun bei einem Konflikt fehl; Engines der Version 1.0 nahmen die erste passende Regel.
- Geschäftsereignisse im CloudEvents-Format; Nachrichten- und Signalereignisse veröffentlichen sie oder halten ein Token, bis eines eintrifft, mit Korrelation und einer Timeout-Kante; Status des Durchlaufs `waiting_event`; Konformitätsstufe `events` (Abschnitt 18).
- Customer Journeys: Phasen, Auslöser, Ziele und Ausgänge über Geschäftsereignissen, über `run_id` mit Durchläufen verknüpft (Abschnitt 19).
- Kontrafaktisches Nachspielen eines aufgezeichneten Durchlaufs unter einem geänderten Modell, Prompt, Vertrag oder einer geänderten Regel (Abschnitt 20).
- Customer Journeys deklarieren Kontaktpunkte (Kanal, Technologie, was als Geschäftsartefakte übergeben wird) und eine Schätzung der Stimmung des Subjekts, deren jede Änderung als gemessen oder abgeleitet gekennzeichnet ist; die Customer Journeys eines Subjekts werden über den Subjektschlüssel und Geschäftsereignisse verbunden (19.7 bis 19.9).
- Konformitätsstufen `model_decision`, `tools`, `journeys` und `replay`, jede mit sprachunabhängigen Fällen.
- Ein Host von Customer Journeys hält seinen Zustand dauerhaft und stellt ihn nach einem Neustart wieder her (19.10).
- Konformitätsstufen `routing` (Abschnitt 12) und `knowledge` (Abschnitt 15), jede mit sprachunabhängigen Fällen.
- Eine Phase kann ihre verantwortliche Stelle (`owner`) nennen, die von `journey.stalled` mitgeführt wird; ein Host hält seinen gespeicherten Zustand exklusiv (19.2, 19.10).
- Eine Phase und ein Kontaktpunkt können ihre `scene` beschreiben, und ein Kontaktpunkt kann ein `moment_of_truth` sein: informative Eigenschaften für Menschen und Visualisierungen; ein Bild, das ein Modell daraus zeichnet, wird als von KI erzeugt gekennzeichnet und bleibt aus Nachweisberichten heraus (19.2, 19.8, AEP 0005).
- Kennzahlen von Customer Journeys und Workflows, aus der Aufzeichnung berechnet, mit Konformitätsstufe `measures` (Abschnitt 21).
- Kontextbindungen werden durchgesetzt: Eine Aktivität erhält die Kontexte, zu deren Lesen sie gebunden ist, und keine anderen, und ein Schreibvorgang braucht eine Bindung, die ihn erlaubt (Abschnitt 22, Stufe `contexts`). **Ein Workflow, der einen erforderlichen Kontext bindet, den nichts geschrieben hat, schlägt nun mit `CONTEXT_MISSING` fehl**, wo er früher lief.
- Service-Levels werden mit der Zeit verglichen, die die Arbeit braucht, und Warnungen und Verletzungen werden ins Journal geschrieben; `breach_action: fail` stoppt Arbeit, auf die noch gewartet wird (Abschnitt 23, Stufe `service_levels`).
- Nachweisberichte, aus Journalen und Aufzeichnungen der Customer Journeys berechnet, wobei jede Aussage auf die Einträge verweist, auf denen sie beruht, und die Bestimmungen der KI-Verordnung, des NIST AI RMF und von ISO/IEC 42001 nennt, denen sie dienen kann, ohne Konformität zu bescheinigen (Abschnitt 32, Stufe `evidence`), mit Aussagen zu Leitplanken (in einem zwölften Teil, `guardrails`, sowie unter Verweigerungen und Aufsicht), zu Autorisierungsentscheidungen, Principals und Vier-Augen-Freigaben sowie zu Kind-Durchläufen, die mit ihrem Durchlauf der Tiefe 0 behalten werden; aus Journalen aufgebaute Evaluierungsdatensätze und ein daran bewerteter Kandidat sowie Schattendurchläufe neben der Produktion (Abschnitt 33, Stufe `evaluation`).
- Eingebaute Ausführer für `mcp`-Bindungen, über Standardein- und -ausgabe oder Streamable HTTP, und für unäre `grpc`-Aufrufe, an die Berechtigungen des Deployments gebunden (17.7, 17.8). Ein über A2A 1.0 erreichter Agent kann eine Aktivität ausführen, unter demselben Vertrag, derselben Verifikation und derselben Aufzeichnung wie jeder Akteur, und ein Host kann einen Workflow als A2A-Agenten anbieten (Abschnitt 28, Stufe `a2a`).
- Das Journal und die Aufzeichnung der Customer Journey als OpenTelemetry-Traces, mit aus dem Durchlauf und der Instanz der Customer Journey abgeleiteten Kennungen, den semantischen Konventionen für generative KI, einem OTLP-Export, der niemals einen Durchlauf aufhält, den Standardvariablen `OTEL_EXPORTER_OTLP_*` und Kennzahlen als OpenTelemetry-Gauges; Konformitätsstufe `telemetry` (Abschnitt 26).
- Mehrere Hosts können einen Speicher teilen und beliebige Arbeit übernehmen, mit dem Ergebnis eines einzigen Hosts: ein Speichervertrag aus Partitionen, Halten, einmaliger Annahme und Versionen, erfüllt durch einen PostgreSQL-Speicher, mit Konformitätsstufe `shared_store` (Abschnitt 29). Ein Laufzeitverzeichnis gehört weiterhin jeweils einem Host (19.10).
- Identität und Autorisierung: Principals für Personen, Agenten und Anwendungen, aus der authentifizierten Anfrage und aus dem Deployment; eine deklarative Richtlinie im Deployment mit Vorrang der Ablehnung (deny-overrides), standardmäßiger Ablehnung, Bedingungen über den Principal und die Daten des Durchlaufs, Funktionstrennung und Vier-Augen-Freigaben; Durchsetzung beim Start eines Durchlaufs, bevor ein Agent eine Aktivität ausführt oder einen Agenten über A2A erreicht, bei Tool-Aufrufen und wenn eine Person eine Aufgabe abschließt; Ablehnungen schlagen mit `FORBIDDEN` fehl; `principal` in Durchlauf- und Aktivitätsereignissen und das Journal-Ereignis `authorization.decided`; eine externe Policy-Engine kann als Entscheider eingebunden werden; Konformitätsstufe `authorization` (Abschnitt 30).
- Sub-Workflows: Eine Aktivität mit `is_expandable` und `expansion_workflow_id` wird von einem Kind-Durchlauf dieses Workflows ausgeführt, mit Abbildung von Eingabe und Ausgabe (`subworkflow`), wobei ihr Ergebnis dem Vertrag und der Verifikation der Aktivität unterliegt, Wiederholungen einen neuen Kind-Durchlauf starten, Wartezustände den Eltern-Durchlauf erreichen, ein Abbruch den Kind-Durchlauf erreicht, mit Journal-Ereignissen `subworkflow.*`, einer Tiefenbegrenzung, Kind-Durchläufen, die mit ihrem Eltern-Durchlauf in einem Laufzeitverzeichnis und in dessen Partition eines gemeinsamen Speichers aufbewahrt werden, und Konformitätsstufe `subworkflows` (Abschnitt 24). **Eine solche Aktivität wurde früher von ihrem Akteur ausgeführt; sie führt nun den genannten Workflow aus und schlägt mit `SUBWORKFLOW_NOT_FOUND` fehl, wo dieser Workflow der Engine nicht übergeben ist.**
- Austausch mit BPMN 2.0 und DMN 1.x, Import und Export ohne Verlust über den Erweiterungsnamensraum `awa:` (`spec/xsd/awa-interchange.xsd`), wobei Nicht-Importiertes abgelehnt und benannt wird; Export nach CNCF Serverless Workflow 1.0 mit der Liste dessen, was sich nicht abbilden lässt; Konformitätsstufe `interchange` (Abschnitt 27).
- Durchläufe behalten die Version ihres Workflows, mit der sie gestartet sind, während neuere Versionen registriert werden, in einem Laufzeitverzeichnis ebenso wie in einem gemeinsamen Speicher (Migration 2 des Speichers bewahrt jede Version auf); ein ruhender Durchlauf wechselt nur durch einen expliziten Migrationsplan zu einer anderen Version, der als Ganzes geprüft und mit benannten Gründen verweigert, als eine einzige Änderung angewendet und als `run.migrated` aufgezeichnet wird; zwei Versionen werden Position für Position verglichen; Konformitätsstufe `versioning` (Abschnitt 25).
- Leitplanken für das, was in KI-Agenten und Tools hineingeht und aus ihnen herauskommt: deklariert auf dem Deployment, dem Workflow, einer Rolle, einer Aktivität oder einem Tool, an den Prüfpunkten `input`, `output` (vor dem Vertrag und der Verifikation), `tool_call` und `tool_result`; deterministische Prüfungen auf personenbezogene Daten, Sperrlisten, Merkmale von Prompt Injection, Größe, JSON Schema, erlaubte Werte und Themen sowie Modell- oder externe Klassifikatoren; die Aktionen Blockieren, Schwärzen, Wiederholen mit Rückmeldung, Eskalieren und Warnen; der Eintrag `guardrail.triggered`, mit Positionen und Kategorien und niemals dem gefundenen Text; Integritätsfehler `invalid_guardrail`; Konformitätsstufe `guardrails` (Abschnitt 31).
- Ein Kind-Durchlauf, der aus einer dauerhaften Ursache fehlgeschlagen ist, beendet seine aufrufende Aktivität sofort: Die Ursache, der Code des ersten Fehlers auf der tiefsten Ebene, wird als `error.cause` aufgezeichnet, und die dauerhaften Codes sind in einer Tabelle aufgeführt (10.1, 24.3, AEP 0004).
