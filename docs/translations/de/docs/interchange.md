---
translation_of: docs/interchange.md
source_sha256: 3999dc7bbf695cb1ec2cbac184fd1a380cd30da72d383dda703d571659f4ca4a
---
# AWA und die Formate, die Organisationen bereits nutzen

Diese Notiz ist informativ. Die normativen Regeln für das Lesen und Schreiben von BPMN, DMN und Serverless Workflow stehen in Abschnitt 27 der [Spezifikation](specification.md); diese Notiz vergleicht AWA mit diesen Formaten und mit den Frameworks, mit denen Agenten gebaut werden, damit Sie erkennen können, was hinüberwechselt, was nicht und welches Werkzeug zu welcher Aufgabe passt.

Die Kurzfassung:

| | Von AWA abgebildet | Wofür es am besten geeignet ist | Was AWA hinzufügt |
|---|---|---|---|
| BPMN 2.0 | Import und Export, verlustfrei aus AWA | Prozessmodellierung, die Fachbereich und IT teilen, mit einer Standardnotation und ausgereiften Modellierungswerkzeugen | Akteure, die KI-Agenten sind, Ergebnisverträge, Verifikation, Werkzeuge, Modell-Routing, Wissen, ein spezifiziertes Ausführungsjournal |
| DMN 1.x | Import und Export von Entscheidungstabellen | Regeln in der Hand des Fachbereichs, in Tabellen mit einer standardisierten Ausdruckssprache (FEEL) | Entscheidungen, die ein Modell zu Ende führen kann, wenn keine Regel greift, innerhalb aufgezählter Optionen |
| CNCF Serverless Workflow 1.0 | Export, mit einer Liste dessen, was sich nicht abbilden lässt | Ausführung von Service-Orchestrierung auf jeder konformen Laufzeitumgebung | Menschliche und KI-Arbeit als vollwertige Aktivitäten, Verträge, Wissen, Customer Journeys |
| Arazzo 1.0 | Nicht abgebildet | Beschreibung von Abfolgen von API-Aufrufen gegen OpenAPI-Dokumente | Alles jenseits von API-Aufrufen: Personen, Agenten, Entscheidungen, Warten, Kompensation |
| Agenten-Frameworks (LangGraph, CrewAI, Agenten-SDKs von Herstellern) | Nicht abgebildet | Den Agenten selbst in Code schreiben: seine Schleife, sein Gedächtnis, seine Werkzeuge | Eine deklarative, portable Beschreibung der Arbeit rund um den Agenten und eine Aufzeichnung davon |

## BPMN 2.0

**Was sich abbilden lässt.** Ein BPMN-Prozess ist ein AWA-Workflow. Lanes sind Rollen; User-, manuelle und einfache Tasks sind menschliche Aktivitäten; Service- und Script-Tasks sind Anwendungsaktivitäten; ein Attribut `awa:actorType` kennzeichnet den Task eines KI-Agenten oder eines Roboters. Exklusive Gateways werden zum Routing von AWA (erste wahre Bedingung, dann der Standardpfad); parallele Gateways werden zu Verzweigungen und `join: "all"`; inklusive Gateways werden mit Guards und Zusammenführungen kodiert, sodass die Zusammenführung genau auf die genommenen Zweige wartet; ein ereignisbasiertes Gateway vor einer Nachricht und einem Timer wird zu einem Warten mit Timeout. Start-, End-, Nachrichten-, Signal-, Timer- und Fehlerereignisse, Sende- und Empfangstasks, Aufrufaktivitäten, eingebettete Subprozesse, Datenobjekte und Kompensationshandler haben alle ihren Platz (27.3 bis 27.6).

