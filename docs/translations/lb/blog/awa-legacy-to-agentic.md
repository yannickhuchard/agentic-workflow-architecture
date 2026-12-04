---
translation_of: blog/awa-legacy-to-agentic.md
source_sha256: 2eb87cb565f57d0f93e4579c452c291758012adc1d53a578a0dba3de68d07c79
title: "Agentic Workflow Architecture (AWA): Eng Bréck tëscht Legacy-Systemer an der Prozessautomatiséierung mat KI"
---
# Agentic Workflow Architecture (AWA): Eng Bréck tëscht Legacy-Systemer an der Prozessautomatiséierung mat KI

Wann Organisatiounen hir KI-Initiativen ausbauen, läit d'Hürd fir e richtege Geschäftswäert ze schafen dacks doranner, intelligent Agente mat steiwen, ale Systemer ze verbannen. D'**Agentic Workflow Architecture (AWA)** kënnt als e staarke Kader, fir genee dat ze léisen: Workflows vun Ufank bis Enn duerstellen, statistesch Simulatioune lafe loossen, fein Lean-Kennzuelen erfaassen an, um Enn, lues manuell Kontaktpunkten op autonom agentesch Prozesser migréieren.

Hei e grëndleche Bléck dorop, wéi AWA de ganze Liewenszyklus vun der Verbesserung vu Geschäftsprozesser (Business Process Improvement, BPI) erliichtert.

## 1. Komplex Workflows vun Ufank bis Enn duerstellen

Déi meescht al Prozesser existéieren a Siloen. AWA bitt eng vereenegend deklarativ Interface (iwwer JSON a SDKen fir TypeScript a Python zougänglech), déi de Routing vum Prozess standardiséiert, egal wien – oder wat – d'Aufgab ausféiert.

De Motor stäipt sech op eng standardiséiert **Multi-Akteur**-Fäegkeet mat véier nativen Typen:
- `application`: fir Mainframes an Opruffer vun REST/SOAP-APIen aus der Legacy.
- `human`: fir manuell Validatiounen a Fräigaben.
- `robot`: fir physesch robotesch Ausféierungen (RPA/Hardware).
- `ai_agent`: fir Aufgaben, déi vu grousse Sproochmodeller gedriwwe ginn (z. B. mat Gemini 2.5).

Andeems Équipen en AWA-Graf mat Kontexter vum Typ `shared_state` oder `message_passing` bauen, kënne se komplext Routing iwwer d'Kanten definéieren, mat Decisiounslogik a **DMN (Decision Model and Notation)**, nativ iwwer staark FEEL-Ausdréck integréiert. Är al Systemer schaffe weider als Akteuren `application`, während modern KI-Wrapper standardiséiert Kontexter ouni Problem iwwerhuelen.

## 2. Ausféierungsfléiss visualiséieren a geréieren

E Geschäftsprozess ze kartéieren ass nëmmen d'Halschent vun der Aarbecht; déi Bedeelegt mussen e gesinn, fir ze verstoen, wou d'Engpäss leien.

AWA bréngt eng räich, méidimensional Visualiséierung mat:
- **2D-geriicht Grafen:** Mat Algorithme fir automatesch Layout wéi `dagre` gi Workflows dynamesch als Diagrammer mat Bunne gezeechent, an deenen déi aktiv Weeër während der Ausféierung ervirgehuewe ginn.
- **3D-Raumlayouten:** Agebaute Fäegkeete mat Babylon.js erlaben eng konzeptuell, visuell Kartéierung op e puer Niveauen (an Är Workflows kommen an en immersive Planungsraum).
- **De Kanban-Webclient:** Fir Aufgaben, bei deenen e Mënsch an der Schleef ass, bitt AWA e reaktiivt Board an Echtzäit. All Aufgab ass no dem Akteur, dee se ausféiert, faarweg markéiert (🟣 KI-Agent, 🔵 Applikatioun, 🟢 Mënsch), sou datt Manager systemesch Engpäss mat der Zäit an enger eenzeger Kontrollfläch mat bloussem A erkenne kënnen.

## 3. Datebaséiert Optimiséierung vum Wäertstroum

Wann Dir wësse wëllt, ob e KI-Agent wierklech Zäit spuert, braucht Dir Kennzuelen. AWA huet eng agebauten **Value Stream Mapping (VSM)**, direkt un seng Ausféierungstoken gebonnen.

Während en Token duerch de Graf fléisst, erfaasst a protokolléiert AWA automatesch:
- `process_time` (Zäit, an där aktiv ausgefouert gëtt)
- `wait_time` (Zäit, an där näischt geschitt, z. B. an enger Waardeschlaang fir eng Persoun)
- `lead_time` (gesamt Liwwerzäit vun Ufank bis Enn)

Virun allem klasséiert AWA nativ d'**Verschwendungskategorien no DOWNTIME**. Wann en Node `application` feelschléit an e neie Versuch erzwéngt, protokolléiert de Motor dat als `defect`. Wann en Token op en Input vun enger Persoun waart a pauséiert ass, gëtt e als `waiting` markéiert. D'Architektur gëtt dës räich JSON-Logs eraus, mat deenen Lean-Praktiker genee gesinn, wéi eng Schrëtt keen `value_added` bréngen.

## 4. D'Transformatiounsstrategie: vun der Legacy bei d'Agentescht

Déi lescht a wichtegst Fäegkeet vun AWA ass, den Iwwergank vu steiwer Applikatiounslogik oder luese mënschleche Workflows op agentesch Weeër z'erméiglechen.

D'Virgoensweis ass einfach:
1. **Den Ist-Zoustand als Basis huelen:** Stellt déi al Endpunkten als Aufgaben `application` an déi manuell Kontaktpunkten als Aufgaben `human` duer. Loosst de Prozess lafen, sammelt Donnéeën aus der Realitéit an identifizéiert d'Noden mat der gréisster Verschwendung `waiting` an dem gréissten Opwand bei der `lead_time`.
2. **De KI-Agent asetzen:** Fir de Block, deen den Engpass ass, wiesselt den Akteurtyp op `ai_agent`.
3. **Mat Skills ausrüsten:** Eng KI ass nëmme sou gutt wéi hir Fäegkeeten. Hänkt mat AWA e Skill `ai_context` (fir fachlech Reegelen a SOP-Richtlinnen) an e Skill `tool_proficiency` drun (dee se bestoend al Validéierungsendpunkte sécher ausféiere léisst).
4. **Simuléieren a validéieren:** Test den neie agentesche Floss an der Simulatiounsëmgéigend vun AWA. Vergläicht déi nei simuléiert VSM-Analysen mat der aler Basis, a beweist d'Reduktioun vun der Verschwendung, éier Dir komplett migréiert.

### Conclusioun

D'Agentic Workflow Architecture hëlt d'Rotschpill aus dem Asaz vun KI an der Entreprise. Si féiert net just LLM-Prompten aus; si mécht d'Bréck, andeems se de KI-Agent zu engem vollwäertege Bierger niewent Ärem bestoende Personal an Äre Legacy-Mainframes mécht.

Mat nativem Lean-Tracking, déiwe DMN-Reegelen a robuste Waardeschlaange fir d'Interaktioun mat Mënschen ass AWA d'Architektur vun der Wiel fir Organisatiounen, déi et eescht mat moderner Prozessautomatiséierung mengen.
