---
translation_of: ROADMAP.md
source_sha256: f31fc407b10d20328740ee2929f7275f21d2421395d250ded37b5ed0a289b608
---
# Fuerplang

Dëse Fuerplang beschreift d'Schrëtt, déi AWA vun enger Spezifikatioun mat zwou Implementatiounen zu engem internationale Standard fir agentesch Workflows bréngen. All Schrëtt nennt, wat e liwwert a wéi de Projet weess, datt e fäerdeg ass.

**Stand de 26.11.2026.** De Schrëtt 1 waart op d'Zougangsdonnéeë fir d'Publikatioun an op den Tag `v2.0.0`. De Schrëtt 2 huet seng Gouvernance-Fichieren a säi Prozess fir Virschléi op `main` a begréisst Maintainer aus aneren Organisatiounen. De Schrëtt 3 huet den erweiderten Nowäisbericht, de Konformitéitsguide an dat duerchgeschafft Beispill. D'Schrëtt 4 bis 7 kommen duerno.

## 1. D'Versioun 2.0.0 publizéieren

D'SDKen an der Versioun 2.0.0 implementéieren d'Spezifikatioun 1.1 komplett.

| Liwwerung | Fäerdeg, wann |
|---|---|
| De npm-Pak `agentic-workflow-architecture` 2.0.0 | De Pak sech mat `npm install agentic-workflow-architecture` installéiere léisst |
| D'PyPI-Distributioun `agentic-workflow-architecture` 2.0.0 | D'Distributioun sech mat `pip install agentic-workflow-architecture` installéiere léisst |
| De GitHub-Release `v2.0.0` | De Release béid Päck an d'Release Notes dréit |
| D'Spezifikatioun 1.1 als publizéiert markéiert | Am Kapp vun `docs/specification.md` „Version 1.1“ steet |

[`RELEASING.md`](RELEASING.md) beschreift d'Schrëtt vun enger Publikatioun.

## 2. Oppe Gouvernance

De Projet leeft no geschriwwene Reegelen, un déi jiddereen sech hale kann.

| Liwwerung | Fäerdeg, wann |
|---|---|
| [`GOVERNANCE.md`](GOVERNANCE.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md) | D'Fichieren op `main` sinn |
| De Prozess vun den AWA Enhancement Proposals | All normativ Ännerung no der 1.1 als Virschlag an [`docs/proposals`](docs/proposals) ufänkt |
| Maintainer aus e puer Organisatiounen | [`MAINTAINERS.md`](MAINTAINERS.md) Maintainer aus mindestens dräi Organisatiounen opzielt |

## 3. Nowäiser fir reguléiert Asätz

Organisatiounen, déi KI-Systemer ënnert der KI-Verordnung (EU) 2024/1689, dem NIST AI RMF oder der ISO/IEC 42001 asetzen, benotzen d'Opzeechnung vun AWA als Nowäis fir hir eege Konformitéitsaarbecht.

| Liwwerung | Fäerdeg, wann |
|---|---|
| En Nowäisbericht, dee Leitplanken, Autorisatiounsentscheedungen an Ënnerduerchleef ofdeckt | D'Stuf `evidence` fir all eenzelt dovun Testfäll huet |
| E Konformitéitsguide | [`docs/compliance/eu-ai-act.md`](docs/compliance/eu-ai-act.md) all Flicht deenen Opzeechnungen an Deeler vum Bericht zouuerdent, déi hir déngen, mat engem duerchgeschafte Beispill |
| En Referenzasaz fir e reguléierte Prozess | E Beispillworkflow mat enger Richtlinn, Leitplanken an engem Nowäisbericht leeft, a seng Resultater am Repository publizéiert sinn |

## 4. Eng drëtt Implementatioun

Eng Implementatioun, déi ausserhalb vun dësem Repository geschriwwe gouf, besteet d'Konformitéitssuite. Dat beweist, datt d'Spezifikatioun an hir Testfäll duergi fir AWA ze bauen.

| Liwwerung | Fäerdeg, wann |
|---|---|
| E Guide fir Implementateuren | `spec/conformance/README.md` en neien Implementateur vun engem eidele Projet bis op d'Stuf `core` féiert |
| Eng drëtt Implementatioun | Eng onofhängeg Implementatioun eng nospillbar Reklamatioun op de Stufen `core`, `decision` a `verified` oder méi héich publizéiert |

## 5. Ökosystem

Tools a Frameworke liesen, schreiwen a lafen AWA-Dokumenter.

| Liwwerung | Fäerdeg, wann |
|---|---|
| Schemaen an den Editeure fannen | D'AWA-Schemaen am Katalog vu SchemaStore stinn, sou datt Editeuren `*.awa.json`-Fichiere beim Tippe validéieren |
| Stabil Schema-Identifikatoren | D'Domän am `$id` vun all Schema d'Schemaen ausliwwert |
| Brécke bei Agent-Frameworken | Mindestens een Agent-Framework AWA-Aktivitéiten ausféiert oder seng Grafen als AWA-Dokumenter exportéiert |
| E Site | En ëffentleche Site d'Spezifikatioun, d'Guiden, de Playground an d'Lëscht vun den Implementatiounen weist |

## 6. Zertifizéierung

Implementateuren a Fournisseure weisen hir Konformitéit mat engem unerkannte Siegel.

| Liwwerung | Fäerdeg, wann |
|---|---|
| E Format fir Konformitéitsberichter | Eng Implementatioun hir Reklamatioun als maschinneliesbare Bericht publizéiert, dee jiddereen nospille kann |
| E Zertifizéierungsprogramm | D'Maintainer d'Siegel „AWA conformant“ no de Reegele vun [`GOVERNANCE.md`](GOVERNANCE.md#conformance-claims) vergi |

## 7. En neutralt Doheem

De Projet wiesselt bei eng Fondatioun, déi oppe Standarden hëlt, an d'Spezifikatioun geet de Standardiséierungswee vun där Fondatioun.

| Liwwerung | Fäerdeg, wann |
|---|---|
| Eng Fondatioun | Eng Fondatioun de Projet ophëlt an d'Gouvernance an hir Statute wiesselt |
| E Standardiséierungswee | D'Spezifikatioun an de Prozess vun der Fondatioun op en approuvéierte Standard hi kënnt |