**Von AWA nach BPMN geht nichts verloren.** Was BPMN nicht als Element kennt (Ergebnisverträge, Verifikationsrichtlinien, erneute Versuche, Werkzeuge, Kontexte und ihre Bindings, Modellreferenzen, Service-Levels, Wissen), reist in den `extensionElements` von BPMN, im Namensraum `awa:`, veröffentlicht als [`spec/xsd/awa-interchange.xsd`](../spec/xsd/awa-interchange.xsd). Ein Exporter schreibt dort nur, was die BPMN-Elemente nicht bereits aussagen, und jeder Export wird durch Zurücklesen geprüft. Jeder Workflow unter `examples/` durchläuft den Hin- und Rückweg in beiden SDKs.

**Was BPMN hat und AWA fehlt.** Fehler- und Eskalations-Randereignisse (alternative Pfade, wenn eine Aktivität fehlschlägt oder eskaliert werden muss), nicht unterbrechende Ereignisse, Ereignis-Subprozesse, Transaktionen und Abbruch, Terminierungs-Endereignisse, komplexe Gateways, Schleifen und Mehrfachinstanz-Aktivitäten, Timer zu einem Datum oder in einem Zyklus sowie die Semantik der Zusammenarbeit zwischen Pools (Nachrichtenflüsse, Choreografien, Konversationen). Diese werden beim Import mit Begründung abgelehnt (27.8), denn sie als etwas zu importieren, das sich anders verhält, wäre schlimmer, als sie nicht zu importieren. Für einige gibt es in AWA eine Möglichkeit, etwas Ähnliches auszudrücken: eine Bedingung auf das Ergebnis der Aktivität statt eines Fehler-Randereignisses, ein Ergebnisvertrag, der an eine Person eskaliert, statt eines Eskalationsereignisses, eine Rückkante mit Bedingung statt einer Schleife.

**Was AWA hat und BPMN fehlt.** BPMN sagt, *wer* einen Task ausführt und *welche Art* von Task es ist; es sagt nicht, was für das Ergebnis gelten muss. Die Ergebnisverträge und die Verifikation von AWA schlagen geschlossen fehl, sodass die Antwort eines Agenten, die sie nicht erfüllt, die Arbeit nie weiterbewegt. AWA leitet Modellaufrufe nach Fähigkeitsstufe mit Fallbacks weiter, führt Werkzeuge über einen einzigen Runner aus, der jeden Aufruf aufzeichnet, destilliert, was Durchläufe lehren, zu geprüftem Wissen und spezifiziert das Journal, das eine Engine schreibt, wodurch Durchläufe wiederholbar und über Engines hinweg vergleichbar werden. Die Ausführungssemantik von BPMN ist die der jeweiligen Engine; die von AWA ist spezifiziert und wird durch eine Konformitätssuite geprüft.

## DMN 1.x

**Was sich abbilden lässt.** Eine DMN-Entscheidungstabelle ist eine AWA-Entscheidungstabelle: Hit Policies `UNIQUE`, `FIRST`, `PRIORITY`, `ANY`, `COLLECT` und `RULE ORDER`; Eingaben, Ausgaben und ihre Typen; Regeln. Unäre FEEL-Tests werden in die Eintragssprache von AWA übersetzt: Vergleiche, Bereiche, Listen, Negation, `null`, Datumsangaben sowie `contains`, `starts with`, `ends with` und `matches` (27.10).

**Was DMN hat und AWA fehlt.** Die vollständige Sprache FEEL (Arithmetik, Funktionen, Kontexte, Quantoren), Decision Requirement Graphs, die Entscheidungen verknüpfen, Business Knowledge Models und Decision Services, Entscheidungen als Literalausdruck, `OUTPUT ORDER` und Aggregationen von `COLLECT`. Eine Tabelle, deren Einträge FEEL verwenden, das AWA nicht ausdrücken kann, wird unter Zitierung des Ausdrucks abgelehnt. Eine Organisation, die ihre Regeln in einer DMN-Engine hält, kann sie dort belassen und die Engine als externe Entscheidungs-Engine an AWA anschließen (5.5.4).

