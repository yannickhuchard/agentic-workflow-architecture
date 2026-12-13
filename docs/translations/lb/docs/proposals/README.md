---
translation_of: docs/proposals/README.md
source_sha256: 10fa0f7b3796bc1533ba116119d83f923573a1e8c2e3a438e96607da6eeb6dba
---
# AWA Enhancement Proposals

En AWA Enhancement Proposal (AEP) beschreift eng Ännerung un der Spezifikatioun, un de JSON-Schemaen oder un der Konformitéitssuite. En hält de Problem, d'Entscheedung an d'Grënn fest, fir datt Implementateuren a Gutachter all Reegel och laang no hirer Redaktioun verstinn. D'Entscheedunge ginn no [`GOVERNANCE.md`](../../GOVERNANCE.md) geholl.

## Wéini e Virschlag schreiwen

Schreift e Virschlag fir all Ännerung un engem normativen Artefakt:

- en neien Abschnitt, eng nei Reegel oder eng geännert Reegel an `docs/specification.md`;
- eng nei oder geännert Eegenschaft an `spec/json-schema`;
- eng nei Konformitéitsstuf oder eng Ännerung um erwaarte Resultat vun engem Testfall.

Korrekturen un der Formuléierung, déi d'Bedeitung vun enger Reegel behalen, SDK-Funktiounen, déi d'Spezifikatioun scho ofdeckt, Dokumentatioun a Beispiller ginn direkt an e Pull Request.

## Liewenszyklus

| Status | Bedeitung |
|---|---|
| `draft` | Den Auteur schreift de Virschlag a begréisst fréi Kommentaren. |
| `review` | De Virschlag ass komplett, an d'Iwwerpréiwungsperiod aus [`GOVERNANCE.md`](../../GOVERNANCE.md#decision-making) leeft. |
| `accepted` | De Proprietär vum Projet huet de Virschlag approuvéiert. D'Ännerung ka implementéiert ginn. |
| `implemented` | Den normativen Text, d'Schemaen, d'Konformitéitstestfäll an d'Referenzimplementatioun sinn agefouert. |
| `final` | Eng zweet Implementatioun besteet d'Testfäll, an d'Ännerung ass Deel vun enger publizéierter Versioun vun der Spezifikatioun. |
| `withdrawn` | Den Auteur huet de Virschlag zréckgezunn. De Fichier bleift als Dokument bestoen. |
| `superseded` | E spéidere Virschlag huet dëse ersat, an de Fichier verlinkt drop. |

## E Virschlag schreiwen

1. Kopéiert [`0000-template.md`](0000-template.md) op `NNNN-short-title.md`, mat der nächster fräier Nummer.
2. Fëllt all Abschnitt vun der Virlag aus. Den normativen Text gëtt esou geschriwwen, wéi e spéider an der Spezifikatioun steet.
3. Maacht e Pull Request mam Titel `AEP NNNN: Short title` op, mam Status `review`.
4. Äntwert op d'Kommentaren aus der Iwwerpréiwung am Pull Request. Den Editeur vun der Spezifikatioun féiert de Virschlag an, soubal e ugeholl ass.

## Index

| Nummer | Titel | Status | Spezifikatioun |
|---|---|---|---|
| 0001 | [De Prozess vun den AEPen](0001-aep-process.md) | `final` | Gouvernance |
| 0002 | [De Kontrollpunkt vun der Leitplank `tool_result`](0002-guardrail-stage-tool-result.md) | `implemented` | 31.3, 31.5, 17.3 |
| 0003 | [En Ënnerduerchlaf ze starten ass Deel vu senger Opruff-Aktivitéit](0003-child-run-start-authorization.md) | `implemented` | 24.2, 30.4 |
| 0004 | [En Ënnerduerchlaf, deen aus engem permanente Grond feelgeschloen ass, gëtt net nach eng Kéier gestart](0004-permanent-causes-of-child-failures.md) | `implemented` | 9.3, 10.1, 24.3 |
| 0005 | [Momenter vun der Wourecht an Zeenen](0005-moments-of-truth-and-scenes.md) | `implemented` | 19.2, 19.8 |
