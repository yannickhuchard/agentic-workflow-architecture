---
translation_of: docs/interchange.md
source_sha256: 3999dc7bbf695cb1ec2cbac184fd1a380cd30da72d383dda703d571659f4ca4a
---

# AWA et les formats que les organisations utilisent déjà

Cette note est informative. Les règles normatives de lecture et d’écriture de BPMN, de DMN et de Serverless Workflow figurent à la section 27 de la [spécification](specification.md) ; cette note compare AWA à ces formats et aux frameworks utilisés pour construire des agents, afin que vous puissiez savoir ce qui passe d’un format à l’autre, ce qui ne passe pas, et quel outil convient à quelle tâche.

En bref :

| | Correspondance assurée par AWA | Son point fort | Ce qu’AWA apporte |
|---|---|---|---|
| BPMN 2.0 | Import et export, sans perte depuis AWA | Une modélisation des processus partagée par les métiers et l’informatique, avec une notation normalisée et des outils de modélisation matures | Des acteurs qui sont des agents IA, des contrats de résultat, la vérification, des outils, le routage des modèles, la connaissance, un journal d’exécution spécifié |
| DMN 1.x | Import et export des tables de décision | Des règles dont les métiers sont responsables, dans des tables dotées d’un langage d’expression normalisé (FEEL) | Des décisions qu’un modèle peut achever lorsqu’aucune règle ne s’applique, parmi des options énumérées |
| CNCF Serverless Workflow 1.0 | Export, avec la liste de ce qui n’a pas de correspondance | L’exécution d’une orchestration de services sur n’importe quel environnement d’exécution conforme | Le travail humain et le travail d’IA en tant qu’activités à part entière, les contrats, la connaissance, les parcours |
| Arazzo 1.0 | Aucune correspondance | La description de séquences d’appels d’API à partir de documents OpenAPI | Tout ce qui dépasse l’appel d’API : les personnes, les agents, les décisions, l’attente, la compensation |
| Frameworks d’agents (LangGraph, CrewAI, SDK d’agents des fournisseurs) | Aucune correspondance | L’écriture de l’agent lui-même en code : sa boucle, sa mémoire, ses outils | Une description déclarative et portable du travail autour de l’agent, et un journal de ce travail |

## BPMN 2.0

**Ce qui a une correspondance.** Un processus BPMN est un workflow AWA. Les couloirs sont des rôles ; les tâches utilisateur, manuelles et simples sont des activités humaines ; les tâches de service et de script sont des activités d’application ; un attribut `awa:actorType` signale la tâche d’un agent IA ou d’un robot. Les passerelles exclusives deviennent le routage d’AWA (première condition vraie, puis la branche par défaut) ; les passerelles parallèles deviennent des divisions et `join: "all"` ; les passerelles inclusives sont encodées au moyen de gardes et de fusions, de sorte que la jonction attende exactement les branches empruntées ; une passerelle basée sur les événements placée avant un message et une minuterie devient une attente avec délai d’expiration. Les événements de début, de fin, de message, de signal, de minuterie et d’erreur, les tâches d’envoi et de réception, les activités d’appel, les sous-processus intégrés, les objets de données et les gestionnaires de compensation ont tous leur place (27.3 à 27.6).

**D’AWA vers BPMN, rien ne se perd.** Ce pour quoi BPMN n’a pas d’élément (contrats de résultat, politiques de vérification, nouvelles tentatives, outils, contextes et leurs liaisons, références de modèles, niveaux de service, connaissance) voyage dans les `extensionElements` de BPMN, dans l’espace de noms `awa:` publié sous la forme [`spec/xsd/awa-interchange.xsd`](../spec/xsd/awa-interchange.xsd). Un exportateur n’y écrit que ce que les éléments BPMN n’expriment pas déjà, et chaque export est vérifié en le relisant. Chaque workflow de `examples/` fait l’aller-retour dans les deux SDK.

**Ce que BPMN possède et qu’AWA n’a pas.** Les événements de bordure d’erreur et d’escalade (des chemins alternatifs lorsqu’une activité échoue ou doit être escaladée), les événements non interrompants, les sous-processus événementiels, les transactions et l’annulation, les événements de fin de terminaison, les passerelles complexes, les boucles et les activités multi-instances, les minuteries à une date ou selon un cycle, et la sémantique de collaboration entre bassins (flux de messages, chorégraphies, conversations). Ils sont refusés à l’import, avec le motif (27.8), car les importer sous une forme qui se comporte différemment serait pire que de ne pas les importer. Certains ont en AWA une manière d’exprimer quelque chose de semblable : une condition sur le résultat de l’activité au lieu d’un événement de bordure d’erreur, un contrat de résultat qui escalade vers une personne au lieu d’un événement d’escalade, un arc de retour assorti d’une condition au lieu d’une boucle.

