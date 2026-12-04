---
translation_of: GOVERNANCE.md
source_sha256: b44ebef4aa194a646977610542bc1c129a5c174daec360ff8e4d4c4991c31a47
---

# Gouvernance

Ce document décrit comment le projet Agentic Workflow Architecture (AWA) prend ses décisions, comment la spécification évolue et comment une implémentation revendique sa conformité. Il s’applique à chaque partie du dépôt : la spécification, les JSON Schemas, la suite de conformité et les SDK.

## Principes

Le projet suit cinq principes.

1. **La spécification fait autorité.** `docs/specification.md` et les JSON Schemas de `spec/json-schema` sont normatifs. Lorsqu’un SDK et la spécification divergent, c’est le SDK qui est corrigé.
2. **Chaque règle normative est testable.** Une règle entre dans la spécification en même temps que les cas de conformité qui la testent, partout où la règle peut être énoncée sans dépendre d’une implémentation particulière.
3. **Deux implémentations prouvent une règle.** Une règle fait partie d’une version publiée de la spécification dès que deux implémentations indépendantes réussissent ses cas. Aujourd’hui, le SDK de référence TypeScript et le SDK Python jouent ce rôle.
4. **Les décisions se prennent en public.** Les propositions, les discussions et les décisions sont consignées dans le dépôt, dans les tickets et dans les pull requests.
5. **Neutralité vis-à-vis des fournisseurs.** La spécification nomme des capacités et des protocoles. Les fournisseurs de modèles, les produits et les éditeurs n’y apparaissent qu’à titre d’exemples d’une interface ouverte.

## Rôles

| Rôle | Responsabilités | Comment on accède au rôle |
|---|---|---|
| **Contributeur** | Toute personne qui ouvre un ticket, une proposition ou une pull request. | En contribuant. |
| **Mainteneur** | Relit et fusionne les pull requests, trie les tickets, maintient la cohérence des SDK, de la suite de conformité et de la documentation, et prépare les versions. | Proposé par un mainteneur et accepté par les mainteneurs, après des contributions soutenues. |
| **Éditeur de la spécification** | Est responsable du texte de `docs/specification.md`, veille à la cohérence de sa terminologie et de sa numérotation, et décide quand une proposition est prête à être soumise au vote. | Désigné par les mainteneurs parmi les mainteneurs. |
| **Implémenteur** | Construit une implémentation d’AWA, dans ce dépôt ou en dehors, et rend compte de sa conformité. | En publiant une implémentation et son rapport de conformité. |

Les mainteneurs et les éditeurs de la spécification actuels sont listés dans [`MAINTAINERS.md`](MAINTAINERS.md).

## Prise de décision

Le projet décide par **consensus tacite** (lazy consensus). Une proposition ou une pull request est acceptée lorsqu’un mainteneur l’approuve et qu’aucun mainteneur ne s’y oppose pendant la période d’examen.

| Type de modification | Période d’examen | Approbations |
|---|---|---|
| Une correction d’un SDK, de la documentation ou d’un exemple | Aucune au-delà de la relecture | Un mainteneur |
| Une nouvelle fonctionnalité d’un SDK qui laisse la spécification inchangée | Trois jours ouvrés | Un mainteneur |
| Une modification de la spécification, des JSON Schemas ou de la suite de conformité | Sept jours, au moyen d’une AWA Enhancement Proposal | Deux mainteneurs, dont un éditeur de la spécification |
| Une modification de ce document de gouvernance | Quatorze jours | Une majorité des deux tiers des mainteneurs |

Lorsqu’un mainteneur s’oppose, la discussion se poursuit jusqu’à ce que l’objection soit levée. Lorsque le consensus reste hors d’atteinte, les mainteneurs votent et la majorité simple l’emporte. Un éditeur de la spécification a voix prépondérante sur les questions relatives à la spécification.

Tant que le projet compte moins de trois mainteneurs, le responsable du projet assure chacune des approbations du tableau, et chaque période d’examen s’applique intégralement afin que la communauté puisse s’exprimer.

## Modifier la spécification

Toute modification normative suit le processus des AWA Enhancement Proposals (AEP) décrit dans [`docs/proposals/README.md`](docs/proposals/README.md).

1. **Proposition.** L’auteur ouvre une pull request qui ajoute une proposition dans `docs/proposals`, à partir du modèle. La proposition expose le problème, le texte normatif, les cas de conformité et l’effet sur les documents existants.
2. **Examen.** La proposition reste ouverte pendant la période d’examen. L’éditeur de la spécification vérifie que chaque règle est testable et cohérente avec le reste de la spécification.
3. **Acceptation.** Une fois approuvée, la proposition passe au statut `accepted`.
4. **Implémentation.** Le texte normatif, les JSON Schemas et les cas de conformité sont intégrés dans une seule pull request, avec l’implémentation de référence. Le statut devient `implemented`.
5. **Publication.** La modification paraît dans la version suivante de la spécification dès qu’une seconde implémentation réussit ses cas. Le statut devient `final`.

### Versions de la spécification

La spécification porte un numéro de version de la forme `major.minor`, indépendant des versions des SDK (section 2.3 de la spécification).

- Une version **mineure** ajoute des capacités. Tout document valide sous la version mineure précédente reste valide et conserve son sens.
- Une version **majeure** peut changer le sens de documents existants. L’annexe B de la spécification recense chacun de ces changements, et les notes de version indiquent les étapes de migration.
- Une version à l’état de **brouillon** peut changer. Une version **publiée** est figée ; ses corrections sont publiées sous forme d’errata dans les notes de version.

## Revendications de conformité

Une implémentation revendique un niveau de conformité lorsqu’elle réussit chaque cas de ce niveau dans `spec/conformance`, sans en ignorer aucun. Une revendication précise trois éléments :

1. la version de la spécification, par exemple `1.1` ;
2. les niveaux revendiqués, par exemple `core`, `decision`, `verified` ;
3. le commit de la suite de conformité que l’implémentation a exécutée.

Un implémenteur publie sa revendication avec la sortie de l’exécuteur de tests, afin que chacun puisse la reproduire. Le tableau des implémentations de la spécification (section 2.2) liste les implémentations dont les mainteneurs ont reproduit les revendications. Un implémenteur demande à y figurer en ouvrant un ticket avec le modèle de conformité.

L’expression **« conforme à AWA au niveau X »** désigne une implémentation dont la revendication au niveau X est reproductible. Un programme de certification délivrant une marque selon ces règles fait partie de la feuille de route de [`ROADMAP.md`](ROADMAP.md).

## Propriété intellectuelle

Le code, la spécification et la suite de conformité sont publiés sous la licence Apache 2.0 ([`LICENSE`](LICENSE)). En vertu de la section 5 de cette licence, chaque contribution est proposée sous la même licence. La section 3 de la licence accorde une licence de brevet de la part de chaque contributeur pour ses contributions.

## Vers une fondation

Le projet entend rejoindre une fondation neutre dès qu’il disposera d’une troisième implémentation indépendante et de mainteneurs issus de plusieurs organisations. Les étapes sont listées dans [`ROADMAP.md`](ROADMAP.md). Ce document de gouvernance est rédigé de manière à pouvoir être transposé dans la charte d’une fondation avec peu de modifications.

## Code de conduite et sécurité

Chaque participant respecte le [code de conduite](CODE_OF_CONDUCT.md). Les problèmes de sécurité suivent le processus décrit dans [`SECURITY.md`](SECURITY.md).