**Was AWA hat und DMN fehlt.** Eine Entscheidung kann von einem Modell zu Ende geführt werden, wenn keine Regel greift, indem es mit einer angegebenen Konfidenz unter aufgezählten Optionen wählt (Abschnitt 16), und jede Entscheidung wird mit der Regel oder Option, die sie getroffen hat, im Journal festgehalten. Die Eintragssprache von AWA ist absichtlich kleiner als FEEL: Jede Engine wertet sie gleich aus.

## CNCF Serverless Workflow 1.0

**Was sich abbilden lässt.** Der Export schreibt jede Aktivität als Anforderungsereignis und ein Warten auf ihren Abschluss, sodass antworten kann, wer immer sie ausführt (eine Person, ein Agent, ein Roboter, ein Dienst); bedingte Kanten werden zu einem `switch` in jq; parallele Verzweigungen zu einem `fork`; Timer zu `wait`; das Veröffentlichen eines Ereignisses zu `emit`; Warten zu `listen` mit Korrelation und Timeout; Wiederholungsrichtlinien zu `try` mit exponentiellem Backoff; Entscheidungstabellen mit erstem Treffer zu einem `switch` mit einem Fall pro Regel (27.11).

**Was Serverless Workflow hat und AWA fehlt.** Konkrete Aufrufe von HTTP, OpenAPI, AsyncAPI, gRPC und Containern als Tasks des Workflows, Datentransformation mit jq bei jedem Schritt, Authentifizierungsrichtlinien und eine wachsende Zahl von Laufzeitumgebungen. AWA ruft Schnittstellen über die Werkzeuge eines Agenten und einen Anwendungsakteur auf statt als Workflow-Schritte.

**Was sich nicht abbilden lässt und vom Export aufgeführt wird.** Rollen, Ergebnisverträge, Verifikation, Werkzeuge, Wissen, Kontexte, Service-Levels, Kompensation, Modellentscheidungen, externe Entscheidungs-Engines, Entscheidungstabellen außer solchen mit erstem Treffer (und ihre Ausgaben) sowie der Pfad, den ein abgelaufenes Warten nimmt. Serverless Workflow ist blockstrukturiert, daher werden parallele Zweige, die sich vor ihrer Zusammenführung treffen, abgelehnt.

## Arazzo 1.0

Arazzo, von der OpenAPI Initiative, beschreibt Abfolgen von Aufrufen an APIs, die durch OpenAPI-Dokumente beschrieben sind: Jeder Schritt nennt eine Operation, ihre Parameter, Erfolgskriterien, Ausgaben und was bei Erfolg oder Fehlschlag zu tun ist (zu einem Schritt springen, erneut versuchen, beenden).

**Überschneidung.** Ein Arazzo-Workflow ähnelt einer Kette von AWA-Anwendungsaktivitäten, deren Werkzeuge an OpenAPI-Operationen gebunden sind, mit Erfolgskriterien wie den Nachbedingungen von AWA und `onFailure: retry` wie einer Wiederholungsrichtlinie von AWA. Die Werkzeug-Bindings von AWA nennen die Schnittstelle, die sie aufrufen, und können auf deren OpenAPI-Dokument verweisen.

**Unterschiede.** Arazzo handelt allein von APIs: Es kennt keine Personen, Agenten, Entscheidungen über Geschäftsregeln, kein Warten auf Geschäftsereignisse, keine Kompensation und keine Customer Journeys, und es spezifiziert kein Journal. AWA beschreibt keine Abfolgen von API-Aufrufen auf der Ebene von Anfrageparametern und Laufzeitausdrücken; diese Arbeit übernimmt ein Agent oder Anwendungsakteur. Die beiden ergänzen sich: Ein Arazzo-Dokument kann beschreiben, wie eine Anwendungsaktivität ausgeführt wird. Eine Abbildung wird nicht bereitgestellt.

## Agenten-Frameworks

LangGraph, CrewAI und die Agenten-SDKs, die Modellanbieter veröffentlichen (zum Beispiel das OpenAI Agents SDK und Googles Agent Development Kit), sind Bibliotheken, um Agenten in Code zu schreiben.

