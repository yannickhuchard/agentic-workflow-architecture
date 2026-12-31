---
translation_of: ROADMAP.md
source_sha256: 0fddaea7a10156b061d85271c41bc0a088c7ecc5e9d6c4c15543f819b3770e3e
---

# Feuille de route

Cette feuille de route décrit les étapes qui mènent AWA d’une spécification dotée de deux implémentations à une norme internationale pour les workflows agentiques. Chaque étape indique ce qu’elle livre et comment le projet sait qu’elle est achevée.

**État au 31 décembre 2026.** L’étape 1 est achevée : le SDK TypeScript est sur npm et le SDK Python sur PyPI en version 2.0.0, et la spécification 1.1 est publiée. L’étape 2 a ses fichiers de gouvernance et son processus de propositions sur `main`, et le projet est dirigé par son responsable. L’étape 3 dispose du rapport de preuves étendu, du guide de conformité réglementaire et de l’exemple complet. Les étapes 4 à 6 suivent. L’étape 7 est une option, non un projet.

## 1. Publier la version 2.0.0

Les SDK en version 2.0.0 implémentent intégralement la spécification 1.1.

| Livrable | Achevé lorsque |
|---|---|
| Le paquet npm `agentic-workflow-architecture` 2.0.0 | Le paquet s’installe avec `npm install agentic-workflow-architecture` |
| La distribution PyPI `agentic-workflow-architecture` 2.0.0 | La distribution s’installe avec `pip install agentic-workflow-architecture` |
| La version GitHub `v2.0.0` | La version contient les deux paquets et les notes de version |
| La spécification 1.1 marquée comme publiée | L’en-tête de `docs/specification.md` indique « Version 1.1 » |

[`RELEASING.md`](RELEASING.md) décrit les étapes de publication.

## 2. Une gouvernance ouverte

Le projet fonctionne selon des règles écrites que chacun peut suivre.

| Livrable | Achevé lorsque |
|---|---|
| [`GOVERNANCE.md`](GOVERNANCE.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md), [`SECURITY.md`](SECURITY.md) | Les fichiers sont sur `main` |
| Le processus des AWA Enhancement Proposals | Chaque modification normative postérieure à la 1.1 commence par une proposition dans [`docs/proposals`](docs/proposals) |
| Un garant responsable | [`GOVERNANCE.md`](GOVERNANCE.md) indique que le responsable du projet dirige le projet et approuve ses modifications, et [`MAINTAINERS.md`](MAINTAINERS.md) nomme le responsable |

## 3. Des preuves pour les déploiements réglementés

Les organisations qui déploient des systèmes d’IA soumis au règlement (UE) 2024/1689 sur l’intelligence artificielle, au NIST AI RMF ou à la norme ISO/IEC 42001 utilisent le journal d’AWA comme preuve dans leur propre démarche de conformité.

| Livrable | Achevé lorsque |
|---|---|
| Un rapport de preuves qui couvre les garde-fous, les décisions d’autorisation et les exécutions enfants | Le niveau `evidence` comporte des cas pour chacun d’eux |
| Un guide de conformité réglementaire | [`docs/compliance/eu-ai-act.md`](docs/compliance/eu-ai-act.md) associe chaque obligation aux entrées du journal et aux parties du rapport qui y répondent, avec un exemple détaillé |
| Un déploiement de référence pour un processus réglementé | Un workflow d’exemple s’exécute avec une politique d’autorisation, des garde-fous et un rapport de preuves, et ses sorties sont publiées dans le dépôt |

## 4. Une troisième implémentation

Une implémentation écrite en dehors de ce dépôt réussit la suite de conformité. Cela prouve que la spécification et ses cas suffisent pour construire AWA.

| Livrable | Achevé lorsque |
|---|---|
| Un guide de l’implémenteur | `spec/conformance/README.md` mène un nouvel implémenteur d’un projet vide jusqu’au niveau `core` |
| Une troisième implémentation | Une implémentation indépendante publie une revendication reproductible aux niveaux `core`, `decision` et `verified` ou au-delà |

## 5. Écosystème

Des outils et des frameworks lisent, écrivent et exécutent des documents AWA.

| Livrable | Achevé lorsque |
|---|---|
| La découverte des schémas dans les éditeurs | Les schémas AWA figurent dans le catalogue SchemaStore, afin que les éditeurs valident les fichiers `*.awa.json` pendant la saisie |
| Des identifiants de schéma stables | Le domaine figurant dans le `$id` de chaque schéma sert les schémas |
| Des passerelles vers les frameworks d’agents | Au moins un framework d’agents exécute des activités AWA, ou exporte ses graphes sous forme de documents AWA |
| Un site web | Un site public présente la spécification, les guides, le bac à sable et la liste des implémentations |

## 6. Certification

Les implémenteurs et les éditeurs de logiciels attestent leur conformité au moyen d’une marque reconnue.

| Livrable | Achevé lorsque |
|---|---|
| Un format de rapport de conformité | Une implémentation publie sa revendication sous la forme d’un rapport lisible par machine que chacun peut reproduire |
| Un programme de certification | Le responsable du projet délivre la marque « AWA conformant » selon les règles de [`GOVERNANCE.md`](GOVERNANCE.md#conformance-claims) |

## 7. Une fondation, seulement si l’adoption l’exige

Le projet reste dirigé par son responsable. Il ne rejoindrait une fondation qui héberge des normes ouvertes que si un adoptant majeur en faisait une condition de son adoption, et à des conditions qui laissent l’orientation de la spécification à son responsable.

| Livrable | Achevé lorsque |
|---|---|
| Une décision | À la demande d’un adoptant, le responsable du projet décide si le projet rejoint une fondation, et laquelle |