**Ce qu’AWA possède et que BPMN n’a pas.** BPMN dit *qui* réalise une tâche et de *quel type* de tâche il s’agit ; il ne dit pas ce qui doit être vrai du résultat. Les contrats de résultat et la vérification d’AWA échouent en position fermée, si bien que la réponse d’un agent qui ne les satisfait pas ne fait jamais avancer le travail. AWA achemine les appels de modèles selon des niveaux de capacité, avec des replis, fait passer les outils par un exécuteur unique qui enregistre chaque appel, distille ce qu’enseignent les exécutions en une connaissance revue, et spécifie le journal qu’écrit un moteur, ce qui rend les exécutions rejouables et comparables d’un moteur à l’autre. La sémantique d’exécution de BPMN est celle de chaque moteur ; celle d’AWA est spécifiée et testée par une suite de conformité.

## DMN 1.x

**Ce qui a une correspondance.** Une table de décision DMN est une table de décision AWA : les politiques de résultat `UNIQUE`, `FIRST`, `PRIORITY`, `ANY`, `COLLECT` et `RULE ORDER` ; les entrées, les sorties et leurs types ; les règles. Les tests unaires FEEL sont traduits dans le langage d’entrées d’AWA : comparaisons, intervalles, listes, négation, `null`, dates, ainsi que `contains`, `starts with`, `ends with` et `matches` (27.10).

**Ce que DMN possède et qu’AWA n’a pas.** Le langage FEEL complet (arithmétique, fonctions, contextes, quantificateurs), les graphes d’exigences de décision qui relient les décisions, les modèles de connaissances métier et les services de décision, les décisions à expression littérale, `OUTPUT ORDER` et les agrégations de `COLLECT`. Une table dont les entrées utilisent du FEEL qu’AWA ne peut pas exprimer est refusée, avec citation de l’expression. Une organisation qui conserve ses règles dans un moteur DMN peut les y laisser et brancher ce moteur sur AWA en tant que moteur de décision externe (5.5.4).

**Ce qu’AWA possède et que DMN n’a pas.** Une décision peut être achevée par un modèle lorsqu’aucune règle ne s’applique, en choisissant parmi des options énumérées avec un niveau de confiance déclaré (section 16), et chaque décision est journalisée avec la règle ou l’option qui l’a tranchée. Le langage d’entrées d’AWA est volontairement plus restreint que FEEL : chaque moteur l’évalue de la même façon.

## CNCF Serverless Workflow 1.0

**Ce qui a une correspondance.** L’export écrit chaque activité sous la forme d’un événement de demande et d’une attente de son achèvement, afin que quiconque la réalise (une personne, un agent, un robot, un service) puisse répondre ; les arcs conditionnels deviennent un `switch` en jq ; les divisions parallèles un `fork` ; les minuteries `wait` ; la publication d’un événement `emit` ; l’attente `listen` avec corrélation et délai d’expiration ; les politiques de nouvelles tentatives `try` avec temporisation exponentielle ; les tables de décision à première règle applicable un `switch` comportant un cas par règle (27.11).

**Ce que Serverless Workflow possède et qu’AWA n’a pas.** Des appels concrets à HTTP, OpenAPI, AsyncAPI, gRPC et à des conteneurs en tant que tâches du workflow, la transformation de données avec jq à chaque étape, des politiques d’authentification, et un ensemble croissant d’environnements d’exécution. AWA appelle les interfaces au travers des outils d’un agent et d’un acteur application plutôt que sous forme d’étapes du workflow.

**Ce qui n’a pas de correspondance, et que l’export liste.** Les rôles, les contrats de résultat, la vérification, les outils, la connaissance, les contextes, les niveaux de service, la compensation, les décisions par un modèle, les moteurs de décision externes, les tables de décision autres qu’à première règle applicable (et leurs sorties), et le chemin que prend une attente arrivée à expiration. Serverless Workflow est structuré en blocs, si bien que les branches parallèles qui se rejoignent avant leur jonction sont refusées.

## Arazzo 1.0

Arazzo, de l’OpenAPI Initiative, décrit des séquences d’appels à des API décrites par des documents OpenAPI : chaque étape nomme une opération, ses paramètres, ses critères de réussite, ses sorties, et ce qu’il faut faire en cas de réussite ou d’échec (aller à une étape, retenter, terminer).