| | LangGraph | CrewAI | Agenten-SDKs von Herstellern | AWA |
|---|---|---|---|---|
| Arbeitseinheit | Ein Knoten: eine Funktion über gemeinsamem Zustand | Eine Aufgabe, die einem Agenten mit einer Rolle zugewiesen ist | Ein Durchlauf eines Agenten, mit Übergaben an andere | Eine Aktivität, ausgeführt von einer Person, einem KI-Agenten, einem Roboter oder einer Anwendung |
| Kontrollfluss | Ein Graph mit bedingten Kanten, Zyklen, Checkpoints, Unterbrechungen für eine Person | Sequenzielle oder hierarchische Prozesse; Flows mit Routern | Die Agentenschleife; Übergaben; Leitplanken | Ein spezifizierter Graph: Routing, Entscheidungen, parallele Zusammenführungen, Ereignisse, Timer, Kompensation |
| Personen im Ablauf | Unterbrechen und fortsetzen | Eine Aufgabe, die für menschliche Eingabe markiert ist | Freigaben von Werkzeugen | Vollwertige menschliche Aktivitäten, wartende Aufgaben, Eskalation aus einem Vertrag |
| Garantien für das Ergebnis | Was der Code prüft | Erwartete Ausgabe, Guardrail-Funktionen | Ausgabetypen, Leitplanken | Ergebnisverträge und Verifikation, die geschlossen fehlschlagen |
| Aufzeichnung | Checkpoints des Zustands; Traces über einen separaten Dienst | Logs und Traces | Traces | Ein spezifiziertes Ausführungsjournal, Wiederholung und kontrafaktisches Nachspielen |
| Portabilität | Code in einer Sprache und Bibliothek | Code in einer Bibliothek | Code gegen die API eines Herstellers | Ein JSON-Dokument, zwei SDKs, die an eine Konformitätssuite gebunden sind |

**Was die Frameworks haben und AWA fehlt.** Das Innere eines Agenten: sein Prompting, sein Gedächtnis, seine Planungsschleife, Streaming, die feine Kontrolle, die eine Programmiererin oder ein Programmierer über jeden Schritt hat, und große Ökosysteme von Integrationen. AWA lässt die Strategie bewusst frei („festes Ergebnis, freie Strategie“) und schreibt nicht vor, wie ein Agent denkt.

**Was AWA hat und den Frameworks fehlt.** Ein deklaratives Dokument, das auch Menschen lesen und ändern können, die keinen Code schreiben; dasselbe Dokument, von verschiedenen Engines mit denselben Ergebnissen ausgeführt; Arbeit, die gleichberechtigt zwischen Personen, Agenten, Robotern und Systemen geteilt wird; Verträge auf das Ergebnis statt auf die Schritte; und eine Aufzeichnung, die Teil des Standards ist. Ein mit einem dieser Frameworks gebauter Agent kann der Akteur hinter einer AWA-Aktivität `ai_agent` sein.

Eine Abbildung wird nicht bereitgestellt: Dies sind Programme, keine Dokumente, und eine Übersetzung wäre ein Codegenerator für jedes Framework statt eines Austauschformats.

## Die Befehle verwenden

```bash
awa export bpmn claims-settlement.awa.json          # claims-settlement.bpmn and claims-settlement.dmn
awa import bpmn claims-settlement.bpmn              # reads claims-settlement.dmn beside it
awa import bpmn process.bpmn --dmn rules.dmn -o process.awa.json
awa import dmn rules.dmn                            # rules.decisions.json: AWA decision nodes
awa export dmn order-processing.awa.json
awa export serverless-workflow policy-renewal.awa.json   # policy-renewal.sw.yaml, and what does not map
```

Das TypeScript-SDK liest und schreibt mit `bpmn-moddle`, `dmn-moddle` und `@serverlessworkflow/sdk`, die optional sind: Installieren Sie sie dort, wo Sie diese Befehle verwenden. Das Python-SDK verwendet nur die Standardbibliothek.
