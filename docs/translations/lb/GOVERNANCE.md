---
translation_of: GOVERNANCE.md
source_sha256: 7af92d34093f16ce00c28a36a28582ef20b10568c86644c2adf0e0c61fceb008
---
# Gouvernance

Dëst Dokument beschreift, wéi de Projet Agentic Workflow Architecture (AWA) Entscheedungen hëlt, wéi d'Spezifikatioun sech ännert a wéi eng Implementatioun Konformitéit reklaméiert. Et gëllt fir all Deel vum Repository: d'Spezifikatioun, d'JSON-Schemaen, d'Konformitéitssuite an d'SDKen.

## Prinzipien

De Projet hält sech u fënnef Prinzipien.

1. **D'Spezifikatioun ass d'Autoritéit.** `docs/specification.md` an d'JSON-Schemaen an `spec/json-schema` sinn normativ. Wann en SDK an d'Spezifikatioun sech widderspriechen, gëtt den SDK korrigéiert.
2. **All normativ Reegel ass testbar.** Eng Reegel kënnt zesumme mat de Konformitéitstestfäll, déi se testen, an d'Spezifikatioun, iwwerall do, wou d'Reegel sech ouni eng bestëmmt Implementatioun formuléiere léisst.
3. **Zwou Implementatiounen beweisen eng Reegel.** Eng Reegel gëtt Deel vun enger publizéierter Versioun vun der Spezifikatioun, soubal zwou onofhängeg Implementatiounen hir Testfäll bestinn. Haut iwwerhuelen de TypeScript-Referenz-SDK an de Python-SDK dës Roll.
4. **Entscheedunge falen am Ëffentlechen.** Virschléi, Diskussiounen an Entscheedunge ginn am Repository, an Issuen an a Pull Requests festgehalen.
5. **Neutralitéit géigeniwwer Fournisseuren.** D'Spezifikatioun nennt Fäegkeeten a Protokoller. Modellprovider, Produkter a Fournisseure kommen nëmmen als Beispiller fir eng oppen Interface vir.

## Rollen

| Roll | Verantwortung | Wéi een d'Roll kritt |
|---|---|---|
| **Proprietär vum Projet** | Féiert de Projet a leet seng Richtung fest. Approuvéiert all Ännerung, gëtt d'Siegel „AWA conformant“ a nennt Maintainer an Editeure vun der Spezifikatioun, wann de Projet se brauch. | De Grënner vum Projet, genannt an [`MAINTAINERS.md`](MAINTAINERS.md). |
| **Contributeur** | Jiddereen, deen en Issue, e Virschlag oder e Pull Request opmécht. | Andeems e bäidréit. |
| **Maintainer** | Iwwerpréift Pull Requests a féiert se zesummen, sortéiert Issuen, hält d'SDKen, d'Konformitéitssuite an d'Dokumentatioun kohärent a bereet d'Publikatiounen vir. | Vum Proprietär vum Projet ernannt. De Projet rekrutéiert keng Maintainer. |
| **Editeur vun der Spezifikatioun** | Ass verantwortlech fir den Text vun `docs/specification.md`, hält seng Terminologie a seng Nummeréierung kohärent an entscheet, wéini e Virschlag prett fir d'Zoustëmmung ass. | Vum Proprietär vum Projet ernannt. |
| **Implementateur** | Baut eng Implementatioun vun AWA an oder ausserhalb vun dësem Repository a mellt hir Konformitéit. | Andeems en eng Implementatioun an hire Konformitéitsbericht publizéiert. |

Déi aktuell Maintainer an Editeure vun der Spezifikatioun stinn an [`MAINTAINERS.md`](MAINTAINERS.md).

## Entscheedungen huelen

De **Proprietär vum Projet entscheet**. All Ännerung geschitt ëffentlech, an engem Pull Request, a bleift während hirer Iwwerpréiwungsperiod op, fir datt jiddereen se kommentéiere kann. Kommentaren a Widderspréch kréien eng Äntwert am Pull Request, ier de Proprietär entscheet.

| Aart vun Ännerung | Iwwerpréiwungsperiod | Zoustëmmung |
|---|---|---|
| Eng Korrektur un engem SDK, un der Dokumentatioun oder un engem Beispill | Keng iwwer d'Iwwerpréiwung eraus | De Proprietär vum Projet, oder e Maintainer, deen hien fir dee Beräich ernannt huet |
| Eng nei SDK-Funktioun, déi d'Spezifikatioun net ännert | Dräi Aarbechtsdeeg | De Proprietär vum Projet, oder e Maintainer, deen hien fir dee Beräich ernannt huet |
| Eng Ännerung un der Spezifikatioun, un de JSON-Schemaen oder un der Konformitéitssuite | Siwen Deeg, iwwer en AWA Enhancement Proposal | De Proprietär vum Projet |
| Eng Ännerung un dësem Gouvernance-Dokument | Véierzéng Deeg | De Proprietär vum Projet |

