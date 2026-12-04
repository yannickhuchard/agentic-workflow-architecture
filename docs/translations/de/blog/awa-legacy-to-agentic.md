---
translation_of: blog/awa-legacy-to-agentic.md
source_sha256: 2eb87cb565f57d0f93e4579c452c291758012adc1d53a578a0dba3de68d07c79
title: "Agentic Workflow Architecture (AWA): Brücke zwischen Altsystemen und KI-gestützter Prozessautomatisierung"
---
# Agentic Workflow Architecture (AWA): Brücke zwischen Altsystemen und KI-gestützter Prozessautomatisierung

Wenn Organisationen ihre KI-Initiativen ausweiten, liegt das Hindernis für echten geschäftlichen Nutzen oft in der Integration intelligenter Agenten mit starren Altsystemen. Die **Agentic Workflow Architecture (AWA)** erweist sich als leistungsfähiges Framework, um genau das zu lösen: durchgängige Workflows darstellen, statistische Simulationen ausführen, feingranulare Lean-Kennzahlen erfassen und schließlich langsame manuelle Kontaktpunkte in autonome agentische Prozesse überführen.

Im Folgenden ein ausführlicher Blick darauf, wie AWA den gesamten Lebenszyklus der Geschäftsprozessverbesserung (Business Process Improvement, BPI) unterstützt.

## 1. Komplexe durchgängige Workflows darstellen

Die meisten gewachsenen Prozesse existieren in Silos. AWA bietet eine vereinheitlichende deklarative Schnittstelle (zugänglich über JSON sowie die SDKs für TypeScript und Python), die das Routing von Prozessen standardisiert, unabhängig davon, wer – oder was – die Aufgabe ausführt.

Die Engine stützt sich auf eine standardisierte **Multi-Akteur**-Fähigkeit mit vier nativen Typen:
- `application`: Für Aufrufe von Legacy-Mainframes und REST-/SOAP-APIs.
- `human`: Für manuelle Validierungen und Genehmigungen.
- `robot`: Für physische robotergestützte Ausführungen (RPA/Hardware).
- `ai_agent`: Für Aufgaben, die von Large Language Models gesteuert werden (z. B. mit Gemini 2.5).

Wer einen AWA-Graphen mit Kontexten vom Typ `shared_state` oder `message_passing` aufbaut, kann komplexes Kanten-Routing mit Entscheidungslogik nach **DMN (Decision Model and Notation)** definieren, die über leistungsfähige FEEL-Ausdrücke nativ integriert ist. Ihre Altsysteme arbeiten weiter als Akteure vom Typ `application`, während moderne KI-Wrapper standardisierte Kontexte nahtlos aufnehmen.

## 2. Ausführungsabläufe visualisieren und steuern

Einen Geschäftsprozess abzubilden ist nur die halbe Miete; die Beteiligten müssen ihn sehen, um zu verstehen, wo die Engpässe liegen.

AWA bietet eine umfangreiche mehrdimensionale Visualisierung:
- **2D-gerichtete Graphen:** Mit Algorithmen für automatisches Layout wie `dagre` werden Workflows dynamisch als Diagramme mit Swimlanes dargestellt, in denen aktive Pfade während der Ausführung hervorgehoben werden.
- **Räumliche 3D-Layouts:** Integrierte Fähigkeiten mit Babylon.js ermöglichen eine konzeptionelle, mehrschichtige visuelle Abbildung (und holen Ihre Workflows in einen immersiven Planungsraum).
- **Der Kanban-Webclient:** Für Aufgaben mit menschlicher Beteiligung bietet AWA ein reaktives Board in Echtzeit. Jede Aufgabe ist farblich nach dem ausführenden Akteur gekennzeichnet (🟣 KI-Agent, 🔵 Anwendung, 🟢 Person), sodass Führungskräfte systemische Engpässe im Zeitverlauf in einer einheitlichen Steuerungsebene visuell erkennen können.

## 3. Datengetriebene Optimierung des Wertstroms

Wer wissen will, ob ein KI-Agent tatsächlich Zeit spart, braucht Kennzahlen. AWA verfügt über eine integrierte **Wertstromanalyse (Value Stream Mapping, VSM)**, die direkt an seine Ausführungs-Tokens gekoppelt ist.

Während ein Token durch den Graphen fließt, erfasst und protokolliert AWA automatisch:
- `process_time` (Zeit der aktiven Ausführung)
- `wait_time` (Zeit im Ruhezustand, z. B. in einer Warteschlange für Personen)
- `lead_time` (gesamte Durchlaufzeit von Anfang bis Ende)

Vor allem klassifiziert AWA nativ **Verschwendungskategorien nach DOWNTIME**. Schlägt ein Knoten vom Typ `application` fehl und erzwingt einen erneuten Versuch, protokolliert die Engine dies als `defect`. Wird ein Token angehalten, weil eine menschliche Eingabe aussteht, wird es als `waiting` gekennzeichnet. Die Architektur gibt diese umfangreichen JSON-Protokolle aus, mit denen Lean-Praktiker genau sehen können, welche Schritte keinen `value_added` erbringen.

## 4. Die Transformationsstrategie: Von Legacy zu agentisch

Die letzte und wichtigste Fähigkeit von AWA besteht darin, den Übergang von starrer Anwendungslogik oder langsamen menschlichen Workflows zu agentischen Pfaden zu ermöglichen.

Das Vorgehen ist einfach:
1. **Den Ist-Zustand als Basislinie erfassen:** Bilden Sie die Legacy-Endpunkte als Aufgaben vom Typ `application` und manuelle Kontaktpunkte als Aufgaben vom Typ `human` ab. Führen Sie den Prozess aus, sammeln Sie reale Daten und ermitteln Sie die Knoten mit der höchsten Verschwendung vom Typ `waiting` und dem größten Mehraufwand an `lead_time`.
2. **Den KI-Agenten einsetzen:** Ändern Sie für den Engpass den Akteurstyp auf `ai_agent`.
3. **Mit Skills ausstatten:** Eine KI ist nur so gut wie ihre Fähigkeiten. Hängen Sie mit AWA einen Skill `ai_context` (für Fachregeln und SOP-Vorgaben) und einen Skill `tool_proficiency` an (der es ihr erlaubt, bestehende Validierungs-Endpunkte der Altsysteme sicher aufzurufen).
4. **Simulieren und validieren:** Testen Sie den neu geschaffenen agentischen Ablauf in der Simulationsumgebung von AWA. Vergleichen Sie die neuen simulierten VSM-Auswertungen mit der Legacy-Basislinie und belegen Sie die Verringerung der Verschwendung, bevor Sie vollständig migrieren.

### Fazit

Die Agentic Workflow Architecture nimmt dem Einsatz von KI im Unternehmen das Rätselraten. Sie führt nicht nur LLM-Prompts aus; sie schließt die Lücke, indem sie den KI-Agenten zu einem vollwertigen Mitglied neben Ihren bestehenden Mitarbeitenden und Legacy-Mainframe-Systemen macht.

Mit nativem Lean-Tracking, ausgefeilten DMN-Regeln und robusten Warteschlangen für menschliche Interaktion positioniert sich AWA als Architektur der Wahl für Organisationen, die moderne Prozessautomatisierung ernst nehmen.