**Recouvrement.** Un workflow Arazzo est proche d’une chaîne d’activités d’application AWA dont les outils sont liés à des opérations OpenAPI, avec des critères de réussite comparables aux postconditions d’AWA et un `onFailure: retry` comparable à une politique de nouvelles tentatives d’AWA. Les liaisons d’outils d’AWA nomment l’interface qu’elles appellent et peuvent pointer vers son document OpenAPI.

**Différences.** Arazzo ne traite que des API : il ne connaît ni personnes, ni agents, ni décisions fondées sur des règles métier, ni attente d’événements métier, ni compensation, ni parcours, et il ne spécifie aucun journal. AWA ne décrit pas les séquences d’appels d’API au niveau des paramètres de requête et des expressions d’exécution ; c’est un agent ou un acteur application qui fait ce travail. Les deux sont complémentaires : un document Arazzo peut décrire comment une activité d’application est réalisée. Aucune correspondance n’est fournie.

## Frameworks d’agents

LangGraph, CrewAI et les SDK d’agents que publient les fournisseurs de modèles (par exemple l’OpenAI Agents SDK et l’Agent Development Kit de Google) sont des bibliothèques permettant d’écrire des agents en code.

| | LangGraph | CrewAI | SDK d’agents des fournisseurs | AWA |
|---|---|---|---|---|
| Unité de travail | Un nœud : une fonction sur un état partagé | Une tâche confiée à un agent doté d’un rôle | L’exécution d’un agent, avec des transferts vers d’autres agents | Une activité réalisée par un humain, un agent IA, un robot ou une application |
| Flux de contrôle | Un graphe avec des arcs conditionnels, des cycles, des points de reprise, des interruptions pour une personne | Des processus séquentiels ou hiérarchiques ; des flux avec des routeurs | La boucle de l’agent ; des transferts ; des garde-fous | Un graphe spécifié : routage, décisions, jonctions parallèles, événements, minuteries, compensation |
| Personnes dans la boucle | Interruption et reprise | Une tâche marquée comme nécessitant une intervention humaine | Des approbations d’outils | Des activités humaines à part entière, des tâches qui attendent, l’escalade depuis un contrat |
| Garanties sur le résultat | Ce que le code vérifie | Une sortie attendue, des fonctions de garde-fou | Des types de sortie, des garde-fous | Des contrats de résultat et la vérification, qui échouent en position fermée |
| Journal | Des points de reprise de l’état ; des traces au travers d’un service distinct | Des journaux et des traces | Des traces | Un journal d’exécution spécifié, le rejeu et le rejeu contrefactuel |
| Portabilité | Du code dans un seul langage et une seule bibliothèque | Du code dans une seule bibliothèque | Du code écrit pour l’API d’un seul fournisseur | Un document JSON, deux SDK soumis à une même suite de conformité |

**Ce que les frameworks possèdent et qu’AWA n’a pas.** L’intérieur d’un agent : ses prompts, sa mémoire, sa boucle de planification, le streaming, le contrôle fin qu’a un programmeur sur chaque étape, et de vastes écosystèmes d’intégrations. AWA laisse délibérément la stratégie libre (« résultat fixé, stratégie libre ») et ne prescrit pas la manière dont un agent raisonne.

**Ce qu’AWA possède et que les frameworks n’ont pas.** Un document déclaratif que des personnes qui n’écrivent pas de code peuvent lire et modifier ; le même document exécuté par différents moteurs avec les mêmes résultats ; un travail partagé à égalité entre personnes, agents, robots et systèmes ; des contrats sur le résultat plutôt que sur les étapes ; et un journal qui fait partie de la norme. Un agent construit avec l’un quelconque de ces frameworks peut être l’acteur derrière une activité AWA `ai_agent`.

Aucune correspondance n’est fournie : ce sont des programmes, et non des documents, et une traduction serait un générateur de code propre à chaque framework plutôt qu’un format d’échange.

## Utiliser les commandes

```bash
awa export bpmn claims-settlement.awa.json          # claims-settlement.bpmn and claims-settlement.dmn
awa import bpmn claims-settlement.bpmn              # reads claims-settlement.dmn beside it
awa import bpmn process.bpmn --dmn rules.dmn -o process.awa.json
awa import dmn rules.dmn                            # rules.decisions.json: AWA decision nodes
awa export dmn order-processing.awa.json
awa export serverless-workflow policy-renewal.awa.json   # policy-renewal.sw.yaml, and what does not map
```

Le SDK TypeScript lit et écrit avec `bpmn-moddle`, `dmn-moddle` et `@serverlessworkflow/sdk`, qui sont optionnels : installez-les là où vous utilisez ces commandes. Le SDK Python n’utilise que la bibliothèque standard.
