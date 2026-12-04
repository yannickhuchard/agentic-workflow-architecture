---
translation_of: GOVERNANCE.md
source_sha256: b44ebef4aa194a646977610542bc1c129a5c174daec360ff8e4d4c4991c31a47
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
| **Contributeur** | Jiddereen, deen en Issue, e Virschlag oder e Pull Request opmécht. | Andeems e bäidréit. |
| **Maintainer** | Iwwerpréift Pull Requests a féiert se zesummen, sortéiert Issuen, hält d'SDKen, d'Konformitéitssuite an d'Dokumentatioun kohärent a bereet d'Publikatiounen vir. | Vun engem Maintainer nominéiert a vun de Maintainer ugeholl, no dauerhafte Bäiträg. |
| **Editeur vun der Spezifikatioun** | Ass verantwortlech fir den Text vun `docs/specification.md`, hält seng Terminologie a seng Nummeréierung kohärent an entscheet, wéini e Virschlag prett fir e Vote ass. | Vun de Maintainer aus hire Reien ernannt. |
| **Implementateur** | Baut eng Implementatioun vun AWA an oder ausserhalb vun dësem Repository a mellt hir Konformitéit. | Andeems en eng Implementatioun an hire Konformitéitsbericht publizéiert. |

Déi aktuell Maintainer an Editeure vun der Spezifikatioun stinn an [`MAINTAINERS.md`](MAINTAINERS.md).

## Entscheedungen huelen

De Projet entscheet am **stëllen Averständnis** (lazy consensus). E Virschlag oder e Pull Request ass ugeholl, wann e Maintainer en approuvéiert a kee Maintainer bannent der Iwwerpréiwungsperiod widdersprécht.

| Aart vun Ännerung | Iwwerpréiwungsperiod | Zoustëmmungen |
|---|---|---|
| Eng Korrektur un engem SDK, un der Dokumentatioun oder un engem Beispill | Keng iwwer d'Iwwerpréiwung eraus | Ee Maintainer |
| Eng nei SDK-Funktioun, déi d'Spezifikatioun net ännert | Dräi Aarbechtsdeeg | Ee Maintainer |
| Eng Ännerung un der Spezifikatioun, un de JSON-Schemaen oder un der Konformitéitssuite | Siwen Deeg, iwwer en AWA Enhancement Proposal | Zwee Maintainer, ee vun hinnen Editeur vun der Spezifikatioun |
| Eng Ännerung un dësem Gouvernance-Dokument | Véierzéng Deeg | Eng Zweedrëttelmajoritéit vun de Maintainer |

Wann e Maintainer widdersprécht, geet d'Diskussioun weider, bis de Widdersproch geléist ass. Wann et kee Konsens gëtt, stëmmen d'Maintainer of, an déi einfach Majoritéit entscheet. Bei Froen zur Spezifikatioun huet en Editeur vun der Spezifikatioun déi entscheedend Stëmm.

Soulaang de Projet manner wéi dräi Maintainer huet, gëtt de Proprietär vum Projet all Zoustëmmung aus der Tabell, an all Iwwerpréiwungsperiod gëllt voll, fir datt d'Communautéit sech äussere kann.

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

En Implementateur publizéiert d'Reklamatioun mat der Ausgab vum Testrunner, fir datt jiddereen se nospille kann. D'Tabell vun den Implementatiounen an der Spezifikatioun (Abschnitt 2.2) lëscht d'Implementatiounen op, deenen hir Reklamatiounen d'Maintainer nogespillt hunn. En Implementateur freet eng Opnam an d'Lëscht un, andeems en en Issue mat der Konformitéitsvirlag opmécht.

Den Ausdrock **„AWA-konform op der Stuf X“** beschreift eng Implementatioun mat enger nospillbarer Reklamatioun op der Stuf X. E Zertifizéierungsprogramm, deen no dëse Reegelen e Siegel vergëtt, ass Deel vum Fuerplang an [`ROADMAP.md`](ROADMAP.md).

## Geeschtegt Eegentum

De Code, d'Spezifikatioun an d'Konformitéitssuite si ënnert der Apache License 2.0 publizéiert ([`LICENSE`](LICENSE)). Nom Abschnitt 5 vun dëser Lizenz gëtt all Bäitrag ënnert där selwechter Lizenz ugebueden. Den Abschnitt 3 vun der Lizenz gëtt vun all Contributeur eng Patentlizenz fir seng Bäiträg.

## De Wee bei eng Fondatioun

De Projet huet vir, bei eng neutral Fondatioun ze wiesselen, soubal en eng drëtt onofhängeg Implementatioun a Maintainer aus e puer Organisatiounen huet. D'Schrëtt stinn an [`ROADMAP.md`](ROADMAP.md). Dëst Gouvernance-Dokument ass esou geschriwwen, datt et mat wéinegen Ännerungen an d'Statute vun enger Fondatioun iwwerholl ka ginn.

## Verhalenskodex a Sécherheet

All Participant hält sech un de [Verhalenskodex](CODE_OF_CONDUCT.md). Sécherheetsproblemer ginn no dem Prozess an [`SECURITY.md`](SECURITY.md) behandelt.