## D'Spezifikatioun änneren

All normativ Ännerung leeft duerch de Prozess vun den AWA Enhancement Proposals (AEP), deen an [`docs/proposals/README.md`](docs/proposals/README.md) beschriwwen ass.

1. **Virschlag.** Den Auteur mécht e Pull Request op, deen e Virschlag ënner `docs/proposals` derbäisetzt, mat der Virlag. De Virschlag nennt de Problem, den normativen Text, d'Konformitéitstestfäll an d'Wierkung op bestoend Dokumenter.
2. **Iwwerpréiwung.** De Virschlag bleift während der Iwwerpréiwungsperiod op. Den Editeur vun der Spezifikatioun préift, ob all Reegel testbar ass a mam Rescht vun der Spezifikatioun zesummepasst.
3. **Unnahm.** Soubal en approuvéiert ass, gëtt de Status vum Virschlag `accepted`.
4. **Implementatioun.** Den normativen Text, d'JSON-Schemaen an d'Konformitéitstestfäll kommen an engem eenzege Pull Request, zesumme mat der Referenzimplementatioun. De Status gëtt `implemented`.
5. **Publikatioun.** D'Ännerung kënnt an déi nächst Versioun vun der Spezifikatioun, soubal eng zweet Implementatioun hir Testfäll besteet. De Status gëtt `final`.

### Versioune vun der Spezifikatioun

D'Spezifikatioun huet eng Versioun an der Form `major.minor`, onofhängeg vun de Versioune vun den SDKen (Abschnitt 2.3 vun der Spezifikatioun).

- Eng **Minor**-Versioun setzt Fäegkeeten derbäi. All Dokument, dat ënner der viregter Minor-Versioun gëlteg war, bleift gëlteg a behält seng Bedeitung.
- Eng **Major**-Versioun kann d'Bedeitung vu bestoenden Dokumenter änneren. Den Annex B vun der Spezifikatioun lëscht all esou eng Ännerung op, an d'Release Notes ginn d'Migratiounsschrëtt un.
- Eng Versioun am **Entworf** kann sech änneren. Eng **publizéiert** Versioun ass fest; Korrekture fir se ginn als Errata an de Release Notes publizéiert.

## Konformitéit reklaméieren

Eng Implementatioun reklaméiert eng Konformitéitsstuf, wa se all Testfall vun där Stuf an `spec/conformance` besteet, ouni een auszeloossen. Eng Reklamatioun nennt dräi Saachen:

1. d'Versioun vun der Spezifikatioun, zum Beispill `1.1`;
2. déi reklaméiert Stufen, zum Beispill `core`, `decision`, `verified`;
3. de Commit vun der Konformitéitssuite, déi d'Implementatioun duerchlaf huet.

En Implementateur publizéiert d'Reklamatioun mat der Ausgab vum Testrunner, fir datt jiddereen se nospille kann. D'Tabell vun den Implementatiounen an der Spezifikatioun (Abschnitt 2.2) lëscht d'Implementatiounen op, deenen hir Reklamatiounen de Projet nogespillt huet. En Implementateur freet eng Opnam an d'Lëscht un, andeems en en Issue mat der Konformitéitsvirlag opmécht.

Den Ausdrock **„AWA-konform op der Stuf X“** beschreift eng Implementatioun mat enger nospillbarer Reklamatioun op der Stuf X. E Zertifizéierungsprogramm, deen no dëse Reegelen e Siegel vergëtt, ass Deel vum Fuerplang an [`ROADMAP.md`](ROADMAP.md).

## Geeschtegt Eegentum

De Code, d'Spezifikatioun an d'Konformitéitssuite si ënnert der Apache License 2.0 publizéiert ([`LICENSE`](LICENSE)). Nom Abschnitt 5 vun dëser Lizenz gëtt all Bäitrag ënnert där selwechter Lizenz ugebueden. Den Abschnitt 3 vun der Lizenz gëtt vun all Contributeur eng Patentlizenz fir seng Bäiträg.

## Verantwortung fir de Projet

De Projet gëtt vu sengem Proprietär gefouert, deen dofir verantwortlech bleift. D'Spezifikatioun, d'SDKen an d'Konformitéitssuite bleiwen ënner der Lizenz hei uewen op. De Projet plangt net, bei eng Fondatioun ze wiesselen: en géif et nëmmen iwwerleeën, wann e grousse Benotzer et zur Bedingung vu senger Aféierung géif maachen, an zu Konditiounen, déi d'Richtung vun der Spezifikatioun bei hirem Proprietär loossen ([`ROADMAP.md`](ROADMAP.md), Schrëtt 7).

## Verhalenskodex a Sécherheet

All Participant hält sech un de [Verhalenskodex](CODE_OF_CONDUCT.md). Sécherheetsproblemer ginn no dem Prozess an [`SECURITY.md`](SECURITY.md) behandelt.
