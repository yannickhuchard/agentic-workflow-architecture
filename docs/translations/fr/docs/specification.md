---
translation_of: docs/specification.md
source_sha256: 9850698e9ae53ab0190b45a3ade58c35ac7ae0ad2eae04a7d8c3de9c9f69de97
---
# Spécification AWA

**Version 1.1 (projet)**

Agentic Workflow Architecture (AWA) est une spécification pour définir, exécuter, observer des workflows dans lesquels des personnes, des agents IA, des robots et des applications travaillent ensemble, et pour en tirer des enseignements.

Le texte anglais de ce document est normatif. Là où lui et un SDK divergent, il a raison et le SDK a un bogue.

## Table des matières

1. [Champ d’application](#1-scope)
2. [Conformité](#2-conformance)
3. [Terminologie](#3-terminology)
4. [Documents](#4-documents)
5. [Sémantique d’exécution](#5-execution-semantics)
6. [Expressions de condition](#6-condition-expressions)
7. [Vérification](#7-verification)
8. [Référence du modèle de données](#8-data-model-reference)
9. [Journal d’exécution](#9-execution-journal)
10. [Résilience](#10-resilience)
11. [Contrats de résultat](#11-outcome-contracts)
12. [Liaison des modèles](#12-model-binding)
13. [Contrôle du flux](#13-flow-control)
14. [Expliquer une exécution](#14-explaining-a-run)
15. [Connaissances](#15-knowledge)
16. [Décisions par un modèle](#16-model-decisions)
17. [Outils](#17-tools)
18. [Événements métier](#18-business-events)
19. [Parcours](#19-journeys)
20. [Rejeu contrefactuel](#20-counterfactual-replay)
21. [Mesures](#21-measures)
22. [Contextes](#22-contexts)
23. [Niveaux de service](#23-service-levels)
24. [Sous-workflows](#24-sub-workflows)
25. [Modifier un workflow pendant que des exécutions sont en cours](#25-changing-a-workflow-while-runs-are-in-flight)
26. [Télémétrie](#26-telemetry)
27. [Échange](#27-interchange)
28. [Agents via A2A](#28-agents-over-a2a)
29. [Hôtes qui partagent un stockage](#29-hosts-that-share-a-store)
30. [Identité et autorisation](#30-identity-and-authorization)
31. [Garde-fous](#31-guardrails)
32. [Preuves](#32-evidence)
33. [Évaluation](#33-evaluation)

## 1. Champ d’application

AWA normalise quatre choses :

- **Le document** : la manière dont un workflow est écrit (section 4).
- **Le comportement** : ce qu’un moteur fait de ce document (sections 5 à 7).
- **L’enregistrement** : ce qu’un moteur consigne pendant son fonctionnement, afin qu’une exécution puisse être expliquée, rejouée et reconstruite (sections 9 et 14).
- **Les connaissances** : la manière dont ce qui a été appris des exécutions est conservé et échangé (section 15).

Le principe directeur est **résultat fixé, stratégie libre**. Un agent IA peut parvenir à un résultat par des moyens différents d’une exécution à l’autre. AWA ne cherche pas à fixer les moyens. Elle fixe ce qui doit être vrai du résultat, enregistre la manière dont le résultat a été obtenu et refuse les résultats qu’elle ne peut pas vérifier.

## 2. Conformité

Les mots clés DOIT, NE DOIT PAS, DEVRAIT, NE DEVRAIT PAS et PEUT sont à interpréter au sens de la RFC 2119.

### 2.1 Niveaux de conformité

Une implémentation revendique un ou plusieurs niveaux. Chaque niveau a des cas dans `spec/conformance/`, étiquetés du nom du niveau.

| Niveau | Une implémentation de ce niveau | Sections |
|---|---|---|
| `document` | Lit les documents AWA et applique la validation de schéma et d’intégrité | 4 |
| `core` | Exécute les séquences et le routage conditionnel, et rapporte le résultat de l’exécution | 5.1 à 5.4, 5.7, 6 |
| `decision` | Évalue les tables de décision | 5.5 |
| `verified` | Applique les politiques de vérification, en échouant en mode fermé | 7 |
| `recorded` | Écrit le journal d’exécution | 9 |
| `resilient` | Réessaie, place en lettres mortes et reprend les exécutions | 10 |
| `contract` | Fait respecter les contrats de résultat, les budgets et l’escalade | 11 |
| `routing` | Résout les références de modèle et achemine les appels de modèle à travers des niveaux de capacité avec des replis ordonnés | 12 |
| `flow` | Division et jonction parallèles, événements, minuteries et compensation | 13 |
| `knowledge` | Distille les journaux en connaissances qui se capitalisent, et ne donne aux acteurs que ce qu’une personne a relu | 15.1 à 15.4 |
| `events` | Publie des événements métier et retient des jetons jusqu’à l’arrivée de l’un d’eux ou jusqu’à l’expiration d’une échéance | 18 |
| `model_decision` | Laisse un modèle décider à un nœud de décision, parmi des options énumérées | 16 |
| `tools` | Fait passer les appels d’outils par un seul exécuteur qui les refuse, les enregistre et les borne | 17 |
| `journeys` | Héberge des parcours : étapes, déclencheurs, sorties, points de contact, humeur, plusieurs parcours, et un hôte qui redémarre | 19 |
| `replay` | Rejoue une exécution enregistrée avec un workflow ou un modèle modifié et rapporte la différence | 20 |
| `measures` | Calcule les mesures des parcours et des workflows à partir de ce qui a été enregistré | 21 |
| `contexts` | Donne à une activité les contextes auxquels elle est liée et aucun autre, et refuse les écritures que ses liaisons n’autorisent pas | 22 |
| `service_levels` | Compare le temps que prend le travail avec ce qui a été promis, et enregistre les avertissements et les dépassements | 23 |
| `subworkflows` | Réalise une activité par une exécution enfant d’un autre workflow, sous le contrat, la vérification, les nouvelles tentatives, les attentes et l’annulation de l’activité, les deux exécutions étant liées dans leurs journaux | 24 |
| `versioning` | Maintient les exécutions sur la version de leur workflow sur laquelle elles ont démarré, et fait passer une exécution au repos à une autre version selon un plan explicite, vérifié intégralement au préalable, refusé avec des motifs nommés, et enregistré | 25 |
| `telemetry` | Dérive des traces OpenTelemetry du journal et de l’enregistrement du parcours, avec des identifiants que partagent toutes les implémentations, et les exporte sans jamais retarder une exécution | 26 |
| `interchange` | Importe et exporte BPMN 2.0 et DMN sans perte, refuse ce qu’AWA ne peut pas exprimer, et exporte CNCF Serverless Workflow 1.0 | 27 |
| `a2a` | Laisse un agent joint par le protocole Agent2Agent réaliser une activité, sous le même contrat, la même vérification, les mêmes permissions et le même enregistrement que tout acteur | 28 |
| `authorization` | Sait qui agit (personnes, agents, applications), décide avec la politique d’autorisation du déploiement s’ils en ont le droit, avec priorité au refus, refus par défaut, séparation des fonctions et quatre yeux, refuse avec `FORBIDDEN`, et enregistre qui a fait quoi et qui a été refusé | 30.1 à 30.6 |
| `shared_store` | Permet à plusieurs hôtes de conserver parcours et exécutions dans un même stockage et de prendre n’importe quel travail, avec le résultat d’un seul hôte : aucun événement pris deux fois ni perdu, aucun enregistrement lacunaire | 29 |
| `guardrails` | Contrôle ce qui entre dans les agents IA et les outils et ce qui en sort au moment de l’exécution, bloque, masque, réessaie, escalade ou avertit comme déclaré, et enregistre chaque constat sans ce qu’il a détecté | 31 |
| `evidence` | Calcule des rapports de preuves à partir des journaux et des enregistrements de parcours, chaque affirmation citant les enregistrements sur lesquels elle repose : ce qui s’est exécuté, exécutions enfants comprises, qui a agi et qui a été refusé, ce que les personnes ont décidé et approuvé, et ce que les garde-fous ont constaté | 32 |
| `evaluation` | Construit des jeux de données d’évaluation à partir des journaux et note un candidat par rapport à eux | 33.1 à 33.4 |

Une implémentation NE DOIT PAS revendiquer un niveau sans réussir tous les cas étiquetés de ce niveau. Elle DOIT signaler les cas qu’elle ignore ; elle NE DOIT PAS les omettre silencieusement.

### 2.2 Implémentations actuelles

| SDK | Niveaux revendiqués |
|---|---|
| TypeScript (référence) | `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` avec PostgreSQL, au moyen du paquet facultatif `pg`). Exécuteurs MCP et gRPC intégrés (17.7, 17.8) ; sert des workflows en tant qu’agents A2A (28.8) |
| Python | tous les niveaux : `document`, `core`, `decision`, `verified`, `recorded`, `resilient`, `contract`, `routing`, `flow`, `knowledge`, `events`, `model_decision`, `tools`, `journeys`, `replay`, `measures`, `contexts`, `service_levels`, `subworkflows`, `versioning`, `telemetry`, `interchange`, `shared_store`, `a2a`, `authorization`, `guardrails`, `evidence`, `evaluation` (`shared_store` avec PostgreSQL, au moyen de l’extra `postgres`). Exécuteurs MCP et gRPC intégrés (gRPC avec l’extra `grpc`) ; sert des workflows en tant qu’agents A2A. Sans la recette, ni l’échange au format Open Knowledge Format |
| Java | aucun : un modèle de données qui lit et écrit fidèlement les documents 1.1, sans les valider, et aucun moteur |

### 2.3 Versions

Deux choses portent une version, et elles sont indépendantes.

| Quoi | Version | Où elle apparaît | Change quand |
|---|---|---|---|
| La spécification | `major.minor`, p. ex. 1.1 | `awa_version` dans les documents, `spec_version` dans les événements du journal | Les règles de ce document changent |
| Un SDK | Version sémantique, p. ex. 2.0.0 | Le paquet | Son comportement change : majeure pour tout changement qui fait échouer ou se comporter différemment un workflow auparavant valide, mineure pour les ajouts, correctif pour les corrections |

| SDK | Implémente la spécification |
|---|---|
| TypeScript 1.x, Python 1.x | 1.0 |
| TypeScript 2.x, Python 2.x | 1.1 |

Un SDK est passé de 1.x à 2.0 pour la spécification 1.1 parce que la 1.1 est plus stricte : l’annexe B liste ce qui a changé.

### 2.4 Artefacts normatifs et informatifs

Les JSON Schemas de `spec/json-schema/` et ce document sont normatifs. Les fichiers Avro, OpenAPI, GraphQL et DDL PostgreSQL de `spec/` sont des projections informatives du même modèle, tenues à jour avec la version 1.1 ; là où ils diffèrent des JSON Schemas, les JSON Schemas s’appliquent. Le schéma XML `spec/xsd/awa-interchange.xsd` définit l’espace de noms `awa:` qu’utilisent les exports BPMN et DMN (27.7).

## 3. Terminologie

- **Workflow** : un graphe orienté de nœuds reliés par des arêtes.
- **Nœud** : une activité, un événement ou un nœud de décision.
- **Activité** : une unité de travail réalisée par un acteur.
- **Acteur** : qui réalise une activité : `human`, `ai_agent`, `robot` ou `application`.
- **Arête** : une connexion orientée d’un nœud source vers un nœud cible, éventuellement assortie d’une condition.
- **Exécution** : une exécution d’un workflow.
- **Jeton** : le marqueur de progression au sein d’une exécution. Un jeton se trouve sur exactement un nœud et porte des données.
- **Moteur** : logiciel qui réalise les exécutions.

## 4. Documents

### 4.1 Forme

Un document AWA est un objet JSON sous l’une de deux formes :

- **Forme workflow** : l’objet est un workflow et est valide selon `workflow.schema.json`. C’est la forme canonique.
- **Forme enveloppe** : l’objet a une propriété `workflow` contenant un workflow, et n’a pas de propriété `activities` propre.

Un processeur DOIT accepter les deux formes. Un document DEVRAIT indiquer dans `awa_version` la version de la spécification qu’il vise (pour cette version, `"1.1"`).

### 4.2 Identifiants

Chaque `id` et chaque référence à un identifiant DOIT être un UUID. Les identifiants des activités, des événements, des nœuds de décision et des arêtes DOIVENT être uniques au sein d’un workflow.

### 4.3 Validation

Un processeur DOIT valider un document en deux étapes et DOIT rejeter un document qui échoue à l’une ou l’autre. Il NE DOIT PAS exécuter un document invalide.

**Validation de schéma.** Le workflow est valide selon `workflow.schema.json`.

**Validation d’intégrité.** Toutes les règles suivantes sont respectées :

| Règle | Code d’erreur |
|---|---|
| Les `source_id` et `target_id` de chaque arête désignent un nœud du workflow | `invalid_reference` |
| Chaque liaison de contexte désigne un contexte du workflow | `invalid_reference` |
| Chaque `output_edge_id` d’une règle de décision, et chaque `default_output_edge_id`, désigne une arête dont la source est ce nœud de décision | `invalid_reference` |
| Les identifiants des nœuds et des arêtes sont uniques | `duplicate_id` |
| Chaque `condition` d’arête et chaque postcondition est une expression de condition valide (section 6) ; chaque entrée de table de décision est une entrée valide (5.5.1) | `invalid_expression` |
| Chaque règle de décision a une entrée d’entrée par colonne d’entrée et une entrée de sortie par colonne de sortie | `invalid_rule` |
| Chaque `compensation.activity_id` désigne une activité du workflow | `invalid_reference` |
| Aucun gestionnaire de compensation n’est la cible d’une arête | `invalid_compensation` |
| Chaque événement minuterie a une `event_definition.duration` valide | `invalid_timer` |
| Chaque événement message ou signal a un `event_definition.name` ; un `timeout` est une durée valide ; un `timeout_edge_id` désigne une arête qui quitte l’événement | `invalid_event` |
| Aucun nœud n’est la source de plus d’une arête avec `is_default: true` | `multiple_default_edges` |
| Chaque garde-fou est cohérent : son action est permise à chacun de ses points de contrôle, il ne masque qu’avec un contrôle qui fournit des positions, un garde-fou sur un outil n’a que des points de contrôle d’outil, ses motifs se compilent et ses marqueurs existent, un contrôle de taille a une limite, et deux garde-fous ne partagent jamais un `id` (31.11). Une expression d’un contrôle `topic` est une expression de condition valide (`invalid_expression`) | `invalid_guardrail` |

### 4.4 Extension

Les processeurs DOIVENT ignorer les propriétés qu’ils ne reconnaissent pas et DOIVENT les conserver lorsqu’ils réécrivent un document. Les propriétés d’extension DEVRAIENT être placées dans un espace de noms, au moyen d’un préfixe suivi de deux-points (par exemple `acme:cost_centre`), afin de ne pas pouvoir entrer en collision avec les versions futures de cette spécification.

## 5. Sémantique d’exécution

### 5.1 Exécutions et jetons

Une exécution commence avec un jeton. Les divisions parallèles (13.1) en créent d’autres. Un jeton a un statut :

| Statut | Signification |
|---|---|
| `active` | Le moteur traitera le nœud courant du jeton |
| `waiting` | Le jeton est suspendu jusqu’à ce qu’une partie externe le reprenne |
| `completed` | Le jeton a atteint un nœud sans arête sortante |
| `failed` | Le jeton n’a pas pu poursuivre |
| `cancelled` | Le jeton a été retiré parce que l’exécution a échoué (13.3) |
| `joining` | Le jeton est à une jonction, en attente des autres branches (13.2) |
| `joined` | Le jeton a été fusionné dans un autre à une jonction (13.2) |

### 5.2 Données

Un jeton porte un objet JSON, ses données.

- Les données sont initialement l’entrée fournie au démarrage de l’exécution.
- Lorsqu’une activité se termine, son objet résultat est fusionné dans les données du jeton, propriété par propriété. Les valeurs ultérieures remplacent les valeurs antérieures de la même propriété.
- Si le résultat a une propriété `output` qui est un objet JSON, les propriétés de cet objet sont fusionnées elles aussi. Les champs de résultat d’un agent IA sont donc directement adressables : après qu’un agent a renvoyé `{ "output": { "score": 9 } }`, la condition `score > 5` est vraie.
- Le moteur enregistre aussi le résultat de chaque activité sous `activities.<activity id>.output`, de sorte qu’un résultat n’est pas perdu lorsqu’une activité ultérieure réutilise un nom de propriété.
- Les propriétés dont le nom commence par `_` sont réservées au moteur. Un moteur DOIT les supprimer de l’entrée d’une exécution, afin qu’aucun appelant ne définisse un état du moteur tel qu’une attente ou une continuation.

Les conditions (section 6) sont évaluées sur les données du jeton.

### 5.3 Démarrage et séquence

Le nœud de départ est le premier existant parmi les suivants :

1. Le premier événement, dans l’ordre du document, avec `event_type: "start"`.
2. La première activité, dans l’ordre du document, qui n’est la cible d’aucune arête et n’est pas un gestionnaire de compensation (13.6).
3. La première activité du document.

Un moteur traite un jeton actif en exécutant l’activité de son nœud avec l’acteur de l’activité, puis en routant le jeton (5.4).

### 5.4 Routage

Lorsqu’un jeton quitte une activité ou un événement, le moteur sélectionne les arêtes sortantes comme suit, en s’arrêtant à la première étape qui s’applique :

1. Le nœud n’a pas d’arête sortante : le jeton est `completed`.
2. La première arête, dans l’ordre du document, dont la `condition` s’évalue à vrai. Elle est empruntée seule.
3. L’arête avec `is_default: true`. Elle est empruntée seule.
4. Toutes les arêtes qui n’ont pas de `condition`. Une seule telle arête est une séquence ; plusieurs forment une division parallèle (13.1).
5. Sinon, il n’y a pas de route : le jeton est `failed` avec le code d’erreur `NO_ROUTE`.

Un moteur NE DOIT PAS sélectionner une arête dont la condition s’est évaluée à faux. En particulier, il NE DOIT PAS se rabattre sur « la première arête » lorsque des conditions existent et qu’aucune n’est vraie.

### 5.5 Nœuds de décision

Un nœud de décision route un jeton. Il n’effectue aucun travail. Ce qui décide est l’un des éléments suivants :

| Décidé par | Champ | Nature |
|---|---|---|
| Une table de décision | `decision_table` | Propre à AWA, déterministe, spécifiée ici. Tous les moteurs l’évaluent de la même manière |
| Un moteur de décision externe | `decision_engine` | Un moteur de règles que le déploiement exploite déjà (5.5.4) |
| Un modèle de langage | `decision_model` | Pour un jugement qui ne peut pas s’écrire sous forme de règles (section 16) |

Un nœud a une table ou un moteur externe, pas les deux, et PEUT ajouter un modèle pour les cas que ceux-ci laissent indécis.

#### 5.5.1 Entrées

Chaque règle a exactement une entrée d’entrée par colonne d’entrée. Une entrée est un test appliqué à la propriété des données du jeton que nomme la colonne.

```
entry   := "-" | "*" | ""                          any value
         | "not(" tests ")"                        none of the tests holds
         | tests
tests   := test ( "," test )*                      at least one test holds
test    := "null" | "not null"
         | ( ">" | ">=" | "<" | "<=" | "=" | "==" | "!=" | "<>" ) literal
         | ( "[" | "(" ) literal ".." literal ( "]" | ")" )
         | "in" "(" literal ( "," literal )* ")"
         | "not in" "(" literal ( "," literal )* ")"
         | "contains(" string ")" | "starts with" string | "ends with" string | "matches(" string ")"
         | literal                                 equality
literal := number | "string" | 'string' | true | false | word
```

- Une valeur est **manquante** lorsque la propriété est absente ou nulle. Une valeur manquante ne satisfait que `-`, `null` et les tests qui sont des négations : `!=`, `not in`, `not(...)`.
- L’égalité avec un nombre compare numériquement ; avec un booléen, à ce booléen ; sinon, comme du texte. Un `word` nu est du texte.
- `>`, `>=`, `<`, `<=` et les intervalles comparent numériquement lorsque le littéral est un nombre, et sont faux si la valeur n’est pas un nombre. Lorsque le littéral est du texte, ils comparent comme du texte, ce qui ordonne correctement les dates et heures ISO 8601.
- Dans un intervalle, `[` et `]` incluent la borne ; `(` et `)` l’excluent.
- `matches` prend une expression régulière, recherchée n’importe où dans la valeur sauf si elle est ancrée.

Une entrée qui ne respecte pas la grammaire est une erreur. Un processeur DOIT la rejeter à la validation (`invalid_expression`), comme il DOIT rejeter une règle dont le nombre d’entrées d’entrée ou de sortie diffère du nombre de colonnes (`invalid_rule`). Le fichier `spec/conformance/unary-tests.json` contient des entrées, des valeurs et des résultats attendus que toute implémentation DOIT reproduire.

#### 5.5.2 Politiques de correspondance

Une règle correspond lorsque chacune de ses entrées est satisfaite. La politique de correspondance indique quelle règle correspondante décide.

| Politique de correspondance | Règle qui décide | Si les correspondances contredisent la politique |
|---|---|---|
| `first` | La première règle correspondante dans l’ordre du document | |
| `unique` | La seule règle correspondante | Plus d’une règle correspond : conflit |
| `any` | N’importe quelle règle correspondante, puisque toutes doivent donner les mêmes sorties et la même arête | Deux règles correspondantes diffèrent : conflit |
| `priority` | La règle correspondante de plus haute `priority` (0 par défaut) ; à égalité, la plus ancienne dans le document | |
| `collect`, `rule_order` | Toutes les règles correspondantes. Chaque sortie est la liste de leurs valeurs dans l’ordre du document. L’arête est celle de la première règle correspondante qui en désigne une | |

Un **conflit** est un défaut de la table, pas un résultat de routage. Le jeton DOIT échouer avec le code d’erreur `DECISION_CONFLICT`. Un moteur NE DOIT PAS emprunter l’arête par défaut en cas de conflit, car cela masquerait le défaut.

Pour `unique` et `any`, un moteur DOIT évaluer toutes les règles, faute de quoi il ne peut pas détecter un conflit.

#### 5.5.3 Sorties et routage

Les sorties de la règle qui décide, nommées par les colonnes de sortie, sont **fusionnées dans les données du jeton**. Une condition ultérieure, ou un autre nœud de décision, peut donc utiliser ce qu’une décision a dérivé. Des nœuds de décision PEUVENT être connectés directement les uns aux autres ; le second lit les sorties du premier. Le moteur conserve aussi chaque décision sous `decisions.<node id>`.

Le jeton suit l’`output_edge_id` de la règle qui décide. Si la règle n’en désigne aucune, ou si aucune règle ne correspond, le jeton suit le `default_output_edge_id` du nœud. S’il n’y en a pas, le jeton échoue avec `NO_ROUTE`.

#### 5.5.4 Moteurs de décision externes

Les tables de décision couvrent les décisions qui se prennent en un seul passage sur les faits. Certaines organisations détiennent déjà leurs règles dans un moteur de règles de production à chaînage avant, ou dans un service de décision. Un nœud de décision PEUT consulter un tel moteur au lieu d’une table :

| Champ | Signification |
|---|---|
| `name` | Le moteur, tel qu’enregistré par le déploiement |
| `ruleset` | Ce que le moteur doit évaluer. Sa signification relève du moteur |
| `options` | Les seules décisions possibles : chacune un `id` et l’`output_edge_id` qu’elle emprunte |
| `inputs` | Les propriétés des données du jeton fournies au moteur. Par défaut : toutes |
| `config` | Transmis au moteur tel quel |

Le moteur reçoit le nœud, le jeu de règles, les options et les faits, et renvoie l’`id` d’une option. Il PEUT aussi renvoyer des sorties, qui sont fusionnées dans les données du jeton, une explication, et les noms des règles qui se sont déclenchées.

Le moteur est borné comme l’est un modèle de décision. Une option qui n’a pas été proposée, l’absence d’option ou une défaillance du moteur constitue **une absence de décision** : le modèle du nœud décide s’il en a un, sinon l’arête par défaut est empruntée, sinon le jeton échoue. Si le moteur que désigne un nœud n’est pas enregistré, le jeton échoue avec `VALIDATION_ERROR` ; un moteur NE DOIT PAS y substituer une autre manière de décider.

Cette spécification ne définit pas la manière dont un moteur externe évalue ses règles. Un workflow qui en utilise un n’est portable que vers les déploiements qui enregistrent un moteur de ce nom. Les workflows destinés à être portables DEVRAIENT utiliser des tables de décision.

### 5.6 Attente

Une activité réalisée par un acteur `human` PEUT laisser son jeton `waiting`. Le moteur reprend le jeton lorsque la tâche est terminée, fusionne la sortie de la personne dans les données du jeton, et le route (5.4).

### 5.7 Résultat de l’exécution

Une exécution a un statut dérivé de ses jetons :

| Statut de l’exécution | Condition |
|---|---|
| `running` | Au moins un jeton est `active` |
| `waiting_human` | Aucun jeton n’est `active` et au moins un est `waiting` dans l’attente d’une personne |
| `waiting_event` | Aucun jeton n’est `active`, aucun n’attend une personne, et au moins un est `waiting` dans l’attente d’un événement métier (18.3) |
| `failed` | Au moins un jeton est `failed` (les autres sont alors annulés, 13.3) |
| `completed` | Chaque jeton est `completed` ou `joined` |
| `cancelled` | L’hôte a retiré l’exécution (5.8) |

Un moteur NE DOIT PAS rapporter `completed` pour une exécution dans laquelle un jeton a échoué.

Lorsqu’une activité lève une erreur, son jeton est `failed` et le message d’erreur est enregistré dans les données du jeton sous `_error`.

### 5.8 Annulation

Un hôte PEUT retirer une exécution qui n’a pas atteint de résultat, parce que le travail n’est plus voulu : le client s’est rétracté, la commande a été remplacée. Le moteur annule chaque jeton `active`, `waiting` ou `joining` (`token.cancelled` avec le motif `run_cancelled`), compense comme pour un échec (13.6), et enregistre `run.cancelled` avec le motif donné par l’hôte. L’exécution est `cancelled` ; elle n’est ni `completed` ni `failed`, et n’accepte plus aucun événement. Annuler une exécution qui a déjà atteint un résultat ne change rien.

## 6. Expressions de condition

Un seul langage d’expression sert aux conditions des arêtes et aux critères de vérification.

### 6.1 Grammaire

```
expr     := and ( "||" and )*
and      := unary ( "&&" unary )*
unary    := "!" unary | "(" expr ")" | test
test     := "typeof" path "==" word
          | path "exists"
          | path operator literal
          | path
operator := "==" | "!=" | ">=" | "<=" | ">" | "<"
path     := name ( "." name )*
literal  := number | "string" | 'string' | true | false | null | word
```

### 6.2 Évaluation

- Un `path` est résolu dans les données, une propriété par segment. Si un segment est absent, le chemin est **manquant**.
- `path` seul est vrai lorsque la valeur est présente et évaluée comme vraie (ni `false`, ni `0`, ni `""`, ni `null`).
- `path exists` est vrai lorsque la propriété est présente, même si sa valeur est `null`.
- `typeof path == word` compare à l’un des types `string`, `number`, `boolean`, `object`, `array`, `null`, `undefined`.
- Un `word` nu à droite d’un opérateur est un littéral chaîne : `status == approved` et `status == "approved"` sont le même test.
- `==` avec un nombre compare numériquement ; avec un booléen, compare à ce booléen ; avec `null`, est vrai lorsque la valeur est manquante ou nulle ; sinon, compare comme des chaînes.
- `>`, `>=`, `<`, `<=` avec un nombre comparent numériquement. Ils sont faux lorsque la valeur est manquante ou n’est pas un nombre.
- `!=` est la négation de `==`. Une valeur manquante n’est donc égale à aucun littéral non nul.

### 6.3 Erreurs

L’évaluation n’a pas d’effet de bord. Une expression qui ne respecte pas la grammaire est une erreur. Un processeur DOIT la rejeter à la validation (4.3) et NE DOIT PAS la traiter comme vraie ou fausse.

## 7. Vérification

Une activité PEUT porter une politique de `verification` : des critères d’acceptation auxquels sa sortie doit satisfaire avant que le jeton puisse poursuivre.

### 7.1 Modes

| Mode | Manière dont les critères sont évalués |
|---|---|
| `schema_only` | L’`expression` de chaque critère est évaluée sur la sortie. Déterministe. |
| `ai_judge` | Un modèle évalue chaque critère et renvoie, pour chaque critère, réussite ou échec avec des éléments de preuve. |
| `custom` | Un vérificateur enregistré auprès du moteur. |

### 7.2 Verdict

Chaque critère réussit ou échoue. Le score est la somme des poids des critères réussis divisée par la somme de tous les poids. Le verdict est `pass` lorsque chaque critère avec `required: true` réussit **et** que le score est au moins égal à `pass_threshold`. Sinon, il est `fail`. Si la vérification elle-même n’a pas pu être menée, le verdict est `error`.

### 7.3 Échec sûr

La vérification DOIT échouer en mode fermé (fail closed) :

- Le jeton ne poursuit que sur un verdict `pass`. Sur `fail` ou `error`, l’activité échoue.
- Un critère qui ne peut pas être évalué (par exemple, pas d’`expression` en mode `schema_only`) n’est pas satisfait.
- Un moteur NE DOIT PAS substituer un mode plus faible à celui que nomme la politique. Une politique `custom` sans vérificateur enregistré donne `error`.
- Une réponse du juge qui ne peut pas être analysée donne un échec pour chaque critère.

### 7.4 Nouvelle tentative

Lorsque le verdict est `fail`, que l’acteur est `ai_agent` et que `retry_with_feedback` est vrai, le moteur exécute de nouveau l’activité, en donnant à l’agent les critères non satisfaits et les éléments de preuve, jusqu’à `max_retries` tentatives supplémentaires. Le premier `pass` est accepté. Les activités réalisées par d’autres types d’acteurs ne font pas l’objet de nouvelles tentatives au titre de la vérification.

### 7.5 Enregistrement

Chaque tentative de vérification produit un enregistrement contenant le numéro de la tentative, le verdict, le résultat et les éléments de preuve par critère, le score, et une empreinte SHA-256 de la sortie qui a été jugée.

## 8. Référence du modèle de données

Les JSON Schemas font foi pour les noms et les types des champs. Cette section les résume.

### 8.1 Workflow

| Champ | Type | Description |
|---|---|---|
| `id` | UUID | Identifiant unique |
| `name` | chaîne | Nom du workflow |
| `version` | chaîne | Version sémantique de ce workflow, p. ex. `1.0.0` |
| `awa_version` | chaîne | Version de la spécification visée, p. ex. `1.1` |
| `description` | chaîne | Description facultative |
| `roles` | Role[] | Rôles auxquels se réfèrent les activités, avec leurs références de modèle |
| `activities` | Activity[] | Unités de travail |
| `edges` | Edge[] | Connexions entre les nœuds |
| `events` | Event[] | Événements |
| `decision_nodes` | DecisionNode[] | Tables de décision |
| `contexts` | Context[] | Contextes partagés |
| `sla` | SLA | Niveau de service de l’exécution dans son ensemble (section 23) |
| `analytics` | Analytics | Métriques de la chaîne de valeur |
| `guardrails` | Guardrail[] | Garde-fous sur chaque activité et ses appels d’outils (section 31). Un rôle peut aussi porter les siens |

### 8.2 Activité

| Champ | Type | Description |
|---|---|---|
| `id` | UUID | Identifiant unique |
| `name` | chaîne | Nom de l’activité |
| `description` | chaîne | Ce que fait l’activité et pourquoi |
| `procedure` | chaîne | Comment la réaliser, pas à pas |
| `role_id` | UUID | Rôle qui la réalise |
| `actor_type` | enum | `human`, `ai_agent`, `robot`, `application` |
| `inputs`, `outputs` | DataObject[] | Données déclarées, chacune avec un JSON Schema facultatif |
| `context_bindings` | ContextBinding[] | Contextes que l’activité lit ou écrit (section 22) |
| `access_rights` | AccessRight[] | Permissions requises ou fournies |
| `programs` | Program[] | Code exécutable ou outils |
| `controls` | Control[] | Politiques de gouvernance |
| `skills` | SkillBinding[] | Connaissances ou compétences requises |
| `tool_requirements` | ToolRequirement[] | Outils ou interfaces requis |
| `join` | enum | `any` (par défaut) ou `all` (13.2) |
| `compensation` | objet | L’activité qui annule celle-ci (13.6) |
| `knowledge` | objet | Quelles connaissances issues d’exécutions antérieures sont données à l’acteur (15.4) |
| `tools` | Tool[] | Fonctions que l’acteur peut appeler, chacune liée à ce qu’elle exécute (section 17) |
| `verification` | VerificationPolicy | Critères d’acceptation (section 7) |
| `retry` | RetryPolicy | Ce qu’il faut faire lorsque l’acteur lève une erreur (section 10) |
| `outcome_contract` | OutcomeContract | Ce qui doit être vrai du résultat (section 11) |
| `sla` | SLA | Niveau de service au niveau de l’activité (section 23) |
| `analytics` | Analytics | Métriques au niveau de l’activité |
| `guardrails` | Guardrail[] | Contrôles sur l’entrée, la sortie et les appels d’outils de l’activité (section 31) |

### 8.3 Arête

| Champ | Type | Description |
|---|---|---|
| `id` | UUID | Identifiant unique |
| `source_id`, `target_id` | UUID | Les nœuds reliés |
| `condition` | chaîne | Expression de condition (section 6) |
| `is_default` | booléen | Empruntée lorsqu’aucune condition n’est vraie |
| `label` | chaîne | Libellé d’affichage |

### 8.4 Contextes

Les contextes sont des données partagées servant à la collaboration entre acteurs.

| Type de contexte | Description |
|---|---|
| `document` | Documents partagés |
| `data` | Données structurées |
| `config` | Configuration |
| `state` | État du workflow |
| `memory` | Mémoire de l’agent |
| `artifact` | Artefacts générés |

| Modèle de synchronisation | Description |
|---|---|
| `shared_state` | Lecture et écriture directes d’un état partagé |
| `message_passing` | Communication par messages |
| `blackboard` | Modèle du tableau noir |
| `event_sourcing` | Journal d’événements immuable |

| Mode d’accès | Description |
|---|---|
| `read`, `write`, `read_write` | Accès direct |
| `subscribe`, `publish` | Recevoir ou envoyer des mises à jour |

### 8.5 Droits d’accès

Un droit d’accès a une `direction` (`requires` ou `provisions`), un `resource_type` (`system`, `api`, `database`, `file`, `service`, `secret`) et une `permission` (`read`, `write`, `execute`, `admin`, `delete`, `create`).

### 8.6 Analyse de la chaîne de valeur

| Métrique | Description |
|---|---|
| `process_time` | Temps passé à travailler |
| `cycle_time` | Temps du début à la fin d’une étape |
| `lead_time` | Temps de la demande à la livraison |
| `wait_time` | Temps passé à attendre |
| `value_added` | Si l’activité apporte de la valeur |
| `process_cycle_efficiency` | Part du temps qui apporte de la valeur |

Catégories de gaspillage (DOWNTIME) : `defects`, `overproduction`, `waiting`, `non_utilized_talent`, `transport`, `inventory`, `motion`, `extra_processing`.

## 9. Journal d’exécution

Le journal est l’enregistrement en ajout seul d’une exécution. Il est la source unique de tout ce qui explique une exécution : visualisation en direct et rejouée, reprise, document de recette et connaissances distillées. Un moteur de niveau `recorded` DOIT l’écrire.

### 9.1 Événements

Un journal est une suite ordonnée d’événements. Chaque événement est valide selon `journal-event.schema.json` :

| Champ | Description |
|---|---|
| `spec_version` | Version de cette spécification, `"1.1"` |
| `id` | Identifiant unique de l’événement |
| `run_id` | L’exécution |
| `seq` | Position dans l’exécution. Le premier événement porte le numéro 1 et il n’y a pas de lacune |
| `time` | Moment où l’événement a été enregistré (RFC 3339) |
| `type` | Le type d’événement (9.3) |
| `level` | Le niveau de trace (9.2) |
| `workflow_id` | Le workflow |
| `token_id`, `node_id`, `node_name`, `attempt` | Ce que concerne l’événement, le cas échéant |
| `data` | Charge utile propre au type d’événement |

Un moteur NE DOIT PAS modifier ni supprimer un événement une fois écrit.

### 9.2 Niveaux de trace

| Niveau | Répond à | Écrit par |
|---|---|---|
| `execution` | Que s’est-il passé ? | Le moteur |
| `reasoning` | Comment l’acteur est-il parvenu à son résultat ? | L’acteur, par l’intermédiaire du moteur |
| `meta` | Pourquoi le moteur a-t-il traité le travail de cette manière ? | Le moteur |

Les événements `reasoning` portent le compte rendu propre d’un acteur : son `plan`, sa `rationale`, les `alternatives_considered` et sa `confidence`. Pour un agent IA, il s’agit d’une auto-déclaration produite en même temps que la sortie. C’est un élément de preuve sur l’exécution, non une trace garantie fidèle du calcul interne du modèle, et les consommateurs NE DOIVENT PAS la traiter comme telle.

Les événements `meta` enregistrent les décisions du moteur qu’un lecteur ne pourrait pas reconstituer autrement. Chacun a un `subject`, une `decision` et une `rationale` :

| Sujet | Enregistré lorsque |
|---|---|
| `model_selection` | Un modèle est choisi pour une tentative ou une décision |
| `model_route` | La route a été autre chose que « premier candidat utilisé » : un candidat a été ignoré ou a échoué, même s’il était le seul (12.5) |
| `retry` | Une tentative a levé une erreur et sera réessayée |
| `verification_retry` | Une sortie a été rejetée par la vérification et l’activité sera exécutée de nouveau avec un retour |
| `contract_retry` | Un résultat a enfreint son contrat et l’activité sera exécutée de nouveau avec un retour |
| `guardrail_retry` | Une sortie a été rejetée par un garde-fou et l’activité sera exécutée de nouveau avec un retour (31.5) |
| `escalation` | Un résultat rejeté, ou ce qu’un garde-fou a escaladé, est remis à une personne |

### 9.3 Types d’événements

| Type | Niveau | Enregistré lorsque | `data` principales |
|---|---|---|---|
| `run.started` | execution | Une exécution commence | `workflow_name`, `workflow_version`, `input` |
| `run.completed`, `run.failed` | execution | L’exécution atteint son résultat (5.7) | `duration_ms`, `steps`, totaux de jetons de modèle et de coût ; `errors` en cas d’échec |
| `run.cancelled` | execution | L’hôte a retiré l’exécution (5.8) | `reason`, `compensation` |
| `run.waiting` | execution | Aucun jeton n’est actif et au moins un attend | `waiting_tokens` |
| `run.resumed` | execution | Une exécution reprend à partir d’un point de reprise (10.3) | `from_seq`, `from_checkpoint_at` |
| `run.migrated` | execution | Une exécution au repos a été déplacée vers une autre version de son workflow (25.3) | `from_version`, `to_version`, `nodes`, `restart`, `tokens`, `data_changes` |
| `token.created` | execution | Un jeton est créé | `parent_token_id` et `reason: parallel_split` pour une division |
| `token.joined` | execution | Des jetons sont fusionnés à une jonction | `merged_token_ids`, `incoming_edge_ids` |
| `token.cancelled` | execution | Un jeton est retiré parce que l’exécution a échoué | `reason` |
| `timer.started`, `timer.fired` | execution | Un jeton atteint un événement minuterie ; la minuterie expire | `duration`, `due_at` |
| `event.published` | execution | Un jeton passe un événement de publication (18.2) | `event_id`, `name`, `source`, `data`, `delivered` |
| `context.read` | execution | Une activité reçoit les contextes qu’elle est liée à lire (22.2) | `contexts` : pour chacun, `context_id`, `context_name`, `access_mode`, `present`, `value_hash` |
| `context.written`, `context.denied` | execution | Une écriture dans un contexte est appliquée, ou refusée (22.3) | `context_name`, `sync_pattern`, `access_mode`, `value_hash`, `written` ; ou `reason` |
| `sla.warning`, `sla.breached` | execution | Le travail a dépassé le seuil d’avertissement, ou sa durée maximale (23.2) | `scope`, `elapsed_ms`, `threshold` ou `max_time`, `action`, `name`, `notify_roles` |
| `event.waiting` | execution | Un jeton est retenu à un événement d’attente (18.3) | `name`, `correlation_key`, `correlation_value`, `due_at` |
| `event.received` | execution | Un événement métier a libéré un jeton retenu | `event_id`, `name`, `source`, `data` |
| `event.timed_out` | execution | L’échéance d’un événement d’attente est passée | `name`, `due_at` |
| `activity.compensated`, `activity.compensation_failed` | execution | Un gestionnaire de compensation s’est exécuté, ou a levé une erreur | `compensates_activity_id`, `output` ou `error` |
| `token.moved` | execution | Un jeton suit une arête | `from_node_id`, `to_node_id`, `edge_id`, `reason` (`condition`, `default`, `unconditional`, `parallel_split`, `decision`), `condition` |
| `token.completed`, `token.failed` | execution | Un jeton se termine | `error` en cas d’échec |
| `token.waiting`, `token.resumed` | execution | Un jeton se met en pause pour une partie externe, ou en revient | `reason`, `waited_ms` |
| `activity.started` | execution | Une tentative commence | `actor_type`, `input`, `feedback` |
| `activity.completed` | execution | La sortie d’une tentative est acceptée | `output`, `duration_ms`, `attempts`, `usage` |
| `activity.failed` | execution | Une tentative a levé une erreur, ou sa sortie a été rejetée | `error.message`, `error.code`, `error.cause` lorsqu’une exécution enfant a échoué (24.3), `retryable` |
| `activity.retry_scheduled` | execution | Une nouvelle tentative suivra une erreur | `delay_ms`, `next_attempt` |
| `activity.dead_lettered` | execution | Les nouvelles tentatives sont épuisées | `error`, `attempts` |
| `decision.evaluated` | execution | Un nœud de décision est évalué | `method` (`table`, `engine`, `model`, `default`, `none`), `inputs`, `matched_rules`, `outputs`, `edge_id`, `used_default`, `conflict` ; pour un moteur externe, `engine` (nom, jeu de règles, option, règles déclenchées, explication) ; pour une décision par un modèle, `model` (16.4) |
| `tool.invoked` | execution | Un appel d’outil est sur le point de s’exécuter | `call_id`, `tool`, `link`, `binding`, `arguments`, `documentation` |
| `tool.completed` | execution | Un appel d’outil a renvoyé un résultat | `call_id`, `tool`, `link`, `status`, `duration_ms`, `result` |
| `tool.failed` | execution | Un appel d’outil a échoué, ou a été refusé avant de s’exécuter | `call_id`, `tool`, `link`, `invoked`, `error`, `status`, `duration_ms` |
| `agent.message_sent` | execution | Un message est envoyé à un agent via A2A (28.7) | `agent`, `link`, `message_id`, `context_id`, `task_id`, `parts`, `simulated` |
| `agent.task_updated` | execution | Un agent a répondu, ou sa tâche a changé d’état (28.7) | `agent`, `task_id`, `context_id`, `state`, `duration_ms`, `reply` |
| `authorization.decided` | execution | La politique d’autorisation a refusé une action dans l’exécution, autorisé une approbation, ou autorisé une action lorsque les autorisations sont enregistrées (30.6) | `action`, `decision`, `principal`, `resource`, `rule`, `reason`, `approval` |
| `verification.completed` | execution | Une sortie a été vérifiée | `mode`, `verdict`, `score`, `criteria`, `feedback`, `output_hash` |
| `contract.checked` | execution | Un résultat a été contrôlé au regard de son contrat | `passed`, `violations`, `tokens_used`, `output_hash`, `decided_by` |
| `contract.escalated` | execution | Un résultat rejeté est remis à une personne | `code`, `message`, `rejected_output` |
| `guardrail.triggered` | execution | Un garde-fou a constaté quelque chose, ou n’a pas pu contrôler (31.7) | `guardrail_id`, `name`, `source`, `stage`, `check`, `action`, `categories`, `findings`, `tool`, `call_id`, `error` ; jamais le texte trouvé |
| `knowledge.retrieved` | execution | Un acteur reçoit des entrées de connaissance | `entries` (id, type, titre, statut, observations) |
| `reasoning.recorded` | reasoning | Un acteur rapporte son raisonnement | `plan`, `rationale`, `alternatives_considered`, `confidence` |
| `meta.recorded` | meta | Le moteur prend une décision listée en 9.2 | `subject`, `decision`, `rationale` |

Chaque tentative d’une activité est encadrée : un `activity.started`, puis exactement un `activity.completed` ou un `activity.failed`, avec le même numéro `attempt`.

### 9.4 Charges utiles

Les entrées et sorties des activités peuvent être sensibles. Un moteur DOIT prendre en charge trois modes de charge utile et DOIT appliquer celui qui a été choisi à chaque `input`, `output`, `arguments` d’outil, `result` d’outil et écriture de contexte (`written`, 22.3) qu’il journalise :

| Mode | Le journal contient |
|---|---|
| `full` | La valeur |
| `hash` | `{ "sha256": "<hex>" }`, le SHA-256 du JSON canonique de la valeur |
| `none` | Rien |

Le JSON canonique a les clés d’objet triées à toutes les profondeurs et aucun espace non significatif, de sorte que des valeurs égales ont la même empreinte. Les propriétés réservées au moteur (5.2) ne sont pas journalisées comme charge utile.

### 9.5 Échange et diffusion en continu

Le format d’échange d’un journal est JSON Lines : un événement par ligne, dans l’ordre de `seq`, dans un fichier nommé `<run_id>.journal.jsonl`.

Un moteur qui sert des journaux sur HTTP DEVRAIT les proposer sous forme de Server-Sent Events, avec l’`id` SSE égal à `seq` et l’`event` SSE égal à `type`, et DEVRAIT reprendre à partir d’un en-tête `Last-Event-ID` afin qu’un client qui se reconnecte ne manque rien.

## 10. Résilience

### 10.1 Nouvelle tentative

Une activité PEUT déclarer une politique de `retry`. Un moteur PEUT aussi être configuré avec une politique par défaut pour les activités qui n’en déclarent aucune. Sans l’une ni l’autre, une activité est exécutée une seule fois.

| Champ | Par défaut | Signification |
|---|---|---|
| `max_attempts` | 1 | Exécutions autorisées lorsque l’acteur lève une erreur, la première comprise |
| `initial_delay` | `PT1S` | Délai avant la deuxième tentative |
| `backoff_multiplier` | 2 | Facteur appliqué au délai après chaque tentative échouée |
| `max_delay` | `PT30S` | Borne supérieure du délai |
| `jitter` | true | Faire varier chaque délai aléatoirement d’au plus 25 % |
| `non_retryable_errors` | voir ci-dessous | Codes d’erreur qui mettent fin immédiatement à l’activité |

Lorsqu’une tentative lève une erreur, le moteur réessaie s’il reste des tentatives et si l’erreur peut être réessayée. Le délai avant la tentative *n* + 1 est `min(initial_delay × backoff_multiplier^(n−1), max_delay)`.

Une erreur PEUT porter un `code`. Une erreur ne peut pas être réessayée si son code figure dans `non_retryable_errors`, qui vaut par défaut `VALIDATION_ERROR`, `AUTHENTICATION_ERROR`, `PERMISSION_DENIED` et `NOT_FOUND`. Un moteur NE DOIT PAS décider qu’une erreur peut être réessayée en recherchant un texte dans le message d’erreur.

Certaines défaillances se répètent à l’identique à chaque tentative, quoi qu’en dise la politique de nouvelle tentative. Un moteur NE DOIT PAS réessayer une erreur dont le code est l’un de ces **codes permanents** :

| Code | Pourquoi la même défaillance suit à chaque tentative | Section |
|---|---|---|
| `VERIFICATION_FAILED`, `CONTRACT_VIOLATION` | Le résultat a été jugé ; une nouvelle tentative relève de la vérification et du contrat, non de `retry` | 7.4, 11.5 |
| `NO_ROUTE` | Aucune arête ne quitte le nœud pour ces données | 5.4 |
| `SLA_BREACH` | Le délai promis est dépassé | 23.3 |
| `CONTEXT_MISSING`, `CONTEXT_ACCESS_DENIED`, `CONTEXT_INVALID`, `CONTEXT_NOT_FOUND` | Les liaisons de l’activité ou la valeur du contexte sont erronées | 22.2, 22.3 |
| `PERMISSION_DENIED` | Le déploiement ne laisse rien atteindre cet hôte ni exécuter ce programme | 17.4, 28.2 |
| `AGENT_UNSUPPORTED` | L’agent n’offre aucune interface que parle ce moteur | 28.2 |
| `FORBIDDEN` | La politique d’autorisation refuse cette action à ce principal | 30.5 |
| `GUARDRAIL_BLOCKED`, `GUARDRAIL_ERROR` | Un garde-fou a arrêté la valeur, ou n’a pas pu la contrôler et a échoué en mode fermé | 31.5 |
| `SUBWORKFLOW_NOT_FOUND`, `SUBWORKFLOW_DEPTH_EXCEEDED` | Le workflow appelé n’est pas enregistré, ou l’appel est trop profond | 24.1 |
| `TOKEN_LIMIT_EXCEEDED` | L’exécution aurait plus de jetons en cours que le moteur n’en autorise | 13.1 |

Une exécution enfant qui a échoué pour un code permanent, ou pour un code que liste le `non_retryable_errors` de l’activité d’appel, met fin immédiatement à son activité d’appel (24.3).

Les nouvelles tentatives s’appliquent aux erreurs. Une sortie rejetée relève de la politique de vérification (7.4), non de `retry`.

### 10.2 Lettres mortes

Lorsqu’une activité dotée d’une politique de nouvelle tentative épuise ses tentatives, le moteur DOIT enregistrer `activity.dead_lettered` et garder le jeton, ses données et la dernière erreur disponibles pour inspection et résolution manuelle. Le jeton est `failed`.

### 10.3 Points de reprise et reprise

Un moteur de niveau `resilient` DOIT pouvoir persister l’état d’une exécution après chaque étape et poursuivre l’exécution à partir de cet état dans un autre processus. L’exécution poursuivie conserve son `run_id`, et son journal se poursuit au `seq` suivant avec un événement `run.resumed`.

Un jeton qui était `active` au moment où le point de reprise a été pris exécute de nouveau son activité courante. Les activités sont donc exécutées **au moins une fois**.

### 10.4 Idempotence

Pour rendre sûre l’exécution au moins une fois, le moteur DOIT transmettre à chaque exécution une clé d’idempotence identique pour toutes les tentatives d’un même passage d’un jeton sur une activité, y compris les tentatives faites après une reprise, et différente pour tout autre passage. Les acteurs qui ont des effets de bord DEVRAIENT l’utiliser pour dédupliquer. Le moteur de référence la transmet sous `_idempotency_key`, avec le numéro de tentative sous `_attempt`.

## 11. Contrats de résultat

Un agent IA peut emprunter une route différente vers son résultat à chaque exécution. Un contrat de résultat énonce ce qui doit être vrai du résultat quelle que soit la route. C’est ainsi qu’AWA rend les résultats prévisibles sans contraindre la stratégie.

### 11.1 Le résultat

Le **résultat** d’une activité est la valeur de la propriété `output` de son objet résultat lorsque celle-ci est un objet JSON ; sinon, c’est l’objet résultat lui-même, sans les propriétés réservées au moteur. Les contrats et la vérification s’appliquent tous deux au résultat.

### 11.2 Clauses

Une activité PEUT porter un `outcome_contract` :

| Clause | Signification |
|---|---|
| `output_schema` | Un JSON Schema (2020-12) selon lequel le résultat doit être valide |
| `postconditions` | Des expressions de condition nommées (section 6), dont chacune doit être vraie du résultat |
| `budgets` | Des limites à ce que l’activité peut consommer (11.4) |
| `on_violation` | `fail` (par défaut) ou `escalate_human` (11.5) |

Le contrôle de `output_schema` et de `postconditions` DOIT être déterministe : le même résultat donne toujours le même verdict. Une postcondition qui n’est pas une expression valide est rejetée à la validation (4.3).

### 11.3 Ordre des contrôles

Pour chaque tentative qui renvoie un résultat, un moteur DOIT contrôler dans cet ordre et s’arrêter au premier rejet :

1. **Contrat** : `output_schema`, puis `postconditions`, puis `budgets.max_tokens`. Déterministe et gratuit.
2. **Vérification** (section 7), si l’activité a une politique. Peut appeler un modèle.

Les garde-fous au point de contrôle `output` (31.3) s’exécutent avant l’étape 1, à chaque tentative qui renvoie un résultat ; le contrat et la vérification voient la sortie telle que les garde-fous l’ont laissée, et ne voient jamais une sortie qu’ils ont bloquée.

Un résultat n’est accepté que si chaque contrôle applicable réussit. Lorsque le contrat rejette un résultat, que l’acteur est `ai_agent` et qu’il reste des tentatives dans la limite de `budgets.max_attempts` (3 par défaut), le moteur exécute de nouveau l’activité avec les clauses enfreintes comme retour. Les autres types d’acteurs ne sont pas exécutés de nouveau.

### 11.4 Budgets

| Budget | Signification | En cas de dépassement |
|---|---|---|
| `max_attempts` | Nombre maximal d’exécutions de l’acteur lors d’un passage, **quelle qu’en soit la cause** : erreurs, violations de contrat et échecs de vérification confondus | Aucune autre tentative n’est faite |
| `max_duration` | Durée maximale d’une tentative | La tentative échoue avec le code d’erreur `TIMEOUT`, qui peut être réessayé selon la politique de nouvelle tentative |
| `max_tokens` | Nombre maximal de jetons de modèle, entrée et sortie, que le passage peut consommer, jetons du juge compris | Le résultat est rejeté et n’est pas réessayé |
| `max_tool_calls` | Nombre maximal d’appels d’outils lors d’une tentative (16 par défaut) | Les appels supplémentaires sont refusés ; un agent qui ne peut pas terminer sans eux fait échouer la tentative avec `TOOL_BUDGET_EXCEEDED` |

`max_attempts` prévaut sur toute limite plus élevée dans `retry` ou `verification`. Un moteur ne peut pas toujours annuler un travail qui a dépassé son délai ; il DOIT ignorer un résultat qui arrive après l’expiration du délai.

### 11.5 Escalade

Lorsqu’un résultat est rejeté, par le contrat ou par la vérification, et qu’il ne reste aucune tentative automatique :

- Avec `on_violation: "fail"`, l’activité échoue avec le code d’erreur `CONTRACT_VIOLATION` ou `VERIFICATION_FAILED`.
- Avec `on_violation: "escalate_human"`, le moteur remet l’activité à une personne, avec le résultat rejeté et les motifs, et enregistre `contract.escalated`. Le jeton attend (5.6) jusqu’à ce que la personne décide.

Une décision humaine n’est pas revérifiée par un modèle, mais `output_schema` et `postconditions` la lient toujours : un résultat humain qui les enfreint fait échouer l’activité. Il en va de même pour toute activité réalisée par un acteur `human` qui porte un contrat.

Un moteur qui ne peut pas attendre une personne DOIT faire échouer l’activité. Une tâche en suspens n’est pas une réponse.

## 12. Liaison des modèles

Un document de workflow désigne les modèles par **référence** et ne dépend jamais de l’API d’un fournisseur. Le moteur résout chaque référence vers un fournisseur au moment où l’exécution a lieu.

### 12.1 Références de modèle

Une référence de modèle apparaît partout où un document désigne un modèle (`role.ai_model_config.model_id`, `verification.judge_model_id`). Elle prend l’une de trois formes, essayées dans cet ordre :

| Forme | Signification |
|---|---|
| `tier:<name>` | Un niveau de capacité que le déploiement associe à un modèle |
| `<provider>:<model>` | Un modèle précis d’un fournisseur enregistré auprès du moteur |
| `<model>` | Un modèle du fournisseur par défaut du moteur |

La partie précédant le premier deux-points n’est traitée comme un fournisseur que si un fournisseur est enregistré sous ce nom ; sinon, la chaîne entière est un nom de modèle.

### 12.2 Niveaux de capacité

Les documents portables DEVRAIENT utiliser des niveaux de capacité plutôt que des noms de modèles de fournisseurs. Chaque déploiement DEVRAIT associer ces trois-ci :

| Niveau de capacité | Destiné à |
|---|---|
| `tier:reasoning` | La planification et le travail en plusieurs étapes, où la qualité compte le plus |
| `tier:balanced` | Le travail général |
| `tier:fast` | Le travail simple et en grand volume, comme la classification et le jugement |

Un déploiement PEUT définir d’autres niveaux de capacité. Un niveau de capacité DOIT être associé à un modèle, non à un autre niveau.

### 12.3 Résolution

Lorsqu’un agent IA exécute une activité, la référence de modèle est, dans l’ordre : celle que désigne le rôle de l’activité ; sinon, celle par défaut du moteur. Pour un juge, c’est le `judge_model_id` de la politique ; sinon, celle par défaut du moteur.

La valeur par défaut du moteur relève de la configuration du déploiement : les implémentations de référence la lisent dans un seul paramètre (`default_ai_model_id`, remplacé par `AWA_DEFAULT_AI_MODEL_ID`). Un déploiement associe les niveaux de capacité standard (`reasoning`, `balanced`, `fast`) à des modèles ; un niveau standard qu’il laisse sans association PEUT prendre une association que l’implémentation documente pour les fournisseurs enregistrés (celles de référence utilisent des préréglages publiés pour les fournisseurs qu’elles connaissent, et sinon le modèle par défaut du fournisseur par défaut). Quelle que soit l’association appliquée, elle est enregistrée par `model_selection`.

Une référence qui ne peut pas être résolue (un niveau sans association, ou aucun fournisseur) est une erreur de code `VALIDATION_ERROR`. Un moteur NE DOIT PAS substituer silencieusement un autre modèle. À un nœud de décision, l’erreur est un vote qui ne peut pas être exprimé : il est invalide (16.3), de sorte que la décision revient à son arête par défaut ou échoue avec `NO_ROUTE`.

Le moteur DOIT journaliser chaque résolution sous la forme d’un événement `meta.recorded` de sujet `model_selection`, indiquant le fournisseur, le modèle, le niveau de capacité s’il en a été utilisé un, et pourquoi cette référence s’est appliquée.

### 12.4 Fournisseurs

Un fournisseur est un adaptateur entre la requête unifiée du moteur et l’interface d’un éditeur ou d’un environnement d’exécution. La requête unifiée porte un nom de modèle, une conversation (tours système, utilisateur, assistant et outil), éventuellement les outils que le modèle peut appeler, l’indication qu’une réponse JSON est attendue, et des paramètres d’échantillonnage. La réponse unifiée porte du texte, les éventuels appels d’outils que demande le modèle, et les nombres de jetons d’entrée et de sortie.

Un adaptateur PEUT renvoyer des données de continuation opaques avec une réponse. L’appelant DOIT les restituer, inchangées, dans le tour assistant lorsqu’il poursuit la conversation. C’est ainsi que les données propres à un éditeur qu’un modèle a besoin de se voir restituer (par exemple des signatures jointes à ses appels d’outils) sont préservées sans que le moteur en ait connaissance.

Un fournisseur déclare s’il peut appeler des outils.

Le SDK de référence est livré avec ces adaptateurs et en accepte d’autres au moyen de `model_providers` :

| Fournisseur | Atteint | Outils |
|---|---|---|
| `google` | Google Gemini | oui |
| `openai` | OpenAI, au moyen de l’API Responses | oui |
| Compatible OpenAI | Tout serveur exposant `chat/completions` : passerelles hébergées et moyens habituels de servir des modèles open source (Ollama, llama.cpp, vLLM, LM Studio, LocalAI) | oui, si le modèle servi les prend en charge |
| `ollama` | Modèles open source sur une instance Ollama locale | comme ci-dessus |
| `embedded` | Un petit modèle open source qui s’exécute dans le processus même du moteur | non |

### 12.5 Routage

Tous les appels de modèle passent par un seul routeur. Étant donné une référence de modèle et une requête, le routeur :

1. Liste les candidats. Un niveau de capacité PEUT être associé à une liste ordonnée de références de modèle ; une référence directe a un seul candidat. Les candidats dont le fournisseur n’est pas enregistré dans ce déploiement sont écartés, de sorte que la même table des niveaux sert des déploiements dotés de fournisseurs différents.
2. Ignore un candidat dont le fournisseur ne peut pas servir la requête : en particulier un fournisseur qui ne peut pas appeler d’outils, lorsque la requête porte des outils.
3. Appelle le premier candidat restant. Si le fournisseur échoue, il essaie le suivant. Il n’essaie pas d’autres candidats après qu’un fournisseur a rejeté la requête comme invalide, puisque la requête serait invalide pour eux aussi.
4. Échoue, avec la route complète, si aucun candidat n’a servi la requête.

Chaque fois que la route a été autre chose que « premier candidat utilisé », le moteur DOIT la journaliser sous la forme d’un événement `meta.recorded` de sujet `model_route`, nommant chaque candidat ignoré ou en échec et la raison.

Un déploiement qui doit continuer de fonctionner sans son fournisseur cloud associe chaque niveau de capacité à une liste se terminant par un modèle local, par exemple `fast: [google:…, ollama:…, embedded:default]`.

### 12.6 Modèles open source et embarqués

Un moteur DOIT être utilisable avec des modèles open source uniquement, sans aucun fournisseur propriétaire enregistré.

Le fournisseur `embedded` exécute un petit modèle dans le processus du moteur : pas de serveur, pas de clé, et aucune donnée ne quitte la machine. Le SDK de référence utilise des modèles ONNX au moyen de Transformers.js (une dépendance facultative), par défaut un modèle de quelques centaines de millions de paramètres avec des poids sur 4 bits, et peut charger des poids depuis un répertoire local pour une utilisation sans accès réseau. Un modèle embarqué maintient un workflow en fonctionnement lorsqu’aucun autre modèle n’est joignable, et convient aux appels simples et en grand volume. Il n’appelle pas d’outils, de sorte que le routeur ne le sélectionne jamais pour une requête qui en porte.

Les petits modèles respectent un format de réponse de manière plus fiable qu’ils ne jugent. Dans les mesures de l’implémentation de référence (`docs/embedded-models.md`), les modèles de moins d’un milliard de paramètres ont toujours renvoyé une option valide et n’ont pas choisi correctement plus souvent que le hasard. Un déploiement DEVRAIT donc placer un modèle embarqué en dernier dans un niveau de capacité, et DEVRAIT assortir les décisions par un modèle prises par un tel modèle d’un `min_confidence` et d’une arête par défaut qui mène à une personne (section 16).

### 12.7 Conformité

Le niveau `routing` couvre 12.1, 12.2, 12.5 et la règle de 12.3 selon laquelle aucun autre modèle n’est substitué, là où un moteur appelle lui-même un modèle, c’est-à-dire à un nœud de décision doté d’un `decision_model` (section 16) : les trois formes de référence, les niveaux de capacité avec des candidats ordonnés, le repli, la fin d’une route, et les enregistrements `model_selection` et `model_route`. Ses cas sont des cas d’exécution (annexe A) dont le `model` scénarisé décrit plusieurs fournisseurs et la table des niveaux. Le routage des appels d’un agent IA et d’un juge (12.3), le fait d’ignorer un fournisseur qui ne peut pas appeler d’outils, et les adaptateurs de 12.4 et 12.6 sont fixés par `sdk/typescript/tests/router_tools_decisions.test.ts` et `contract_models.test.ts`.

## 13. Contrôle du flux

### 13.1 Division parallèle

Lorsque le routage (5.4) sélectionne plusieurs arêtes inconditionnelles, le jeton se divise. Le jeton suit la première arête sélectionnée dans l’ordre du document. Pour chaque arête supplémentaire, le moteur crée un nouveau jeton dont le `parent_token_id` est le jeton d’origine et dont les données sont une copie de celles de l’original. Dès lors, chaque jeton a ses propres données.

Les jetons sur des branches parallèles progressent de manière concurrente. L’ordre dans lequel s’exécutent les activités de branches différentes n’est pas spécifié.

**Borne.** Un moteur borne les jetons d’une exécution qui sont encore en cours (`active`, `waiting` ou `joining`) : 1000, sauf si le déploiement fixe une autre borne (`limits.tokens`). Une division qui ferait dépasser cette borne à l’exécution ne crée aucun jeton : le jeton qui se diviserait échoue avec `TOKEN_LIMIT_EXCEEDED`. Sans cette borne, une boucle qui se divise en parallèle double ses jetons à chaque passage, jusqu’à ce que l’hôte manque de mémoire.

### 13.2 Jonction

Une activité ou un événement a un mode de `join` qui indique ce qui se passe lorsqu’il a plus d’une arête entrante :

| `join` | Comportement |
|---|---|
| `any` (par défaut) | Chaque jeton qui arrive exécute le nœud. Un nœud atteint par deux jetons s’exécute deux fois. |
| `all` | Le moteur attend qu’un jeton soit arrivé par **chaque** arête entrante, fusionne ces jetons en un seul, et exécute le nœud une fois. |

Avec `all`, un jeton qui arrive est `joining`. Lorsque chaque arête entrante a livré un jeton :

- Les données des jetons sont fusionnées propriété par propriété dans l’ordre du document des arêtes entrantes. En cas de conflit, la valeur de l’arête la plus tardive s’applique. L’enregistrement par activité sous `activities` (5.2) est fusionné lui aussi, de sorte qu’aucun résultat de branche n’est perdu.
- Un jeton continue avec les données fusionnées. Les autres deviennent `joined`.

Si aucun jeton n’est `active` ou `waiting` alors que certains sont `joining`, la jonction ne peut jamais aboutir. Le moteur DOIT faire échouer ces jetons avec le code d’erreur `JOIN_DEADLOCK` ; il NE DOIT PAS attendre indéfiniment. Une jonction `all` après un choix exclusif est une erreur de modélisation que cette règle transforme en échec visible.

### 13.3 Échec avec des branches parallèles

Lorsqu’un jeton échoue, le moteur DOIT annuler chaque jeton `active`, `waiting` ou `joining`, en enregistrant `token.cancelled`. Le travail en cours sur d’autres branches au moment de l’échec peut terminer son activité courante ; ses jetons sont ensuite annulés et ne poursuivent pas.

### 13.4 Événements

Un jeton à un nœud d’événement est traité selon l’`event_type` de l’événement :

| `event_type` | Comportement |
|---|---|
| `start`, `intermediate` | Le jeton est routé plus loin (5.4) |
| `end` | Le jeton est `completed` |
| `timer` | Le jeton est retenu pendant une durée, puis routé plus loin (13.5) |
| `message`, `signal` | Un événement métier est publié, ou le jeton est retenu jusqu’à l’arrivée de l’un d’eux (section 18) |
| tout autre | Le jeton est `failed` avec le code d’erreur `UNSUPPORTED_EVENT` |

Un moteur NE DOIT PAS faire passer un jeton à travers un événement qu’il n’implémente pas. Les événements `conditional` et `error` sont réservés à une version future.

### 13.5 Minuteries

Un événement minuterie a une `event_definition.duration`, une durée ISO 8601 exprimée en semaines, jours, heures, minutes et secondes. Les années et les mois ne sont pas admis, faute de longueur fixe. Une durée invalide est rejetée à la validation avec le code d’erreur `invalid_timer`.

Lorsqu’un jeton atteint une minuterie, le moteur enregistre l’échéance (`timer.started`, avec `due_at`) et la persiste avant d’attendre. Lorsque l’échéance passe, il enregistre `timer.fired` et route le jeton. Une exécution reprise (10.3) alors qu’une minuterie est en cours n’attend que le temps restant ; la minuterie ne redémarre pas.

### 13.6 Compensation

Une activité PEUT désigner un **gestionnaire de compensation** : une autre activité, dans `compensation.activity_id`, qui annule son effet. Un gestionnaire se tient en dehors du flux normal : il NE DOIT être la cible d’aucune arête (code d’erreur `invalid_compensation`), et une exécution ne commence jamais par un gestionnaire.

Lorsqu’une exécution échoue, avant d’enregistrer `run.failed`, le moteur DOIT compenser chaque activité qui s’est terminée dans l’exécution et qui désigne un gestionnaire :

- Les gestionnaires s’exécutent un par un, dans l’ordre inverse de l’achèvement des activités qu’ils annulent.
- Un gestionnaire reçoit la sortie de l’activité qu’il annule et une description de l’échec. Il reçoit une clé d’idempotence (10.4) afin de pouvoir être rendu sûr à répéter.
- Un gestionnaire qui lève une erreur est enregistré sous `activity.compensation_failed` ; les gestionnaires restants s’exécutent malgré tout.
- Un gestionnaire appelle les outils qu’il déclare comme le fait la tentative d’une activité (17.3), en tant que tentative 1. Ses appels ne sont pas soumis à la décision d’une politique d’autorisation (30.4), mais les garde-fous des points de contrôle `tool_call` et `tool_result` (31.3) s’y appliquent comme aux appels de toute activité, qu’ils viennent du déploiement, du workflow, du rôle du gestionnaire, du gestionnaire ou de l’outil, et chacun de ceux qui agissent est enregistré sous `guardrail.triggered`. Les points de contrôle `input` et `output` ne s’appliquent pas à un gestionnaire.
- Les connexions qu’ouvrent ses appels (17.7, 17.8) sont fermées à la fin de la compensation, que les gestionnaires aient réussi ou non.

`run.failed` porte `compensation.attempted` et `compensation.succeeded`. Une exécution dans laquelle ces deux valeurs diffèrent requiert l’attention d’une personne : certains effets n’ont pas été annulés.

La compensation ne change pas le statut de l’exécution. Une exécution compensée reste `failed`.

## 14. Expliquer une exécution

Deux artefacts sont dérivés d’une définition de workflow et du journal d’une exécution. Tous deux sont des fonctions pures de ces deux entrées : une implémentation NE DOIT PAS consulter quoi que ce soit d’autre, et les mêmes entrées DOIVENT donner le même résultat.

### 14.1 Recette

Une **recette** est un document qui explique comment construire le workflow à partir de zéro et ce qu’une exécution de celui-ci a fait. C’est le guide d’exploitation de l’exécution, condensé. Une recette DOIT contenir, dans cet ordre :

| Section | Contenu |
|---|---|
| 1. Ce que ce workflow accomplit | L’objet du workflow et, pour l’exécution, son résultat, sa durée, ses tentatives, ses jetons de modèle et son coût |
| 2. Ce qu’il faut avant de commencer | Les rôles et les types d’acteurs ; chaque référence de modèle et ce vers quoi elle a été résolue ; les outils, programmes et compétences ; les contextes partagés ; les droits d’accès ; les niveaux de conformité que le moteur doit revendiquer |
| 3. Le construire, étape par étape | Chaque nœud. Les nœuds que l’exécution a atteints viennent en premier, dans l’ordre où ils ont été atteints ; les autres suivent, marqués comme non atteints. Pour chaque activité : son objet et sa procédure, son contrat de résultat, ses critères d’acceptation, sa politique de nouvelle tentative, sa compensation et ses routes sortantes. Puis ce que l’exécution y a fait : chaque tentative avec son résultat, le plan déclaré par l’acteur, sa justification et les alternatives écartées, les résultats du contrat et de la vérification, et chaque décision du moteur avec sa justification |
| 4. Câbler le flux | Chaque arête avec la condition sous laquelle elle est empruntée, et si l’exécution l’a empruntée |
| 5. Ce que cette exécution a appris | Chaque tentative rejetée ou en échec et la manière dont elle a été résolue ; les compensations ; les annulations ; la cause de l’échec, si l’exécution a échoué |
| 6. Contrôler sa construction | Comment valider, exécuter et comparer une reconstruction à cette exécution |
| Annexe | La définition complète du workflow |

Avec l’annexe, une recette suffit à elle seule à reconstruire le workflow. Une implémentation PEUT permettre d’omettre l’annexe et les échantillons de charge utile, pour les recettes qui ne doivent pas porter de données.

La recette indique ce que l’acteur a **déclaré** comme raisonnement (9.2). Elle NE DOIT PAS présenter cette déclaration comme un compte rendu vérifié de la manière dont un modèle a calculé sa réponse.

L’implémentation de référence écrit les recettes en Markdown : `awa recipe <workflow> <journal>`.

### 14.2 Rejeu

Un **rejeu** présente une exécution visuellement et permet à une personne de la parcourir. Une implémentation du rejeu DOIT :

- dériver ce qu’elle montre à la position *p* uniquement des événements 1 à *p* du journal, de sorte que reculer, avancer ou aller directement à une position quelconque montre la même image pour la même position ;
- montrer, pour chaque nœud, s’il n’a pas été atteint, est en cours, est en attente ou en nouvelle tentative, est terminé, a échoué ou a été compensé ;
- montrer quelles arêtes les jetons ont empruntées, et où se trouve chaque jeton vivant ;
- permettre à la personne d’avancer d’un événement à la fois dans les deux sens, d’aller directement à n’importe quel événement, et de lire l’exécution en continu ;
- permettre à la personne d’inspecter n’importe quel nœud : sa définition, et chaque tentative qui y a été faite avec son raisonnement, ses contrôles et les décisions du moteur jusqu’à la position courante ;
- distinguer les trois niveaux de trace (9.2).

Un rejeu qui suit une exécution en cours DEVRAIT lire le journal sous forme de Server-Sent Events (9.5).

L’implémentation de référence est `tools/visualization/replay.html`.

## 15. Connaissances

Chaque exécution enseigne quelque chose : une approche qui a été acceptée, une erreur et ce qui l’a corrigée, une route qu’a prise une décision, une cause d’échec. La couche de connaissances le conserve, de sorte que la centième exécution est mieux informée que la première. Sa conception repose sur quatre règles : les connaissances sont **distillées du journal**, elles **se capitalisent**, elles sont **rattachables à leurs preuves**, et elles n’atteignent les acteurs qu’après **qu’une personne les a relues**.

### 15.1 Entrées

Une entrée de connaissance a :

| Champ | Signification |
|---|---|
| `id` | Son chemin dans un bundle, sans `.md`, par exemple `strategies/claims-assess-damage` |
| `type` | `strategy`, `failure_pattern`, `decision_precedent` ou `lesson` |
| `title`, `description`, `tags` | Pour les personnes et pour la recherche |
| `scope` | Le workflow, et le nœud, que concerne l’entrée |
| `status` | `draft`, `reviewed` ou `deprecated` |
| `observations` | Le nombre d’exécutions qui ont apporté des éléments de preuve |
| `counts` | Des compteurs qui s’additionnent d’une exécution à l’autre |
| `latest` | Des faits issus de la plus récente exécution contributrice |
| `sources` | Pour chaque exécution contributrice : son `run_id` et le `seq` de chaque événement du journal utilisé |
| `reviewed_by`, `reviewed_at`, `superseded_by` | Relecture et remplacement |

| Type | Distillé à partir de | Indique à un acteur ou à un concepteur |
|---|---|---|
| `strategy` | Le raisonnement déclaré avec un résultat **accepté** | Une approche qui a fonctionné pour cette activité, et à quelle fréquence elle est acceptée du premier coup |
| `failure_pattern` | Une tentative rejetée ou en erreur, avec les clauses ou critères auxquels elle n’a pas satisfait | Ce qui ne va pas ici, à quelle fréquence, et ce qui l’a résolu |
| `decision_precedent` | Une évaluation de décision | Quelles entrées ont correspondu à quelle règle et où elles ont été routées |
| `lesson` | Une exécution en échec | Où et pourquoi les exécutions de ce workflow échouent, et si leurs effets ont été annulés |

### 15.2 Distillation

La distillation dérive des entrées candidates du journal d’une exécution. Elle DOIT être déterministe et NE DOIT PAS appeler de modèle : le même journal donne toujours les mêmes candidates. Chaque candidate DOIT citer les événements du journal dont elle a été dérivée.

L’`id` d’une candidate est dérivé de ce qu’elle concerne (le workflow, le nœud et, pour un échec, les clauses ou l’erreur qui le caractérisent), non de l’exécution. Deux exécutions qui présentent le même motif produisent donc le même `id`.

### 15.3 Capitalisation

L’ingestion d’une exécution dans une base de connaissances DOIT :

- créer, en tant que `draft`, chaque candidate dont l’`id` est nouveau ;
- pour chaque candidate dont l’`id` existe : ajouter ses `counts` à ceux de l’entrée, remplacer `latest`, ajouter l’exécution à `sources`, et augmenter `observations` de un ;
- laisser inchangé le `status` de l’entrée, de sorte que des connaissances relues restent relues à mesure que les preuves s’accumulent ;
- être idempotente : ingérer une exécution déjà ingérée ne change rien.

### 15.4 Relecture et utilisation

Seule une personne rend une entrée `reviewed`. Une implémentation DOIT enregistrer qui et quand.

Une activité demande des connaissances au moyen d’une liaison `knowledge` :

| Champ | Par défaut | Signification |
|---|---|---|
| `types` | `strategy`, `failure_pattern` | Types d’entrées souhaités |
| `tags` | tous | Uniquement les entrées portant au moins l’une de ces étiquettes |
| `max_entries` | 5 | Nombre maximal d’entrées données |
| `min_status` | `reviewed` | `draft` admet aussi les entrées non relues |

Lorsqu’une telle activité s’exécute, le moteur donne à l’acteur les entrées correspondantes qui concernent cette activité, les entrées relues d’abord puis par `observations`, et enregistre `knowledge.retrieved` en les listant. Un moteur NE DOIT PAS donner à un acteur une entrée `deprecated`, et NE DOIT PAS donner une entrée `draft` sauf si la liaison fixe `min_status: draft`. Les activités sans liaison ne reçoivent aucune connaissance.

Les connaissances éclairent la stratégie de l’acteur. Elles n’assouplissent jamais le contrat de résultat (section 11) : un résultat produit avec des connaissances est contrôlé exactement comme tout autre.

### 15.5 Portabilité : Open Knowledge Format

Les connaissances sont échangées sous forme de bundle Open Knowledge Format (OKF), version 0.3 : un répertoire de fichiers Markdown avec un en-tête YAML, un concept par fichier, que tout consommateur OKF peut lire sans logiciel AWA. Une implémentation DOIT pouvoir exporter une base de connaissances sous forme de bundle conforme et en importer un.

| AWA | OKF |
|---|---|
| `id` de l’entrée | Le chemin du concept |
| `type` | `type` : `Strategy`, `Failure Pattern`, `Decision Precedent`, `Lesson` |
| `title`, `description`, `tags` | `title`, `description`, `tags` |
| `scope` | `resource` : `urn:awa:workflow:<workflow id>:node:<node id>` |
| `status` `draft` / `reviewed` / `deprecated` | `status` `draft` / `stable` / `deprecated` |
| `reviewed_by`, `reviewed_at` | `verified` : un événement avec `by: human:<reviewer>` et `at` |
| `updated_at` | `generated.at`, avec `generated.by: agent:awa-distiller` |
| `sources` | `sources` : un par exécution, `resource: urn:awa:run:<run id>` |
| `superseded_by` | `superseded_by` : le chemin dans le bundle de l’entrée de remplacement |
| Tout le reste | Des clés d’extension nommées `x-awa-<name>` |

Le bundle a à sa racine un `index.md` dont l’en-tête déclare `okf_version: "0.3"`, un `index.md` par répertoire de type, et un `log.md` qui consigne par date les créations, mises à jour, relectures et dépréciations. Le corps Markdown de chaque concept est rendu à partir des données de l’entrée, de sorte qu’un lecteur n’a besoin d’aucune des clés d’extension pour le comprendre.

Une importation DOIT restaurer exactement les concepts écrits par AWA, y compris les exécutions qui avaient déjà été ingérées. Les concepts écrits par d’autres producteurs sont importés comme des entrées dont le texte est conservé ; un concept étranger dont le statut OKF est absent ou `stable` est traité comme `reviewed`.

### 15.6 Conformité

Le niveau `knowledge` couvre 15.1 à 15.4. Il a ses propres cas, dans `spec/conformance/knowledge/` (annexe A) : des exécutions scénarisées, l’ingestion de leurs journaux, des relectures, et ce que contient ensuite la base de connaissances et ce qui est donné aux acteurs. Le contenu de `counts` et de `latest`, les `tags` et `max_entries` d’une liaison, et l’échange au format Open Knowledge Format (15.5) sont fixés par `sdk/typescript/tests/knowledge.test.ts`.

## 16. Décisions par un modèle

Une table de décision exige que chaque cas soit anticipé sous forme de règle. Certains routages dépendent d’un jugement qui ne peut pas s’écrire ainsi. Un nœud de décision PEUT donc porter un `decision_model`, qui laisse un modèle de langage décider. Pour que le résultat reste prévisible, la liberté du modèle est bornée de toutes parts : il choisit parmi des options que le workflow énumère, sa réponse est validée, et tout le reste constitue une absence de décision.

### 16.1 Définition

| Champ | Par défaut | Signification |
|---|---|---|
| `model` | valeur par défaut du moteur | Référence de modèle (12.1). Les décisions sont un usage naturel de `tier:fast` et des modèles embarqués |
| `instructions` | obligatoire | Comment décider, en langage naturel |
| `options` | obligatoire, au moins 2 | Les seules décisions possibles. Chacune a un `id`, une `description` des cas où elle s’applique, et l’`output_edge_id` qu’elle emprunte |
| `inputs` | toutes les données du jeton | Les propriétés des données du jeton montrées au modèle |
| `strategy` | `table_first` si le nœud a une table ou un moteur externe, sinon `model` | Voir 16.2 |
| `output` | aucune | Nom d’une propriété des données du jeton qui reçoit l’id de l’option choisie, afin que les nœuds suivants puissent l’utiliser |
| `min_confidence` | 0 | Une décision dont la confiance est inférieure, ou non indiquée, constitue une absence de décision |
| `votes` | 1 | Nombre d’échantillons indépendants (16.3) |
| `temperature` | 0 pour un vote, 0.7 pour plusieurs | Température d’échantillonnage |

Un nœud de décision a une `decision_table`, un `decision_model`, ou les deux. L’arête de chaque option DOIT quitter le nœud, et les ids des options DOIVENT être uniques (4.3).

### 16.2 Stratégie

| Stratégie | Comportement |
|---|---|
| `table_first` | La table, ou le moteur externe, est consultée en premier (5.5). Si elle décide, **aucun modèle n’est appelé**. Sinon, le modèle décide. |
| `model` | Le modèle décide. Toute table du nœud est ignorée. |

`table_first` garde chaque cas anticipé déterministe et gratuit, et ne dépense un appel de modèle que pour le reste.

### 16.3 Décider

Le moteur demande au modèle de répondre par un objet JSON contenant `option`, `confidence` (de 0 à 1) et `rationale`. Le modèle voit le nom et la description du nœud, les instructions, les options avec leurs descriptions, et les entrées sélectionnées. Rien d’autre.

Une réponse est un **vote valide** si elle nomme exactement un id d’option. Une réponse qui n’est pas du JSON valide compte malgré tout si exactement un id d’option y apparaît, ce qui est la manière dont répondent souvent les petits modèles ; un tel vote n’a pas de confiance. Une réponse qui nomme un id qui n’a pas été proposé, plus d’un id, ou aucun, est un vote invalide. Un modèle qui ne peut pas être joint émet un vote invalide.

Avec `votes` supérieur à 1, le moteur prend autant d’échantillons indépendants. La décision est l’option qui obtient une **majorité stricte de tous les votes exprimés**, valides ou non. Sa confiance est la moyenne des confiances qu’ont indiquées ses votes.

Il n’y a **aucune décision** lorsqu’aucune option n’a de majorité stricte, ou lorsque `min_confidence` est supérieur à 0 et que la confiance est inférieure ou n’a pas été indiquée.

### 16.4 Résultat et enregistrement

En cas de décision, le jeton suit l’arête de l’option. En l’absence de décision, il suit `default_output_edge_id` ; si le nœud n’en a pas, le jeton échoue avec `NO_ROUTE`. Un moteur NE DOIT PAS choisir une option que le modèle n’a pas valablement choisie.

`decision.evaluated` enregistre `method` : `table`, `model`, `default` ou `none`. Pour un nœud doté d’un modèle, il enregistre aussi sous `model` l’`option` choisie, la `confidence`, `min_confidence`, chaque vote (son option, sa confiance, ou la raison de son invalidité), la consommation de jetons de modèle, et `no_decision_reason` lorsqu’il n’y a pas eu de décision. La justification du modèle est journalisée sous la forme d’un événement `reasoning.recorded`, et le modèle qui a servi sous la forme d’un événement `meta.recorded` de sujet `model_selection`.

## 17. Outils

Un outil est une fonction qu’un acteur peut appeler pendant qu’il réalise une activité : rechercher une information, calculer quelque chose, provoquer une action. AWA enregistre chaque appel : quel outil, quand, avec quels arguments, ce qui est revenu, et un lien vers l’API, la commande ou la procédure distante qui s’est réellement exécutée.

### 17.1 Définition

Une activité liste ses outils dans `tools`. Les noms d’outils DOIVENT être uniques au sein de l’activité.

| Champ | Signification |
|---|---|
| `name` | Le nom qu’appelle l’acteur |
| `description` | Ce que fait l’outil et quand l’utiliser. Fourni au modèle |
| `parameters` | JSON Schema de l’objet des arguments |
| `binding` | Ce qui s’exécute (17.2) |
| `documentation` | Où l’interface sous-jacente est documentée, par exemple un document OpenAPI |
| `timeout` | Durée maximale d’un appel (`PT30S` par défaut) |
| `guardrails` | Garde-fous sur chaque appel de l’outil, aux points de contrôle `tool_call` et `tool_result` (section 31) |

### 17.2 Liaisons

| `kind` | Champs | Exécute | Lien journalisé |
|---|---|---|---|
| `http` | `method`, `url`, `headers` | Une requête HTTP | L’URL résolue, sans sa chaîne de requête |
| `command` | `command`, `args` | Un programme sur l’hôte du moteur | `command:<program>` |
| `jsonrpc` | `endpoint`, `method` | Un appel JSON-RPC 2.0 sur HTTP | `<endpoint>#<method>` |
| `grpc` | `endpoint`, `service`, `method` | Un appel gRPC | `grpc://<endpoint>/<service>/<method>` |
| `mcp` | `server`, `tool` | Un outil sur un serveur Model Context Protocol | `mcp://<server>/<tool>` |
| `function` | `name` | Un gestionnaire enregistré auprès du moteur | `function:<name>` |

Dans `url` et dans chaque élément de `args`, `{name}` est remplacé par l’argument de ce nom. Pour `http`, les arguments non utilisés dans l’URL sont envoyés comme paramètres de requête pour `GET`, `DELETE` et `HEAD`, et comme corps JSON sinon. Pour `command`, chaque élément de `args` est transmis comme exactement un argument et aucun shell n’intervient, de sorte que le contenu d’un argument ne peut pas ajouter de commandes ; si aucun élément n’utilise un argument, les arguments sont fournis en JSON sur l’entrée standard.

Dans `headers`, `{{secret:NAME}}` est remplacé par un secret que fournit le déploiement. Les en-têtes et les secrets NE DOIVENT PAS être journalisés.

Un moteur DOIT implémenter `http`, `jsonrpc`, `command` et `function`. Il DEVRAIT implémenter `mcp` et `grpc` et, lorsqu’il le fait, il DOIT se comporter comme l’indiquent 17.7 et 17.8. Un déploiement PEUT enregistrer son propre exécuteur pour n’importe quel type, qui remplace alors celui du moteur. Un appel à un type sans exécuteur échoue avec `VALIDATION_ERROR`.

### 17.3 Appel

Pour chaque appel, dans cet ordre, le moteur DOIT :

1. Refuser un outil inconnu (`UNKNOWN_TOOL`) et un appel au-delà de `budgets.max_tool_calls` (`TOOL_BUDGET_EXCEEDED`). Chaque appel compte dans le budget, appels refusés compris.
2. Valider les arguments selon `parameters`, et refuser les arguments invalides (`VALIDATION_ERROR`). Rien ne s’exécute.
3. Appliquer les permissions du déploiement (17.4), et refuser ce qu’elles interdisent (`PERMISSION_DENIED`). Sous une politique d’autorisation, refuser ensuite un appel que le principal qui réalise l’activité n’a pas le droit de faire (`FORBIDDEN`, 30.4).
4. Enregistrer `tool.invoked`.
5. Exécuter la liaison, dans la limite de `timeout`.
6. Enregistrer `tool.completed` avec le résultat, ou `tool.failed` avec l’erreur.

Les garde-fous (section 31) au point de contrôle `tool_call` s’exécutent entre les étapes 1 et 2, et au point de contrôle `tool_result` entre les étapes 5 et 6.

Un appel en échec ou refusé ne fait pas à lui seul échouer l’activité. L’échec est renvoyé à l’acteur comme résultat de l’appel, afin qu’un agent puisse le lire et agir en conséquence. Il est journalisé dans tous les cas : `tool.failed` avec `invoked: false` pour un appel refusé avant de s’exécuter.

Lorsque l’acteur est un agent IA, le moteur donne au modèle les noms, descriptions et paramètres des outils ; fait passer chaque appel que demande le modèle par les étapes ci-dessus ; renvoie les résultats au modèle ; et recommence jusqu’à ce que le modèle donne sa réponse. Les autres acteurs appellent les outils par le même exécuteur, de sorte que leurs appels sont enregistrés de la même manière.

### 17.4 Permissions

Un document de workflow peut désigner n’importe quelle URL ou n’importe quel programme. Ce qui peut réellement s’exécuter relève de la décision du déploiement :

- Les liaisons `command` NE DOIVENT PAS s’exécuter à moins que le déploiement n’autorise les commandes, soit toutes, soit une liste nommée. Par défaut, aucune n’est autorisée.
- Un déploiement PEUT restreindre les liaisons `http` et `jsonrpc` à une liste d’hôtes.
- Les liaisons `http` et `jsonrpc` n’atteignent que des adresses `http` et `https`. Tout autre schéma (un fichier, une URL de données) est refusé avec `VALIDATION_ERROR` avant que quoi que ce soit ne soit appelé.
- Une redirection est un appel à une autre adresse : chaque saut est soumis à la liste d’hôtes, et un saut vers un hôte qui n’y figure pas est refusé avec `PERMISSION_DENIED`. Les en-têtes définis par la liaison, qui peuvent porter des secrets, NE DOIVENT PAS être transmis à une origine différente.
- Un moteur DOIT borner ce qu’un appel peut renvoyer, et faire échouer un appel dont la réponse est plus volumineuse. La borne de référence est de 4 Mio, configurable par le déploiement.
- Une liaison `mcp` exécutée par l’exécuteur propre du moteur n’atteint qu’un serveur que le déploiement déclare (17.7), par son nom. Une liaison qui désigne tout autre serveur est refusée avec `PERMISSION_DENIED`. Un serveur que le moteur démarre en tant que programme est soumis à la règle des liaisons `command`, par son programme : il ne démarre pas à moins que le déploiement n’autorise les commandes, toutes ou celle-ci. Un serveur joint sur HTTP est soumis à la liste d’hôtes, redirections comprises, comme le sont les liaisons `http`.
- Le point de terminaison d’une liaison `grpc` est soumis à la liste d’hôtes. L’appel est fait sur TLS à moins que le déploiement n’autorise le texte en clair pour cet hôte (17.8).

### 17.5 Enregistrement

| Événement | `data` |
|---|---|
| `tool.invoked` | `call_id`, `tool`, `link`, `binding` (type et ce qui s’exécutera : méthode et URL, ou ligne de commande, ou point de terminaison et méthode), `arguments`, `documentation`, `simulated` |
| `tool.completed` | `call_id`, `tool`, `link`, `status` (statut HTTP, code de sortie), `duration_ms`, `result` |
| `tool.failed` | `call_id`, `tool`, `link`, `invoked`, `error.message`, `error.code`, `status`, `duration_ms` |

Chaque événement porte le `time` auquel il a été enregistré, le `node_id` de l’activité et l’`attempt` auquel il appartient, de sorte que chaque appel peut être situé exactement dans l’exécution. `call_id` relie entre eux les événements d’un même appel. Les événements d’outil se situent entre l’`activity.started` de leur tentative et l’événement qui la termine.

Les arguments et les résultats suivent le mode de charge utile (9.4). Le `link` n’est jamais haché ni omis : l’interface appelée figure toujours dans l’enregistrement, même lorsque ce qui a été envoyé n’y figure pas. Sauf si le mode est `full`, le lien et la liaison sont enregistrés tels que déclarés, avec leurs paramètres substituables, et non tels que remplis : un argument devenu partie d’une adresse ou d’une ligne de commande reste un argument.

En simulation, un moteur NE DOIT PAS exécuter les liaisons. Il enregistre l’appel avec `simulated: true` et renvoie un résultat que le déploiement a scénarisé.

Une recette (14.1) liste chaque outil avec sa liaison parmi les prérequis, et sous chaque tentative les appels qu’elle a faits avec leur heure, leur lien et leur issue. Un rejeu (14.2) montre chaque appel comme une étape, avec son lien.

### 17.6 Conformité

Le niveau `tools` couvre 17.3 à 17.5, et le niveau `model_decision` couvre la section 16. Leurs cas sont des cas d’exécution (annexe A) avec des `tools` ou un `model` scénarisés. Les liaisons autres que `function`, et les agents qui choisissent leurs propres appels d’outils, sont fixés par `sdk/typescript/tests/router_tools_decisions.test.ts`.

Les exécuteurs de 17.7 et 17.8 n’appartiennent pas au niveau `tools` : une implémentation peut revendiquer `tools` sans eux, et aucun cas ne les atteint, puisque chacun a besoin d’un serveur actif. Ils sont fixés par `sdk/typescript/tests/protocols_mcp.test.ts` et `sdk/typescript/tests/protocols_grpc.test.ts`, et par leurs équivalents Python, face à des serveurs que les tests démarrent.

### 17.7 Serveurs Model Context Protocol

Un déploiement déclare par leur nom, dans `mcp_servers`, les serveurs Model Context Protocol (MCP) que ses outils peuvent utiliser. Une liaison de type `mcp` désigne l’un d’eux dans `server` et l’outil du serveur dans `tool`.

| Déclaration | Champs | Le moteur atteint le serveur |
|---|---|---|
| Un programme | `command`, `args`, `env`, `cwd` | En démarrant le programme et en communiquant avec lui par son entrée et sa sortie standard. Les `args` sont transmis à raison d’un élément par argument, sans shell ; `env` est ajouté à l’environnement du programme |
| Une adresse | `url`, `headers` | Par Streamable HTTP à cette `url`. Dans `headers`, `{{secret:NAME}}` est remplacé comme en 17.2 ; les en-têtes ne sont jamais journalisés |

Le moteur parle MCP tel que le définit la révision 2025-11-25, en ouvrant chaque connexion par la poignée de main `initialize` ; il accepte un serveur qui répond avec la révision 2024-11-05 ou toute révision ultérieure qu’il connaît, et fait échouer l’appel avec `TOOL_ERROR` sinon. Les révisions sans poignée de main ne sont pas utilisées.

Une connexion est ouverte au premier appel d’une exécution à ce serveur, et réutilisée par chaque appel ultérieur de l’exécution à ce même serveur, quelle que soit l’activité ou la tentative qui le fait. Le moteur ferme toutes les connexions d’une exécution lorsque l’exécution se termine et lorsqu’elle s’arrête pour attendre (5.6) ; un appel ultérieur en ouvre une nouvelle. La fermeture arrête un serveur que le moteur a démarré. En simulation, aucune connexion n’est ouverte (17.5).

Un appel est une requête `tools/call` dont `name` vaut le `tool` de la liaison et `arguments` les arguments de l’appel. Son issue :

| Le serveur répond | Le moteur enregistre |
|---|---|
| Un résultat sans `isError` | `tool.completed`. Le `result` est le `structuredContent` du résultat lorsqu’il en a un. Sinon, lorsque son `content` est un seul bloc de texte, ce texte, analysé comme JSON lorsqu’il s’agit de JSON. Sinon, la liste `content` telle que reçue |
| Un résultat avec `isError: true` | `tool.failed` avec `TOOL_ERROR` et le texte de son contenu comme message |
| Une erreur JSON-RPC | `tool.failed` avec `TOOL_ERROR`, le message de l’erreur, et son code comme `status` |
| Rien dans le délai `timeout` de l’outil | `tool.failed` avec `TIMEOUT`. Le moteur envoie `notifications/cancelled` pour la requête |
| Un programme qui ne parvient pas à démarrer ou qui se termine, une connexion refusée ou fermée, une réponse qui n’est pas du MCP | `tool.failed` avec `TOOL_ERROR` |

La borne sur ce qu’un appel peut renvoyer (17.4) s’applique à chaque message qu’envoie le serveur.

### 17.8 gRPC

Une liaison de type `grpc` effectue un appel unaire : la `method` du `service` (son nom complet, avec le paquet) à l’`endpoint` (`host:port` ; un préfixe `grpc://` ou `grpcs://` est ignoré). Les méthodes de flux sont refusées avec `VALIDATION_ERROR`.

Le moteur apprend les messages de requête et de réponse à partir des fichiers `.proto` que fournit le déploiement (`grpc.protos`, avec `grpc.include_dirs` pour leurs importations). Lorsqu’aucun d’eux ne définit le service, il interroge le serveur, au moyen de la réflexion de serveur gRPC (version `v1` ou `v1alpha`), à moins que le déploiement ne désactive la réflexion (`grpc.reflection: false`). Un service que ni l’un ni l’autre ne décrit fait échouer l’appel avec `VALIDATION_ERROR`.

Les arguments sont le message de requête en JSON, avec les noms de champs tels qu’écrits dans le fichier `.proto`. Le résultat est le message de réponse sous la même forme : les champs scalaires, énumérés et répétés présents avec leurs valeurs par défaut lorsqu’ils ne sont pas définis, un champ message non défini absent, les énumérations par leur nom, les entiers 64 bits sous forme de chaînes, les octets en base64.

L’appel est fait sur TLS, avec les racines de confiance de l’hôte ou les `grpc.root_certificates` du déploiement. Il n’est fait en texte clair que vers un hôte que le déploiement liste dans `grpc.plaintext_hosts`. Son échéance est le `timeout` de l’outil.

| L’appel se termine par | Le moteur enregistre |
|---|---|
| `OK` | `tool.completed`, avec `status` `OK` |
| `DEADLINE_EXCEEDED` | `tool.failed` avec `TIMEOUT` et `status` `DEADLINE_EXCEEDED` |
| Tout autre statut | `tool.failed` avec `TOOL_ERROR`, les détails du statut comme message, et le nom du code de statut, par exemple `NOT_FOUND`, comme `status`. Le `PERMISSION_DENIED` propre à un serveur est un tel statut, et non le refus du déploiement prévu en 17.4 |

Les canaux sont réutilisés au sein d’une exécution et fermés à sa fin, comme le sont les connexions MCP (17.7). Les métadonnées d’appel, les certificats clients et les appels en flux sont hors du champ ; un déploiement qui en a besoin enregistre son propre exécuteur (17.2).
## 18. Événements métier

Un workflow ne vit pas seul. Il est démarré par quelque chose qui s’est produit dans l’activité de l’organisation, il attend que des choses se produisent, et ce qu’il fait intéresse d’autres systèmes. Cette section rend ces trois relations explicites et leur donne une forme unique.

### 18.1 L’événement métier

Un **événement métier** est l’affirmation que quelque chose s’est produit. Il porte les attributs de [CloudEvents 1.0](https://github.com/cloudevents/spec/blob/v1.0.2/cloudevents/spec.md) :

| Attribut | Requis | Signification |
|---|---|---|
| `specversion` | oui | `"1.0"` |
| `id` | oui | Unique au sein de `source`. Deux événements de même `source` et de même `id` sont le même événement |
| `source` | oui | Où il s’est produit, sous forme de référence d’URI |
| `type` | oui | Ce qui s’est produit, par exemple `documents.uploaded`. C’est le nom auquel se réfèrent les workflows et les parcours |
| `time` | non | Quand il s’est produit |
| `subject` | non | Qui ou quoi il concerne |
| `data` | non | Un objet contenant les détails |

Les événements circulent entre un moteur et le monde extérieur par l’intermédiaire d’un **hôte** : le programme qui fait tourner les moteurs. Un moteur n’ouvre jamais de connexion vers un broker. Un hôte qui reçoit des événements de Kafka, d’un webhook ou d’une file d’attente les traduit dans cette forme et les remet au moteur ; un hôte à qui l’on remet un événement publié l’envoie là où le déploiement le souhaite.

### 18.2 Publication

Un nœud d’événement de type message ou signal dont `event_definition.mode` vaut `"publish"` publie un événement métier lorsqu’un jeton l’atteint. Le jeton n’est pas retenu.

- `type` est `event_definition.name`.
- `data` contient les valeurs des chemins énumérés dans `event_definition.data`, lues dans les données du jeton. Rien d’autre n’est publié : ce qui sort de l’exécution est choisi, ce n’est jamais le jeton entier.
- `id` est `<run_id>:<node_id>:<visit>`, de sorte qu’une exécution reprise qui repasse par le nœud publie le même événement, et qu’un consommateur peut écarter le doublon.
- `source` est `urn:awa:run:<run_id>`.

Le moteur enregistre `event.published` avant de remettre l’événement à l’hôte : le journal tient lieu de boîte d’envoi (outbox). Si l’hôte signale qu’il n’a pas pu envoyer l’événement, le jeton passe à `failed` avec le code d’erreur `EVENT_PUBLISH_FAILED` ; une exécution reprise (10.3) le publie à nouveau sous le même `id`.

### 18.3 Attente

Un nœud d’événement de type message ou signal dont `event_definition.mode` vaut `"wait"`, ou qui n’a pas de `mode`, retient le jeton jusqu’à ce qu’un événement métier correspondant soit remis.

| `event_definition` | Signification |
|---|---|
| `name` | Le `type` attendu. Requis |
| `correlation_key` | Pour un `message` : un chemin, lu à la fois dans les données du jeton au début de l’attente et dans le `data` de l’événement. L’événement ne correspond que si les deux valeurs sont égales en tant que chaînes. Sans lui, tout événement du type correspond. Un `signal` l’ignore |
| `timeout` | Une durée (13.5). Lorsqu’elle s’écoule sans correspondance, l’attente expire |
| `timeout_edge_id` | L’arête que prend un jeton lorsque l’attente expire. Elle n’est jamais prise autrement |

Lorsqu’un jeton atteint le nœud, le moteur enregistre `event.waiting` avec l’échéance, met le jeton à `waiting` et persiste l’exécution. L’exécution est `waiting_event` (5.7).

**Remise.** Lorsque l’hôte remet un événement, le moteur cherche les jetons retenus auxquels il correspond. Un `message` libère le premier d’entre eux, dans l’ordre des jetons ; un `signal` les libère tous. Pour chacun, le moteur enregistre `event.received`, fusionne le `data` de l’événement dans les données du jeton (sauf les propriétés dont le nom commence par `_`), et achemine le jeton sur les arêtes qui quittent le nœud, à l’exclusion de `timeout_edge_id`.

La remise est **idempotente** : un moteur DOIT ignorer un événement dont il a déjà accepté l’`id` pour l’exécution. L’ensemble des événements acceptés fait partie d’un point de reprise (10.3).

Un événement qui ne correspond à aucun jeton retenu n’est pas conservé par le moteur. Un hôte PEUT le conserver et le remettre plus tard ; l’hôte de référence ne le fait pas, si bien qu’un workflow devrait commencer à attendre avant que l’événement puisse se produire.

**Expiration.** Lorsque l’échéance passe, le moteur enregistre `event.timed_out`. Avec un `timeout_edge_id`, le jeton prend cette arête. Sans lui, le jeton passe à `failed` avec le code d’erreur `EVENT_TIMEOUT` : une attente pour laquelle personne n’a prévu de réponse NE DOIT PAS rester bloquée indéfiniment, et NE DOIT PAS continuer comme si l’événement était arrivé.

Un moteur ne surveille pas l’horloge pour les jetons retenus. L’hôte demande la prochaine échéance et signale au moteur quand elle est passée, ce qui permet à une exécution qui attend deux semaines de ne rien coûter pendant qu’elle attend.

### 18.4 Démarrage

Un événement `start` PEUT porter `event_definition.name`. Il déclare quel événement métier démarre le workflow. Un moteur n’en fait rien ; un hôte l’utilise, ou un déclencheur de parcours (19.3), pour démarrer une exécution avec le `data` de l’événement comme entrée.

### 18.5 Conformité

Le niveau `events` couvre 18.2 et 18.3. Ses cas utilisent une liste `deliver` : une fois l’exécution stabilisée, l’exécuteur de la suite remet chaque événement tour à tour, ou laisse passer les échéances en attente avec `{"expire": true}`, puis compare.

## 19. Parcours

Un workflow décrit comment une tâche est accomplie. Un client, un fournisseur ou une commande en traverse plusieurs, sur des jours ou des mois, avec des attentes entre eux. Un **parcours** est la couche qui décrit cette vie : les étapes par lesquelles passe un sujet, les workflows qui servent chaque étape, et ce qui compte comme un succès.

Un parcours ne remplace pas les workflows et n’a pas de jetons. C’est une petite machine à états fondée sur des événements métier. Tout ce qu’il sait, il l’a appris d’un événement ou de la fin d’une exécution.

### 19.1 Définition

Une définition de parcours est conforme à `spec/json-schema/journey.schema.json` :

| Propriété | Signification |
|---|---|
| `id`, `name`, `version` | Identité |
| `subject.name` | Ce qui voyage : « client », « commande » |
| `subject.key` | Le chemin dans le `data` de l’événement qui identifie un sujet. Les événements ayant la même valeur appartiennent à la même instance de parcours |
| `stages` | Liste ordonnée des étapes (19.2) |
| `triggers` | Ce que les événements métier font au parcours (19.3) |
| `goals` | Chacun a un `id`, un `name` et une `expression` (section 6) sur les données du parcours. L’atteinte d’un objectif n’est enregistrée qu’une fois |
| `exits` | Les événements métier qui mettent fin au parcours, chacun avec l’`outcome` (`completed` ou `abandoned`) et une `reason` |
| `collect` | Les chemins des données d’événements et d’exécutions à conserver comme données du parcours. En son absence, tout est conservé |
| `artefacts` | Les sortes de choses qui sont échangées (19.8) |
| `touchpoints` | Les moments de contact, avec le canal, la technologie et ce qui est échangé (19.8) |
| `sentiment` | La manière dont l’humeur du sujet est estimée (19.9) |

### 19.2 Étapes

| Propriété | Signification |
|---|---|
| `id`, `name`, `description` | Identité |
| `workflows` | Les identifiants des workflows qui accomplissent le travail de cette étape. Informatif : c’est ce qu’un lecteur et une visualisation utilisent pour relier les deux couches |
| `on_enter.start_workflow` | Un workflow que l’hôte démarre lorsque l’on entre dans l’étape, avec les données du parcours comme entrée |
| `complete_when` | Une condition (section 6) sur les données du parcours. L’étape est terminée lorsqu’elle devient vraie |
| `max_duration` | Une durée (13.5). Une étape qui dure plus longtemps est **bloquée** |
| `owner` | Qui doit agir lorsque le parcours est bloqué dans cette étape : une équipe, un rôle ou une personne, tels que l’organisation les nomme. `journey.stalled` le porte |
| `scene` | Ce qu’une personne verrait dans cette étape, avec les mots de l’organisation : le lieu, les personnes et ce qu’elles font. Informatif (19.8) |
| `transitions` | Une liste de `{to, condition, is_default}`. Lorsque l’étape se termine, la première dont la `condition` est vraie désigne l’étape suivante ; à défaut, celle marquée `is_default`, ou une sans condition |

Lorsqu’une étape se termine et qu’elle n’a pas de propriété `transitions`, le parcours passe à l’étape suivante de la liste. Lorsque `transitions` est présente et vide, ou que l’étape est la dernière, le parcours est `completed`. Lorsque des transitions existent et qu’aucune ne s’applique, le parcours reste dans l’étape ; il ne devine pas.

### 19.3 Déclencheurs

| Propriété | Signification |
|---|---|
| `event` | Le `type` de l’événement métier |
| `starts_journey` | Lorsqu’elle vaut true et que le sujet n’a pas d’instance active, une instance est créée dans la première étape |
| `enter_stage` | Faire passer l’instance dans cette étape |
| `start_workflow` | Démarrer ce workflow avec le `data` de l’événement comme entrée |

### 19.4 Instance et historique

Une instance de parcours a un `id`, la valeur `subject_key`, un `status` (`active`, `completed`, `abandoned`), l’étape courante `stage_id`, ses `data`, les `runs` démarrées pour son compte (chacune avec `run_id`, `workflow_id`, `stage_id` et un statut) et une liste, à laquelle on ne fait qu’ajouter, d’**événements de parcours** conformes à `spec/json-schema/journey-event.schema.json` :

| Type | Quand |
|---|---|
| `journey.started` | L’instance est créée |
| `journey.event_received` | Un événement métier concernant le sujet est arrivé. Porte l’événement |
| `journey.stage_entered`, `journey.stage_completed` | Une étape commence ou se termine. La fin porte le temps passé |
| `journey.run_started`, `journey.run_ended` | Une exécution de workflow commence ou se stabilise. Les deux portent `run_id`, qui est le lien de cet historique vers le journal de l’exécution (section 9) |
| `journey.goal_reached` | La condition d’un objectif est devenue vraie |
| `journey.touchpoint` | Un point de contact a eu lieu (19.8) |
| `journey.sentiment_changed` | L’estimation de l’humeur du sujet a changé (19.9) |
| `journey.stalled` | Une étape a dépassé sa `max_duration`, une exécution de l’étape a échoué, ou l’hôte a arrêté un travail qui ne finirait pas (19.11) |
| `journey.completed`, `journey.abandoned` | Le parcours a pris fin |

`run_id` est la seule jointure entre les deux couches, et elle suffit : depuis un événement de parcours, un lecteur atteint chaque étape, tentative, trace de raisonnement et appel d’outil de l’exécution ; depuis le journal d’une exécution, un lecteur atteint le parcours par le même identifiant.

### 19.5 Les obligations de l’hôte

Un événement **concerne** un parcours lorsque le parcours nomme son type dans un déclencheur, une sortie, un point de contact ou une règle d’humeur, ou lorsqu’un workflow du parcours a un nœud d’événement de ce nom. Un événement qui ne concerne pas un parcours n’y laisse aucune trace.

Pour chaque événement métier qu’il accepte, un hôte qui fait tourner des parcours DOIT, dans cet ordre :

1. Pour un sujet déjà engagé dans un parcours que l’événement concerne : fusionner le `data` de l’événement dans les données de l’instance et enregistrer `journey.event_received`, puis tout point de contact entrant que l’événement réalise (19.8) et tout changement d’humeur (19.9).
2. Remettre l’événement aux exécutions qui l’attendent (18.3).
3. Créer une instance si un déclencheur le prévoit, en y enregistrant l’événement comme à l’étape 1.
4. Appliquer les sorties, puis les déclencheurs.
5. Évaluer les objectifs et la `complete_when` de l’étape courante.

L’événement est enregistré avant que quoi que ce soit n’y réagisse, de sorte que l’historique d’un parcours se lise dans l’ordre causal. Un hôte DOIT ignorer un `id` d’événement qu’il a déjà accepté.

Lorsqu’une exécution démarrée pour une instance se stabilise, l’hôte DOIT, dans cet ordre : enregistrer `journey.run_ended` ; accepter les événements que l’exécution a publiés (18.2), exactement comme il accepte n’importe quel autre ; fusionner les données métier de l’exécution dans les données de l’instance ; évaluer à nouveau. Ce qu’une exécution annonce figure donc dans l’historique après l’exécution qui l’a annoncé et avant tout ce qui en découle. C’est ainsi qu’un workflow fait avancer un parcours, réveille un autre workflow ou commence un autre parcours.

Lorsqu’un parcours prend fin par une sortie, l’hôte DOIT annuler (5.8) les exécutions encore en cours pour lui : on n’envoie pas de rappel à un client qui est parti. Une exécution qui échoue marque immédiatement son étape comme bloquée (`journey.stalled`, avec le `run_id` de l’exécution). Un parcours n’échoue jamais : une exécution en échec est une raison pour qu’une personne y regarde, pas la fin de l’histoire du client.

### 19.6 Analyse

À partir des seules instances, un hôte peut indiquer, par étape : combien y sont entrés, l’ont terminée, s’y trouvent maintenant, y sont bloqués et en sont partis ; le temps médian passé ; et, par objectif, combien l’ont atteint. L’hôte de référence fournit cela sous le nom `journey_analytics`.

### 19.7 Plusieurs parcours

Un sujet traverse généralement plus d’un parcours : un client achète, déclare un sinistre, renouvelle. Les parcours ne sont pas imbriqués et ne s’appellent pas les uns les autres. Ils ne sont reliés que par deux choses : la **clé du sujet**, qui a la même valeur dans chacun, et les **événements métier**, puisque l’événement qui clôt une histoire est souvent celui qui ouvre la suivante.

Un sujet PEUT être engagé dans plusieurs parcours à la fois. Un événement est enregistré dans chacun de ceux qu’il concerne (19.5).

À partir des seules instances, un hôte peut indiquer comment les sujets passent d’un parcours à l’autre : pour chaque paire ordonnée de parcours, combien de sujets sont allés d’une instance du premier à une instance du second, en prenant les instances de chaque sujet dans l’ordre de leur démarrage. L’hôte de référence fournit cela sous le nom `journey_transitions`.

### 19.8 Points de contact et ce qui est échangé

Une carte de parcours montre où le sujet et l’organisation se rencontrent. Dans AWA, ces rencontres sont déclarées, puis enregistrées lorsqu’elles ont lieu.

Un **artefact** est une sorte de chose qui est échangée, nommée comme le métier la nomme :

| Propriété | Signification |
|---|---|
| `id`, `name`, `description` | Identité |
| `kind` | La sorte de chose dont il s’agit. Un vocabulaire ouvert. Valeurs recommandées : `contract`, `attestation`, `invoice`, `receipt`, `certificate`, `quote`, `form`, `evidence`, `notice`, `order`, `report`, `survey` |

Le `kind` est un concept métier, pas un format de fichier. Un contrat d’assurance est un `contract`, qu’il circule en PDF ou en JSON ; un procès-verbal de police est une `attestation` : la déclaration d’un fait par un tiers.

Un **point de contact** est un moment de contact :

| Propriété | Signification |
|---|---|
| `id`, `name` | Identité. Le nom dit ce que la partie fait ou reçoit : « Signe le contrat » |
| `party` | Qui se trouve de l’autre côté : `subject` (par défaut) ou le nom d’un tiers, comme `bank` |
| `direction` | `inbound` : la partie agit envers l’organisation. `outbound` : l’organisation agit envers la partie |
| `channel` | Comment le contact a lieu : `web`, `email`, `phone`, `sms`, `app`, `post`, `api`, `in_person`, ou un autre mot qu’utilise le déploiement |
| `technology` | Le système qui le porte : « Portail client », « Paiements (JSON-RPC) » |
| `on` | Ce qui le fait se produire. Exactement l’un de : `event` (un type d’événement métier), `activity` (le nom d’une activité qui se termine dans une exécution du parcours), `tool` (le nom d’un outil qu’appelle une exécution du parcours, section 17) |
| `exchanges` | Ce qui est échangé : une liste de `{artefact, reference}`. `reference` est un chemin dans les données de l’occasion (le `data` de l’événement, la sortie de l’activité, le résultat de l’outil) qui identifie le document particulier |
| `moment_of_truth` | `true` lorsque ce contact décide de la manière dont la partie juge l’organisation, comme recevoir une offre ou un refus. Par défaut `false`. Informatif |
| `scene` | Ce qu’une personne verrait lors de ce contact, avec les mots de l’organisation. Informatif |

Lorsque l’occasion se présente, l’hôte enregistre `journey.touchpoint` avec `touchpoint_id`, `name`, `party`, `direction`, `channel`, `technology` et `artefacts` : pour chaque échange, l’`id`, le `name` et le `kind` de l’artefact, ainsi que la valeur de `reference` lorsqu’elle a été trouvée. Un point de contact réalisé par une exécution porte le `run_id` de cette exécution, et un point de contact réalisé par un appel d’outil porte le `link` de l’appel (17.5) : depuis un point du parcours du client, un lecteur atteint la technologie qui l’a servi.

Un point de contact `event` de direction `inbound` est réalisé par un événement venu de l’extérieur ; de direction `outbound`, par un événement qu’une exécution publie.

La `scene` d’une étape ou d’un point de contact et le `moment_of_truth` d’un point de contact sont informatifs : un hôte ne les lit pas, et ils ne changent rien à ce qu’il fait ni à ce qu’il enregistre. Ils sont là pour les personnes et pour les outils qui présentent un parcours. Une visualisation DEVRAIT donner plus de place à un moment de vérité qu’aux autres contacts. Un outil PEUT dessiner une image d’une étape ou d’un contact à partir de sa `scene` ; une image générée par un modèle est une illustration, pas un enregistrement : partout où elle est montrée, elle DOIT être signalée comme générée par IA, elle NE DOIT PAS représenter un client réel, et un rapport de preuves (section 32) NE DOIT PAS la contenir.

### 19.9 Humeur

Un parcours PEUT estimer ce que ressent son sujet. L’estimation est un nombre sur une échelle que choisit le parcours (`min`, `max`, `initial` ; par défaut de −2 à 2, en partant de 0).

**Une estimation n’est jamais présentée comme un fait.** Elle ne change que par une règle que déclare le parcours, et chaque changement enregistre sa `basis` :

| Fondement | Signification |
|---|---|
| `measured` | Le sujet l’a dit. La règle lit une valeur dans un événement (`measure.path`), exprimée sur l’échelle `measure.from`, et la reporte sur l’échelle du parcours. L’estimation prend cette valeur. Une valeur qui n’est pas un nombre, ou un texte qui en représente un, n’est pas une mesure : la règle n’apporte aucun changement |
| `inferred` | Les auteurs du parcours l’ont supposé. La règle déplace l’estimation de `change` |

Une règle s’applique `on` une sorte d’occasion, éventuellement restreinte :

| `on` | L’occasion | Restreinte par |
|---|---|---|
| `event` | Un événement métier venu de l’extérieur est reçu | `event` |
| `touchpoint` | Un point de contact est enregistré | `touchpoint` |
| `goal_reached`, `stage_completed` | Comme nommé | `goal`, `stage` |
| `stalled`, `run_failed` | Comme nommé | `stage` |
| `waited` | Un point de contact sortant atteint le sujet plus de `longer_than` après la dernière action du sujet, sans qu’il ait eu de nouvelles depuis | |

Toute règle qui correspond s’applique, dans l’ordre où elles sont écrites. Le résultat est maintenu dans les limites de l’échelle. Chaque changement est enregistré sous la forme `journey.sentiment_changed` avec `value`, `previous`, `basis`, `reason` et `on`.

Avec `carry_over` (par défaut), une instance commence à l’estimation à laquelle se trouve le parcours le plus récent du sujet, et `journey.started` l’enregistre comme `sentiment` avec `sentiment_carried_from` : un client n’oublie pas un sinistre mal géré lorsque vient le renouvellement.

Une vue d’un parcours DOIT permettre à un lecteur de distinguer une valeur mesurée d’une valeur déduite.

### 19.10 Un hôte qui redémarre

Un parcours dure plus longtemps qu’un processus. Un hôte de niveau `journeys` DOIT pouvoir s’arrêter et être redémarré, dans un autre processus, sans rien perdre ni rien répéter. À cette fin, il conserve de manière durable :

- chaque instance de parcours avec son historique ;
- pour chaque exécution, l’état à partir duquel l’exécution peut être poursuivie (10.3), et l’instance à laquelle elle appartient ;
- l’`id` de chaque événement métier qu’il a accepté ;
- les événements que des exécutions ont publiés et qu’il n’a pas encore acceptés.

Il DOIT sauvegarder cela après chaque opération qu’il effectue pour le monde extérieur (accepter un événement, laisser passer le temps, terminer une tâche humaine), et DOIT avoir écrit au préalable les journaux des exécutions concernées : l’état sauvegardé ne fait jamais référence à une position de journal qui n’est pas enregistrée.

Au redémarrage, une fois les workflows et les parcours enregistrés, l’hôte reprend : les instances sont telles qu’elles étaient ; chaque exécution est poursuivie à partir de son état sauvegardé sous son `run_id`, son journal continuant au `seq` suivant avec `run.resumed` ; une exécution qui se trouvait au milieu d’une activité l’exécute à nouveau (les activités sont exécutées au moins une fois, 10.3) ; une exécution reprise rend compte à son parcours comme auparavant. Un événement accepté avant le redémarrage n’est pas accepté à nouveau. Une échéance fixée avant le redémarrage passe à l’heure pour laquelle elle a été fixée.

Un hôte qui ne peut pas reprendre une exécution, parce que son workflow, ou la version de celui-ci sur laquelle se trouve l’exécution (25.1), n’est plus enregistré, DOIT refuser de démarrer plutôt que d’abandonner l’exécution.

Deux hôtes NE DOIVENT PAS travailler à partir du même état sauvegardé en même temps : chacun le chargerait, et chacun écraserait le travail de l’autre en sauvegardant. Un hôte qui conserve son état là où un autre processus pourrait l’ouvrir DOIT le détenir de manière exclusive et refuser de démarrer tant qu’un autre le détient. Il PEUT prendre le relais d’un détenteur qui n’existe plus. L’hôte de référence garde dans son répertoire un fichier `runtime.lock` qui nomme le processus. Plusieurs hôtes PEUVENT partager un stockage qui respecte le contrat de la section 29, lequel ne détient chaque partie de l’état que le temps de l’opération qui la traite ; un répertoire d’exécution ne le respecte pas, et appartient à un seul hôte à la fois.

L’hôte de référence conserve cela dans un **répertoire d’exécution** : `definitions/` contenant les workflows et les parcours, `runtime.json` contenant l’état décrit ci-dessus, `journals/` contenant un journal par exécution. `awa journey` et l’interface HTTP sous `/journeys` travaillent tous deux sur un tel répertoire, de sorte qu’une commande, un serveur et une tâche planifiée peuvent chacun l’ouvrir, y faire une chose et le laisser au suivant.

### 19.11 Le travail qui ne finit pas

Une opération d’un hôte (accepter un événement, laisser passer le temps, terminer une tâche, démarrer une exécution) peut déclencher plus de travail qu’elle n’en nomme. Une exécution qui se termine fait avancer son parcours, le parcours démarre une autre exécution, et la fin de celle-ci fait de nouveau avancer le parcours (19.5). Lorsque les étapes d’un parcours forment une boucle et que leurs conditions restent vraies, cela continuerait sans fin, et l’hôte ne prendrait plus jamais rien en compte de l’extérieur. Un hôte qui exécute des parcours DOIT borner ce que fait une opération, et DOIT le dire sur le parcours lorsqu’il en arrête un.

**Une boucle sans rien de changé.** L’hôte évalue un parcours après un événement (19.5, étape 5) et après qu’une exécution s’est terminée. Pendant une évaluation, les données du parcours ne changent pas. Ainsi, lorsqu’une étape terminée ramène, directement ou par des étapes terminées dès qu’on y entre, à une étape où le parcours est déjà passé pendant cette évaluation, le parcours tournerait de la même façon pour toujours. L’hôte NE DOIT PAS entrer de nouveau dans cette étape. Il bloque le parcours dans l’étape où il se trouve, et ne démarre aucun des workflows des étapes entrées pendant cette évaluation. Un parcours qui boucle volontairement en sort par un workflow qui change les faits qui l’y ramènent : comme les données d’une exécution sont fusionnées dans celles du parcours (19.5), le workflow qui refait le travail doit aussi les réinitialiser.

**Exécutions par opération.** Une opération démarre au plus 100 exécutions, sauf si le déploiement fixe une autre borne (`limits.runs_per_operation`). Cela arrête les boucles dont chaque tour change bien les données, et les événements que des exécutions se publient les unes aux autres sans fin. Une exécution qu’un parcours démarrerait au-delà de la borne n’est pas démarrée, et le parcours est bloqué ; l’hôte bloque un parcours pour cette borne une fois par opération. Une exécution hors de tout parcours qui démarrerait au-delà de la borne n’est pas démarrée non plus, et l’hôte la signale dans le résultat de l’opération. La borne compte les exécutions que l’hôte démarre, pas les exécutions enfants, que la limite de profondeur borne (24.1).

**Étapes par exécution.** Pendant une opération, l’hôte laisse une exécution faire au plus 1000 pas, sauf si le déploiement fixe une autre borne (`limits.steps_per_run`). Un pas fait avancer une fois chacun des jetons actifs de l’exécution. Une exécution encore en cours après ces pas est laissée telle quelle : l’hôte la poursuit la prochaine fois qu’il laisse passer le temps (10.3). Si l’exécution appartient à un parcours, le parcours est bloqué.

**Le blocage.** Dans chaque cas, l’hôte enregistre `journey.stalled` avec :

| Propriété | Signification |
|---|---|
| `reason_code` | `loop`, `runs_per_operation` ou `steps_per_run` |
| `reason` | Ce qui s’est passé, en des termes sur lesquels une personne peut agir |
| `stages` | Les identifiants des étapes que le parcours a parcourues en boucle, dans l’ordre : à partir de la première étape où il est revenu, sans celles qu’il a traversées une seule fois avant d’y entrer. Pour `runs_per_operation`, quand aucune étape n’est revenue, chaque étape atteinte, et `reason` le dit. Pour `steps_per_run`, l’étape de l’exécution |
| `limit` | La borne atteinte, pour `runs_per_operation` et `steps_per_run` |
| `owner` | Le responsable de l’étape, si elle en a un |

Un blocage pour `steps_per_run` porte aussi le `run_id` de l’exécution. Un parcours bloqué pour `loop` ou `runs_per_operation` n’est pas évalué de nouveau pendant l’opération qui l’a bloqué. Comme pour tout blocage, le parcours n’échoue pas et garde ses données. La prochaine opération qui le concerne l’évalue comme d’habitude, et ne refait le tour que dans la mesure où ces bornes le permettent.

### 19.12 Conformité

Le niveau `journeys` a ses propres cas, dans `spec/conformance/journeys/` (annexe A).

## 20. Rejeu contrefactuel

Un journal enregistre ce qu’une exécution a fait. Le **rejeu contrefactuel** demande ce qu’elle aurait fait si quelque chose avait été différent : un autre modèle, un autre prompt, un contrat plus strict, une règle modifiée. Il exécute à nouveau le workflow en maintenant le monde tel qu’il a été enregistré, et compare.

### 20.1 Ce qui est maintenu et ce qui est exécuté à nouveau

| Repris du journal de référence | Exécuté à nouveau |
|---|---|
| L’entrée de l’exécution | Les agents IA, sous la configuration candidate |
| Les résultats des activités accomplies par des applications, des robots et des personnes, avec ce qu’elles ont écrit dans les contextes (22.3) | Les décisions par un modèle (section 16) |
| Les résultats des appels d’outils, appariés par outil et par arguments | La vérification et les juges (section 7) |
| Les événements métier reçus, et les expirations, dans l’ordre où ils ont mis fin aux attentes de l’exécution enregistrée | Les contrats, les garde-fous (31.9), les tables de décision et le routage |
| L’écoulement du temps : les minuteries et les délais entre tentatives n’attendent pas | |
| Une annulation (5.8) : une exécution annulée pendant qu’elle attendait est annulée, pour la même raison, dès que l’enregistrement n’a plus rien pour mettre fin à son attente | |

Avec `ai: "recorded"`, les sorties enregistrées des agents IA, avec ce qu’ils ont écrit dans les contextes, et les décisions par un modèle sont elles aussi rejouées. Rien n’appelle de modèle, et la comparaison isole l’effet d’un contrat, d’un critère, d’une table ou d’une arête modifiés.

Le candidat PEUT être un document de workflow différent. Les nœuds sont appariés par `id`.

### 20.2 Situations non enregistrées

Le candidat peut faire quelque chose que la référence n’a jamais fait : appeler un outil avec d’autres arguments, ou atteindre une activité que la référence n’a pas atteinte. Il n’y a alors aucun enregistrement à rejouer. Le rejeu DOIT faire échouer cette étape avec le code d’erreur `REPLAY_UNRECORDED` et la mentionner dans le rapport. Il NE DOIT PAS inventer de résultat, et il NE DOIT PAS effectuer l’appel réel : un rejeu n’a pas d’effets de bord.

Une référence enregistrée avec le mode de contenu `hash` ou `none` (9.4) ne contient aucune sortie, et ne peut être rejouée que jusqu’à sa première activité.

### 20.3 Le rapport

Le rapport compare les exécutions dans leur ensemble (statut, chemin, tentatives, jetons de modèle, coût, durée) et nœud par nœud. Chaque nœud reçoit un verdict :

| Verdict | Signification |
|---|---|
| `same` | Même acceptation et même résultat |
| `changed` | Accepté dans les deux, avec un résultat différent. Il appartient à une personne de juger si c’est mieux |
| `improved` | Accepté là où la référence ne l’était pas, ou accepté en moins de tentatives |
| `regressed` | Non accepté là où la référence l’était, ou accepté en plus de tentatives |
| `only_baseline`, `only_candidate` | Atteint par une seule exécution : le chemin a divergé |

Il nomme le premier point où les chemins divergent. Une exécution qui était `completed` et ne l’est plus est une régression ; il en va de même de tout nœud `regressed`. La commande de référence `awa replay` se termine avec le statut 2 lorsqu’il y en a une, de sorte qu’un ensemble de journaux enregistrés peut servir de suite de non-régression pour un changement de modèle.

### 20.4 Conformité

Le niveau `replay` a ses propres cas, dans `spec/conformance/replay/` (annexe A). Le rejeu des résultats d’outils, des événements métier et des expirations, ainsi que d’une annulation, est fixé par `sdk/typescript/tests/counterfactual.test.ts`.

## 21. Mesures

Une organisation pose les mêmes questions à chaque parcours et à chaque workflow : combien se terminent, où ils s’arrêtent, combien de temps ils prennent, à quelle fréquence le travail est fait correctement du premier coup, ce qu’il coûte, ce qu’a ressenti le client. Cette section fixe les réponses, de sorte que deux implémentations disposant du même historique rapportent les mêmes chiffres, et qu’un tableau de bord construit sur l’une puisse être lu sur l’autre.

Les mesures sont calculées, jamais estimées. Leur seule source est ce qui a été enregistré : les instances de parcours avec leurs historiques (19.6) et les journaux d’exécution (section 9).

### 21.1 Le rapport

Une **mesure** est une `value` et `n`, le nombre d’éléments sur lesquels la valeur a été calculée. Lorsqu’il n’y a rien à partir de quoi la calculer, `value` est `null` et NE DOIT PAS être rapportée comme zéro : une semaine vide n’a pas de taux d’achèvement. Un lecteur affiche `n` partout où un taux calculé sur peu d’éléments pourrait induire en erreur.

La forme du rapport est fixée par `spec/json-schema/measure-report.schema.json`. Un rapport couvre une **période** : avec `from` et `to`, il retient les instances de parcours et les exécutions démarrées à partir de `from` et avant `to`, et peut être restreint à un seul parcours ou à un seul workflow. Il comporte :

| Partie | Contenu |
|---|---|
| `journeys` | Pour chaque parcours : ses mesures (21.2), ses objectifs avec le nombre d’instances ayant atteint chacun, ses étapes avec leurs mesures (21.3) et leur `owner`, les points de contact par canal et par technologie, les artefacts par sorte, la répartition de l’humeur des instances terminées avec le nombre de changements mesurés et déduits, et les parcours dans lesquels ses sujets se sont ensuite engagés (19.7) |
| `workflows` | Pour chaque workflow : ses mesures (21.4), ses activités avec les leurs (21.5), ses nœuds de décision avec le nombre d’évaluations par méthode, ses outils avec les appels et les échecs, et les échecs de ses activités par code d’erreur |
| `totals` | Les mesures de parcours sur l’ensemble des parcours retenus, et les mesures de workflow sur l’ensemble des exécutions retenues |
| `attention` | Les instances en cours qui sont bloquées, de la plus ancienne à la plus récente, chacune avec son étape, le `owner` de l’étape, depuis quand, et la raison donnée par `journey.stalled` |
| `series` | Les parcours démarrés, terminés et abandonnés, les exécutions terminées et en échec, le coût, et l’humeur moyenne des parcours terminés, par jour, semaine ou mois en UTC, les semaines commençant le lundi |
| `currency` | La devise des coûts, telle qu’enregistrée |

Une médiane est le 50e centile au rang le plus proche : sur *n* valeurs rangées par ordre croissant, la valeur en position ⌈*p*·*n*⌉. Les durées sont exprimées en millisecondes, les taux entre 0 et 1.

### 21.2 Mesures de parcours

« Démarrées » est le nombre d’instances retenues. Les instances « terminées » sont celles qui sont `completed` ou `abandoned`.

| Id | Règle |
|---|---|
| `journey.started`, `journey.active` | Instances retenues ; instances ni terminées ni abandonnées |
| `journey.completion_rate`, `journey.abandonment_rate` | Terminées avec succès, respectivement abandonnées, rapportées aux démarrées |
| `journey.stall_rate`, `journey.stalled_now` | Instances ayant au moins un `journey.stalled` rapportées aux démarrées ; instances en cours qui sont bloquées |
| `journey.goal_attainment` | Instances ayant atteint tous les objectifs de leur parcours rapportées aux démarrées. Aucune valeur pour un parcours sans objectifs |
| `journey.duration_median_ms`, `journey.duration_p90_ms` | De `started_at` à `ended_at` des instances terminées avec succès |
| `journey.mood_end`, `journey.mood_change` | Moyenne de la dernière humeur des instances terminées ; moyenne de la dernière humeur moins la première humeur (19.9) |
| `journey.mood_measured_share` | Les `journey.sentiment_changed` de fondement `measured` rapportés à l’ensemble d’entre eux. Ce qui n’est pas mesuré a été déduit par une règle, et un lecteur DOIT pouvoir faire la différence |
| `journey.touchpoints_per_journey`, `journey.runs_per_journey` | Enregistrements `journey.touchpoint`, respectivement exécutions, rapportés aux démarrées |
| `journey.cost_per_journey` | Coût des exécutions terminées du parcours rapporté aux démarrées |

### 21.3 Mesures d’étape

| Id | Règle |
|---|---|
| `stage.entered` | Instances entrées dans l’étape |
| `stage.conversion` | Instances ayant terminé l’étape rapportées à celles qui y sont entrées. Une étape quittée parce que le parcours y a été abandonné n’a pas été terminée |
| `stage.duration_median_ms` | De l’entrée à la fin |
| `stage.breach_rate` | Instances ayant un `journey.stalled` dans l’étape rapportées à celles qui y sont entrées |
| `stage.active`, `stage.stalled_now`, `stage.abandoned` | Instances dont c’est l’étape courante : en cours, en cours et bloquées, abandonnées |

### 21.4 Mesures de workflow

Les exécutions « terminées » ont un `run.completed`, un `run.failed` ou un `run.cancelled`. Le délai total va de `run.started` à cet événement. Le temps de travail est la somme des `duration_ms` des `activity.completed` et `activity.failed` de l’exécution.

| Id | Règle |
|---|---|
| `workflow.runs`, `workflow.in_progress` | Exécutions retenues ; exécutions non terminées |
| `workflow.success_rate`, `workflow.failure_rate`, `workflow.cancel_rate` | Réussies, en échec, annulées, rapportées aux terminées |
| `workflow.first_pass_yield` | Exécutions réussies sans `activity.failed`, `activity.retry_scheduled`, `activity.dead_lettered` ni `activity.compensated`, rapportées aux terminées |
| `workflow.lead_time_median_ms`, `workflow.lead_time_p90_ms`, `workflow.process_time_median_ms` | Sur les exécutions terminées |
| `workflow.flow_efficiency` | Somme des temps de travail rapportée à la somme des délais totaux des exécutions terminées, au plus 1 |
| `workflow.event_wait_median_ms`, `workflow.event_timeout_rate` | Temps entre `event.waiting` et l’`event.received` au même nœud ; `event.timed_out` rapportés aux attentes terminées de l’une ou l’autre manière |
| `workflow.human_wait_median_ms` | `waited_ms` de `token.resumed` |
| `workflow.automation_rate` | Les `activity.completed` dont l’acteur n’est pas `human` rapportés à l’ensemble des `activity.completed` |
| `workflow.retries`, `workflow.dead_letters`, `workflow.compensations`, `workflow.tool_calls`, `workflow.decisions` | Nombres de `activity.retry_scheduled`, `activity.dead_lettered`, `activity.compensated`, `tool.invoked`, `decision.evaluated` |
| `workflow.sla_warnings`, `workflow.sla_breaches` | Nombres de `sla.warning` et de `sla.breached` (section 23) |
| `workflow.tool_failure_rate` | `tool.failed` rapportés à `tool.completed` plus `tool.failed` |
| `workflow.contract_pass_rate`, `workflow.verification_pass_rate` | Les `contract.checked` réussis ; les `verification.completed` de verdict `pass` ; chacun rapporté à l’ensemble de ceux de sa sorte |
| `workflow.decision_default_rate`, `workflow.model_decision_share` | Décisions ayant pris l’arête par défaut ; décisions dont la méthode est `model` ; rapportées à l’ensemble des décisions |
| `workflow.input_tokens`, `workflow.output_tokens`, `workflow.cost`, `workflow.cost_per_run` | Tels qu’enregistrés par les exécutions terminées |

Les enregistrements de garde-fous (`guardrail.triggered`, section 31) ne sont comptés par aucune mesure de cette version ; un lecteur les compte à partir du journal.

### 21.5 Mesures d’activité

| Id | Règle |
|---|---|
| `activity.attempts` | `activity.started` |
| `activity.failure_rate` | `activity.failed` rapportés aux tentatives terminées |
| `activity.duration_median_ms`, `activity.tokens` | `duration_ms`, et tokens d’entrée plus tokens de sortie, des tentatives réussies |

### 21.6 Exposition

Une implémentation de ce niveau offre le rapport sous forme de données. Elle DEVRAIT aussi l’offrir au format texte OpenMetrics, pour qu’un système de métriques puisse le collecter : chaque mesure ayant une valeur devient une jauge nommée `awa_` suivi de son identifiant, les points remplacés par des tirets bas, étiquetée `journey`, `stage`, `workflow` ou `activity` par nom. L’implémentation de référence fournit le rapport avec `compute_measures`, `awa measures` et `GET /api/v1/measures`, et OpenMetrics avec `GET /api/v1/measures?format=openmetrics`.

Les mesures disent ce qui s’est passé. Elles ne disent pas pourquoi, et un taux calculé sur une poignée de parcours est une anecdote : un lecteur d’un rapport DEVRAIT être conduit de n’importe quel chiffre aux parcours et aux entrées du journal qui le sous-tendent.

### 21.7 Conformité

Le niveau `measures` a ses propres cas, dans `spec/conformance/measures/` (annexe A) : un historique, les options d’un rapport, et les valeurs qui en découlent.

## 22. Contextes

Un **contexte** est quelque chose que les activités d’une exécution partagent à côté des données qui circulent le long des arêtes : une commande, un tableau noir de constatations, un registre. Un workflow déclare ses contextes ; une activité n’atteint un contexte que par une **liaison**. Cette section fixe ce qu’une liaison permet à une activité de voir et de faire, de sorte que « cet agent ne peut pas lire les signaux de fraude » soit une propriété du document que fait respecter un moteur, et non une convention.

### 22.1 Déclaration

Un contexte a un `id`, un `name` unique dans le workflow, un `sync_pattern` et, de manière facultative, un `schema` (un JSON Schema), une `initial_value` et un `lifecycle` avec un `ttl`. Un contexte sans `initial_value` n’a pas de valeur tant que rien n’y a été écrit. Un contexte dont le `lifecycle` est `transient` et qui a un `ttl` n’a plus de valeur une fois ce délai écoulé depuis sa dernière écriture.

Chaque `context_id` d’une liaison DOIT désigner un contexte que le workflow déclare ; un document où ce n’est pas le cas est invalide.

### 22.2 Lecture

Les `context_bindings` d’une activité désignent chacune un contexte et un `access_mode`. Les modes `read`, `read_write` et `subscribe` permettent à l’activité de lire.

Avant qu’un acteur ne soit appelé, le moteur DOIT lui donner la valeur de chaque contexte auquel il est lié en lecture, par nom de contexte, séparément des données de l’exécution, et NE DOIT PAS lui donner un autre contexte. Une activité sans liaison ne reçoit aucun contexte. Un contexte ne fait pas partie des données de l’exécution : les conditions (section 6) ne le voient pas, et il ne circule pas le long des arêtes.

Une liaison est requise, sauf si elle indique `required: false`. Lorsqu’un contexte que l’activité est tenue de lire n’a pas de valeur, l’activité échoue avec `CONTEXT_MISSING` avant que son acteur ne soit appelé ; cette erreur ne donne pas lieu à une nouvelle tentative. Un contexte qui n’est pas requis et qui n’a pas de valeur est omis.

Le `transforms.on_read` d’une liaison, un chemin (6.2), sélectionne la partie de la valeur qui est donnée à l’activité.

Chaque fois que des contextes sont donnés à une activité, le moteur journalise `context.read`, en indiquant pour chaque contexte lié en lecture son `context_id`, son `context_name`, l’`access_mode`, s’il était présent (`present`), et une empreinte de la valeur donnée.

### 22.3 Écriture

Les modes `write`, `read_write` et `publish` permettent à l’activité d’écrire. Un acteur renvoie ce qu’il écrit avec son résultat, par nom de contexte. Le moteur l’applique une fois le résultat de l’activité accepté (section 11), selon le `sync_pattern` du contexte :

| `sync_pattern` | Une écriture |
|---|---|
| `shared_state` | Remplace la valeur |
| `blackboard` | Doit être un objet ; ses propriétés sont ajoutées à la valeur, en remplaçant celles de même nom. Un rédacteur ultérieur n’efface pas un rédacteur antérieur |
| `message_passing`, `event_sourcing` | Est ajoutée à la suite : la valeur du contexte est la liste de ce qui a été écrit, dans l’ordre |

Le `transforms.on_write` d’une liaison, un chemin, place plutôt ce qui est écrit à ce chemin au sein de la valeur.

Une écriture est refusée, et l’activité échoue sans nouvelle tentative, lorsque :

- le workflow ne déclare aucun contexte de ce nom, ou l’activité n’a aucune liaison à ce contexte qui permette l’écriture : `CONTEXT_ACCESS_DENIED` ;
- le contexte a un `schema` et le résultat ne s’y conforme pas : `CONTEXT_INVALID`. Pour les modèles par ajout, le schéma décrit une entrée ; pour les autres, la valeur après l’écriture.

Les écritures d’une activité sont appliquées ensemble ou pas du tout. Le moteur journalise `context.written` pour chaque écriture appliquée, avec le contexte, son `sync_pattern`, l’`access_mode`, une empreinte de la valeur obtenue et, comme contenu (9.4), ce que l’activité a écrit (`written`), et `context.denied` pour une écriture refusée, avec la raison.

Les valeurs des contextes font partie de l’état à partir duquel une exécution est reprise (10.3).

### 22.4 Conformité

Le niveau `contexts` a des cas d’exécution (annexe A) dans lesquels des acteurs sont scriptés pour écrire des contextes, et qui indiquent ce que chaque acteur doit avoir reçu et ce que contient chaque contexte à la fin. La durée de vie d’un contexte transitoire, `transforms`, et les écritures faites par une personne qui termine une tâche sont fixées par `sdk/typescript/tests/contexts_service_levels.test.ts`.

Ce que ce niveau ne fait pas : la `visibility` au-delà du workflow et les `access_rights` sur des ressources externes restent descriptifs. Un moteur de ce niveau contrôle ce qu’il remet à un acteur ; il ne peut pas contrôler ce qu’un acteur atteint par d’autres moyens.

## 23. Niveaux de service

Une activité ou un workflow peut porter un **niveau de service** (`sla`) : le temps que le travail devrait prendre et le temps maximal qu’il peut prendre. La `max_duration` d’un contrat de résultat (11.4) borne une tentative et l’interrompt. Un niveau de service porte sur la promesse faite à celui qui attend : il compte tout, attentes et nouvelles tentatives comprises, et il se contente le plus souvent d’observer.

### 23.1 Termes

| Propriété | Signification |
|---|---|
| `target_time` | Une durée (13.5). Au-delà, le travail est en retard par rapport à sa cible |
| `max_time` | Une durée. Au-delà, le niveau de service n’est pas respecté |
| `escalation_policy.warning_threshold` | Une durée qui remplace `target_time` comme seuil d’avertissement |
| `escalation_policy.warning_action` | Portée par l’avertissement. Sa signification relève de l’hôte |
| `escalation_policy.breach_action` | `record`, par défaut, ou `fail` (23.3). Toute autre valeur est portée par l’enregistrement et traitée comme `record` |
| `escalation_policy.notify_roles` | Les rôles à prévenir, portés par les enregistrements. Les prévenir est le travail de l’hôte |
| `name` | Porté par les enregistrements |

### 23.2 Ce qui est mesuré, et quand

Pour une activité, le temps court à partir du moment où un jeton l’atteint jusqu’à ce que son résultat soit accepté : chaque tentative, les délais entre les tentatives, et toute attente d’une personne. Pour un workflow, le temps court à partir de `run.started`.

Le moteur compare le temps écoulé au niveau de service :

- lorsque le résultat d’une activité est accepté, avant qu’une nouvelle tentative ne soit planifiée, et de nouveau une fois écoulé le délai précédant cette tentative ;
- lorsque l’exécution se termine, avant que `run.completed` ou `run.failed` ne soit enregistré ;
- lorsque l’hôte lui demande de vérifier le travail en attente. Un hôte d’exécutions qui attendent DOIT le demander selon un calendrier, de la même manière qu’il laisse expirer les attentes d’événements (18.3).

Au-delà du seuil d’avertissement et en deçà de `max_time`, le moteur journalise `sla.warning` une fois, avec `scope` (`activity` ou `workflow`), `elapsed_ms`, le `threshold` et, lorsqu’ils sont donnés, le `name`, l’`action` d’avertissement et `notify_roles`. Au-delà de `max_time`, il journalise `sla.breached` une fois, avec `scope`, `elapsed_ms`, `max_time`, l’`action` et, lorsqu’ils sont donnés, `name` et `notify_roles`. Chacun est enregistré une fois par passage d’un jeton sur une activité, et une fois par exécution.

### 23.3 Non-respect

Un travail terminé en retard reste valable. Le moteur NE DOIT PAS annuler ni rejeter un résultat accepté parce qu’il est arrivé après `max_time`, quelle que soit l’action en cas de non-respect : le non-respect est enregistré et l’exécution continue.

Avec `breach_action: fail`, on cesse d’attendre un travail qui n’est *pas* terminé :

- une activité qui a dépassé son `max_time` ne fait pas l’objet d’une nouvelle tentative : elle échoue avec `SLA_BREACH` ;
- un jeton qui attend à une activité ayant dépassé son `max_time` échoue avec `SLA_BREACH` lorsque l’hôte vérifie ;
- une exécution qui a dépassé le `max_time` de son workflow et qui est encore en cours ou en attente échoue lorsque l’hôte vérifie : l’un de ses jetons inachevés échoue avec `SLA_BREACH`, et l’exécution se termine comme toute exécution ayant un jeton en échec (5.7).

`SLA_BREACH` ne donne jamais lieu à une nouvelle tentative.

### 23.4 Ce qu’un niveau de service n’est pas

Les `metrics` d’un niveau de service désignent des cibles pour des mesures (section 21). Elles sont ici informatives : un moteur ne les évalue pas. Les avertissements et les non-respects sont comptés par les mesures `workflow.sla_warnings` et `workflow.sla_breaches`.

### 23.5 Conformité

Le niveau `service_levels` a des cas d’exécution (annexe A) qui s’exécutent sur une horloge : les acteurs prennent un temps scripté, et le cas avance l’horloge et demande au moteur de vérifier ce qui est en attente. La tâche d’une personne qui dépasse son niveau de service est fixée par `sdk/typescript/tests/contexts_service_levels.test.ts`.

## 24. Sous-workflows

Un workflow peut accomplir l’une de ses étapes en exécutant un autre workflow. L’étape est une activité comme une autre : elle reçoit des données, elle renvoie un résultat, le résultat est soumis au contrat et à la vérification de l’activité, et elle peut échouer, faire l’objet de nouvelles tentatives, attendre et être annulée. Ce qui l’accomplit est une **exécution enfant** du workflow appelé, avec son propre identifiant d’exécution et son propre journal, reliée à l’**exécution parente** dans les deux journaux.

### 24.1 Appeler un workflow

Une activité qui a `is_expandable: true` et un `expansion_workflow_id` est une **activité d’appel**. Elle est accomplie par une exécution enfant du workflow que désigne `expansion_workflow_id`, quel que soit son `actor_type` : un acteur que le déploiement enregistre pour un type d’acteur ne la remplace pas, et ses `a2a`, `tools` et `programs` ne sont pas utilisés. Une activité qui a `is_expandable: true` et pas d’`expansion_workflow_id` ne désigne aucun workflow ; elle est accomplie par son acteur, comme auparavant.

Une activité PEUT porter `subworkflow` :

| Champ | Signification |
|---|---|
| `input` | Un objet. Chaque propriété est une propriété de l’entrée de l’exécution enfant, et sa valeur un chemin (6.1) dans les données du jeton parent. Un chemin qui ne se résout en rien ne donne aucune propriété. En son absence : voir 24.2 |
| `output` | Un objet. Chaque propriété est une propriété du résultat de l’activité, et sa valeur un chemin dans la sortie de l’exécution enfant (24.3). Un chemin qui ne se résout en rien ne donne aucune propriété. En son absence, le résultat est la sortie de l’exécution enfant |

**D’où vient le workflow appelé.** Un moteur reçoit les workflows qu’il peut appeler : les moteurs de référence les reçoivent dans l’option `subworkflows.workflows`, et un hôte (section 19) donne à chaque exécution les workflows enregistrés auprès de lui. Une exécution enfant n’est démarrée qu’à partir d’un workflow ainsi donné ; un moteur NE DOIT PAS en récupérer un ailleurs. Si le workflow désigné n’en fait pas partie, la tentative échoue avec le code d’erreur `SUBWORKFLOW_NOT_FOUND`, et aucune exécution enfant n’est démarrée.

**Profondeur.** Une exécution qu’un hôte ou un appelant démarre a la profondeur 0 ; une exécution enfant a la profondeur de son parent plus un. Un moteur a une **limite de profondeur**, 8 sauf si le déploiement en fixe une autre (`subworkflows.max_depth`). Une tentative qui démarrerait une exécution enfant au-delà de la limite échoue avec `SUBWORKFLOW_DEPTH_EXCEEDED`, et aucune exécution enfant n’est démarrée. Un workflow PEUT s’appeler lui-même ; la limite borne la profondeur atteinte.

`SUBWORKFLOW_NOT_FOUND` et `SUBWORKFLOW_DEPTH_EXCEEDED` ne donnent jamais lieu à une nouvelle tentative.

### 24.2 Démarrer l’exécution enfant

Chaque tentative d’une activité d’appel (11.3) démarre une nouvelle exécution enfant, sauf une tentative qui reprend le résultat d’une exécution enfant qui a attendu (24.4).

- **Entrée.** Avec `subworkflow.input`, l’entrée de l’enfant est l’objet qu’il définit. Sans lui, l’enfant reçoit les données que recevrait l’activité : les données du jeton parent, sans les propriétés dont le nom commence par `_` et sans les enregistrements du moteur `activities` et `decisions` (5.2, 5.5.3).
- **Version.** L’exécution enfant démarre sur la version du workflow appelé sur laquelle démarrerait une nouvelle exécution de celui-ci auprès de cet hôte (25.1 : la plus récente enregistrée, ou celle que l’hôte épingle), et y est liée comme toute exécution : elle est restaurée, reprise et prise en charge sur cette version, quelle que soit la version enregistrée après son démarrage.
- **Identité.** L’exécution enfant a un nouvel identifiant d’exécution. Son `run.started` porte, outre ce qu’énumère 9.3, `depth` et `parent` : le `run_id` du parent, son `workflow_id`, le `node_id` de l’activité d’appel, le `token_id`, l’`attempt`, le `seq` de l’`activity.started` de la tentative dans le journal du parent, et `root_run_id`, l’exécution de profondeur 0 au-dessus d’elle.
- **Enregistrement dans le parent.** Entre l’`activity.started` de la tentative et l’événement qui y met fin, le parent enregistre `subworkflow.started` (24.7).
- **Contextes.** Les contextes du parent (section 22) ne sont pas partagés avec l’enfant, et les contextes que reçoit l’activité d’appel ne sont pas transmis : l’enfant a les contextes que déclare son propre workflow.
- **Déploiement.** L’enfant s’exécute sous le déploiement du parent : les mêmes acteurs, fournisseurs de modèles, outils et leurs permissions, le même mode de contenu (9.4), le même stockage de journal, la même destination des événements métier, la même base de connaissances, la même horloge et le même réglage de simulation, et les mêmes workflows à appeler. Chaque exécution garde son propre journal, numéroté à partir de 1.
- **Autorisation.** Sous une politique d’autorisation (section 30), démarrer une exécution enfant fait partie de l’accomplissement de l’activité d’appel : l’activité d’appel fait l’objet d’une décision `perform_activity`, et l’exécution enfant ne fait pas l’objet d’une décision `start_run`. Chaque activité de l’enfant fait ensuite l’objet d’une décision comme dans toute exécution, et le `run.started` de l’enfant nomme le principal qui a démarré l’exécution de profondeur 0 (30.4). L’AEP 0003 consigne cette décision.

*Figure 24-1 (informative). Ce que décide la politique d’autorisation lorsqu’une exécution appelle un workflow.*

```mermaid
sequenceDiagram
    autonumber
    actor Ana as Ana (starts the claim)
    participant P as Parent run "Claim"
    participant Pol as Policy (30)
    participant C as Child run "Approval"
    Ana->>P: start the run
    P->>Pol: start_run, principal ana
    Pol-->>P: allow
    P->>Pol: perform_activity "Approve" (the call activity)
    Pol-->>P: allow
    P->>C: start the child run (no start_run decision)
    Note over C: run.started names principal ana, the starter of the root
    C->>Pol: perform_activity, complete_task, approve for each of its activities
    Pol-->>C: allow or deny, with separation of duties over parent and child
    C-->>P: the child's outcome
```

### 24.3 Achèvement et échec

Une exécution enfant s’exécute jusqu’à ce qu’elle atteigne une issue (5.7) ou qu’elle attende (24.4).

**Sortie.** La sortie d’une exécution enfant qui s’est terminée avec succès est constituée des données de ses jetons `completed`, fusionnées dans l’ordre de création des jetons, sans les propriétés dont le nom commence par `_` et sans `activities` ni `decisions` : la sortie que définit 28.8. Avec `subworkflow.output`, elle est transformée comme l’indique 24.1.

**Réussie.** Le parent enregistre `subworkflow.completed`. Le résultat de la tentative est `{"output": <the outcome>}` et, à partir de là, c’est le résultat d’un acteur comme un autre : le contrat de résultat est vérifié, puis la vérification (11.3) ; un résultat accepté est fusionné dans les données du jeton (5.2), et enregistré sous `activities.<id>.output`. Une activité d’appel n’est jamais réexécutée avec un retour après un résultat rejeté (7.4, 11.3), quel que soit son `actor_type` : un workflow ne prend pas de retour. Avec `on_violation: "escalate_human"`, un résultat rejeté est remis à une personne comme l’indique 11.5.

**En échec.** Lorsque l’exécution enfant échoue, le parent enregistre `subworkflow.failed` et la tentative échoue avec le code d’erreur `SUBWORKFLOW_FAILED`, dont le message nomme le workflow appelé et reprend le message du premier échec de l’enfant.

La **cause** de l’échec est le code du premier échec de l’enfant. Lorsque cet échec est lui-même un `SUBWORKFLOW_FAILED`, la cause est celle qu’il porte, de sorte que la cause est toujours le code du premier échec au niveau le plus profond. Le moteur enregistre la cause comme `error.cause` dans `subworkflow.failed` (lorsqu’elle diffère de `error.code`), dans l’`activity.failed` de l’activité d’appel, et dans `token.failed` lorsque le jeton échoue.

- Lorsque la cause est un code permanent (10.1), ou un code qu’énumère le `non_retryable_errors` de l’activité d’appel, le même échec se produirait à chaque tentative : la tentative n’est pas renouvelable (`retryable: false`), l’activité échoue immédiatement, et aucune autre exécution enfant n’est démarrée.
- Sinon, `SUBWORKFLOW_FAILED` fait l’objet de nouvelles tentatives selon la politique de nouvelles tentatives de l’activité (10.1), comme toute erreur qui n’est pas exclue. Chaque nouvel essai est une nouvelle tentative, qui démarre une **nouvelle exécution enfant** avec un nouvel identifiant d’exécution.

L’exécution enfant en échec reste enregistrée. La compensation d’un enfant (13.6) lui est propre : il compense ce qu’il a terminé avant d’enregistrer `run.failed`, et le parent compense l’activité d’appel, si l’activité désigne un gestionnaire, comme toute autre. L’AEP 0004 consigne cette règle et la stratégie de son évolution.

*Figure 24-2 (informative). Si une exécution enfant en échec est démarrée à nouveau.*

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>activity.retry_scheduled<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

Les totaux d’un parent (`run.completed`, `run.failed` : jetons, coût, étapes) ne comptent que son propre travail. Ceux d’un enfant figurent dans son propre journal.

### 24.4 Attente

Une exécution enfant qui attend (5.6, 18.3, 28.6) laisse le jeton du parent en attente.

- La tentative se termine sans résultat, avec `token.waiting` à la place de `activity.completed` ou `activity.failed`, comme l’indique 28.6, avec `reason: "subworkflow"`, le `run_id` et le `workflow_id` de l’enfant, et `waiting_for` : `human` lorsque l’enfant attend une personne, `event` sinon.
- Le statut du parent suit 5.7, un jeton qui attend un enfant comptant comme attendant ce que l’enfant attend : le parent est `waiting_human` lorsque l’un des enfants qu’il attend attend une personne.
- Le parent est l’exécution que connaît un hôte. Chaque opération qu’un hôte effectue sur le parent atteint les exécutions enfants qu’il attend : un événement métier remis au parent leur est remis (18.3), chaque exécution ignorant un identifiant d’événement qu’elle a déjà accepté ; la tâche d’une personne dans une exécution enfant est terminée par l’intermédiaire du parent, désignée par l’identifiant d’exécution de l’enfant et l’identifiant du jeton, et un agent d’une exécution enfant qui demande une saisie (28.6) reçoit sa réponse par l’intermédiaire du parent ; la prochaine échéance du parent est la plus proche entre la sienne et les leurs ; laisser passer le temps, et vérifier les niveaux de service (23.2), agissent aussi sur eux. Une remise renvoie le nombre de jetons qu’elle a libérés dans le parent et dans ses enfants.
- Lorsqu’une exécution enfant qui a été relancée atteint une issue, le parent enregistre `token.resumed` avec `reason: "subworkflow"`, le `run_id` de l’enfant et son `status`, et accomplit à nouveau l’activité à partir d’un nouvel `activity.started`. Cette tentative ne démarre aucune exécution enfant : elle reprend le résultat de l’enfant qui a attendu, comme l’indique 24.3. Lorsque l’enfant attend à nouveau, le jeton du parent reste en attente.

### 24.5 Annulation

Annuler une exécution parente (5.8) annule d’abord chaque exécution enfant qu’elle attend, ce qui enregistre `run.cancelled` avec la raison `parent_cancelled` et compense comme l’indique 5.8 ; le parent enregistre `subworkflow.cancelled`. Lorsqu’un jeton qui attend une exécution enfant est retiré ou mis en échec pour une autre raison (13.3, 23.3), l’exécution enfant est annulée de la même manière avec la raison `parent_failed`. Une exécution enfant n’est pas annulée isolément : un hôte annule l’exécution de profondeur 0, et un parcours qui prend fin annule ses exécutions (19.5) et donc leurs enfants.

### 24.6 Simulation

Lorsqu’une exécution est simulée (l’option de référence `simulate`), ses exécutions enfants le sont aussi : une exécution enfant s’exécute en simulation, son `run.started` l’indique, et les résultats scriptés qu’un déploiement donne pour des activités par leur nom (`simulated_outputs`) s’appliquent également aux activités des exécutions enfants. Un script donné pour le nom même de l’activité d’appel n’est pas utilisé : l’activité est accomplie par son exécution enfant.

### 24.7 Enregistrement

| Événement, dans le journal du parent | `data` |
|---|---|
| `subworkflow.started` | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `depth` de l’enfant, et `input` selon le mode de contenu |
| `subworkflow.completed` | `run_id`, `workflow_id`, `duration_ms` de l’exécution enfant, et `output`, le résultat après transformation, selon le mode de contenu |
| `subworkflow.failed` | `run_id`, `workflow_id`, et `error` : le `message` et le `code` du premier jeton en échec de l’enfant |
| `subworkflow.cancelled` | `run_id`, `workflow_id`, `reason` |

Chacun porte le `token_id`, le `node_id` et l’`attempt` de l’activité d’appel. Le journal propre d’une exécution enfant est un journal comme un autre (section 9) ; son `run.started` porte `parent` et `depth` (24.2).

Le **résultat d’une exécution** énumère ses exécutions enfants et les leurs, dans l’ordre de leur démarrage, chacune avec `run_id`, `parent_run_id`, `workflow_id`, `workflow_name`, `node_id`, `token_id`, `attempt`, `depth`, `status`, `started_at` et, une fois qu’elle a une issue, `ended_at`. Les moteurs de référence le fournissent sous la forme `getSubworkflowRuns()` et `subworkflow_runs()`, et dans le `result()` Python sous la forme `subworkflow_runs`.

Ce qui lit l’enregistrement voit ceci :

| Lecteur | Ce qu’il voit |
|---|---|
| Expliquer une exécution (14) | La recette du parent montre chaque tentative d’une activité d’appel avec l’exécution enfant qu’elle a démarrée, par identifiant d’exécution, et la façon dont elle s’est terminée. Une exécution enfant est expliquée par sa propre recette, à partir de son propre journal et du workflow qu’elle a exécuté |
| Rejeu contrefactuel (20) | Le résultat d’une activité d’appel est repris du journal de référence, comme celui d’une application (20.1). Aucune exécution enfant n’est démarrée : un rejeu n’a pas d’effets de bord |
| Mesures (21) | Une exécution enfant est une exécution du workflow appelé et compte dans les mesures de ce workflow ; l’activité d’appel compte dans celles du parent, comme toute activité. L’attente d’un enfant par le parent n’est pas une attente d’une personne : `token.resumed` de raison `subworkflow` ne porte pas de `waited_ms` |
| Parcours (19) | Une exécution enfant d’une exécution démarrée pour une instance de parcours appartient à cette instance : les `runs` de l’instance la mentionnent avec `parent_run_id`, et l’hôte enregistre pour elle `journey.run_started` et `journey.run_ended`, avec `parent_run_id`, comme il les enregistre pour le parent, avant le `journey.run_ended` du parent lui-même. Ses activités et ses appels d’outils réalisent des points de contact (19.8) ; les événements métier qu’elle publie sont acceptés lorsque le parent se stabilise (19.5) ; un workflow qu’appellent les workflows du parcours est l’un des workflows du parcours pour déterminer quels événements le concernent. L’échec d’un enfant ne bloque pas le parcours ; celui du parent, si |
| Télémétrie (26) | Une exécution enfant est une trace à part entière, dont le span d’exécution est relié au span de tentative du parent (26.2) |
| Preuves (32) | Une exécution enfant est une exécution, citée par son propre identifiant d’exécution ; un rapport qui couvre le workflow appelé couvre ses exécutions enfants |

### 24.8 Durabilité

L’état d’un parent (10.3) contient l’état de chaque exécution enfant qu’il attend, de sorte que le parent et ses enfants sont sauvegardés, restaurés et pris en charge ensemble. Une exécution enfant n’est jamais restaurée, sauvegardée ni prise en charge isolément.

Le `metadata.subworkflows` du point de reprise contient, lorsque l’exécution en a : `depth` ; `parent`, comme en 24.2, pour un enfant ; `runs`, la liste de 24.7 pour les propres enfants de l’exécution et leurs descendants ; `live`, pour chaque exécution enfant que l’exécution attend ou dont elle n’a pas encore repris le résultat, `{run_id, workflow_id, state}` avec l’état propre de cet enfant ; et `performed`, pour chaque activité terminée avec un principal (30.6) dans une exécution enfant qui a pris fin, à quelque profondeur que ce soit, `{run_id, activity_id, activity_name, principal_ids}`. Les implémentations qui partagent un stockage (29.5) DOIVENT écrire cette forme.

- **Répertoire d’exécution (19.10).** `runtime.json` ne contient que des exécutions de profondeur 0, chacune avec ses enfants à l’intérieur. Le journal de chaque exécution enfant est un fichier de `journals/` sous son propre identifiant d’exécution. À la reprise, une exécution enfant est poursuivie avec son parent, son journal continuant au `seq` suivant de son propre journal avec `run.resumed` ; la version du workflow qu’exécute chaque enfant (le `workflow_version` de son état) doit être enregistrée, faute de quoi l’hôte refuse de démarrer.
- **Stockage partagé (29).** Une exécution enfant appartient à la partition de son exécution de profondeur 0 : un enfant d’une exécution démarrée pour une instance de parcours se trouve dans la partition du sujet, un enfant d’une exécution hors de tout parcours dans `run:<root run id>`. Un enfant et son parent ne sont donc jamais dans des partitions différentes, et une seule détention couvre les deux. Le stockage conserve chaque exécution enfant comme une exécution à part entière (dans le stockage PostgreSQL, une ligne de `runs` dans cette partition), de sorte que son journal appartient à une exécution et qu’un lecteur le trouve, mais un hôte ne prend en charge que des exécutions de profondeur 0, chacune avec ses enfants ; il n’adopte jamais un enfant. Les attentes et les échéances qu’un stockage trouve pour une exécution (29.1, point 4) incluent celles de ses enfants. Un hôte à qui l’on demande de terminer une tâche d’une exécution enfant détient la partition que le stockage indique pour cette exécution.

### 24.9 Hors du champ

Appeler un workflow sur un autre hôte ou par A2A en tant qu’exécution enfant (un agent A2A qui est un workflow est un acteur, section 28) ; transmettre des données à un enfant après son démarrage, autrement que par des événements métier ; un enfant qui survit à son parent ; exécuter un enfant d’une version de workflow avec un parent qui en a enregistré une autre ; compenser les activités d’une exécution enfant terminée lorsque le parent échoue ensuite (le parent compense l’activité d’appel par son gestionnaire).

### 24.10 Conformité

Le niveau `subworkflows` a des cas d’exécution (annexe A) dont le workflow appelle les autres `workflows` du cas, avec des acteurs scriptés pour les activités de tous, et des attentes sur le journal du parent et sur celui de chaque exécution enfant. Une exécution restaurée avec un enfant qui attend, sur un répertoire d’exécution et sur un stockage PostgreSQL, est fixée par `sdk/typescript/tests/subworkflow.test.ts` et `sdk/python/tests/test_subworkflow.py`.

## 25. Modifier un workflow pendant que des exécutions sont en cours

Une exécution qui attend une personne, un événement métier ou une échéance peut durer des semaines, et un parcours (section 19) des mois. Son workflow change entre-temps : une étape est ajoutée, une relecture est automatisée, une attente est remplacée. Cette section fixe ce qui arrive aux exécutions en cours lorsqu’une nouvelle version de leur workflow est enregistrée, comment un opérateur fait passer une exécution d’une version à une autre, et comment deux versions sont comparées pour savoir quelles exécutions peuvent passer de l’une à l’autre.

La règle est que **rien ne bouge de soi-même**. Une exécution conserve la version sur laquelle elle a démarré jusqu’à ce qu’une migration, demandée explicitement et vérifiée intégralement, la déplace.

### 25.1 Versions et épinglage

Un workflow est identifié par son `id` ; sa `version` (8.1) est une version sémantique. Deux documents ayant le même `id` et la même `version` sont le même workflow : une version sur laquelle des exécutions ont démarré NE DEVRAIT PAS être modifiée, puisque la modifier modifie les exécutions en cours.

Une exécution est liée à la version sur laquelle elle a démarré. `run.started` l’enregistre sous `workflow_version` (9.3) et l’état de l’exécution (10.3) la porte. Un moteur DOIT exécuter chaque étape d’une exécution selon le document de cette version, jusqu’à ce qu’une migration (25.3) fasse passer l’exécution à une autre.

Un hôte PEUT avoir plusieurs versions d’un même workflow enregistrées à la fois. Il DOIT :

- démarrer une nouvelle exécution sur la version enregistrée **la plus récente**, selon l’ordre des versions sémantiques, sauf si l’appelant désigne une version, ou si l’hôte est configuré pour **épingler** le workflow à une version, sur laquelle démarrent alors les nouvelles exécutions. Cela vaut pour les exécutions qu’un appelant démarre, celles que démarre le déclencheur ou l’étape d’un parcours (19.2, 19.3), celles que démarre un événement métier (18.4) et les exécutions enfants (24.2) ;
- maintenir chaque exécution en cours sur sa propre version lorsqu’une autre version est enregistrée, ainsi qu’après le redémarrage de l’hôte (19.10) ou la prise en charge de l’exécution par un autre hôte (29.2) ;
- conserver chaque version sur laquelle se trouve une exécution qui n’a pas pris fin. Un répertoire d’exécution (19.10) conserve chaque version d’un workflow dans son propre fichier, `definitions/workflow-<id>@<version>.json` ; un stockage partagé conserve chaque version dans sa propre ligne de `definitions` (29.4). Enregistrer une version n’en supprime pas une autre. Une version sur laquelle ne se trouve aucune exécution PEUT être supprimée.

Un hôte DOIT refuser de démarrer sur un état sauvegardé ou un stockage qui conserve une exécution non encore terminée sur une version qu’il n’a pas enregistrée, en nommant l’exécution, le workflow et la version, et ne rien modifier (19.10, 29.2). Sur un stockage partagé, il DOIT refuser, sans rien conserver, une opération qui chargerait une telle exécution.

Un parcours désigne les workflows par leur `id` (19.1). Les versions n’y changent rien : les exécutions d’un parcours peuvent se trouver sur des versions différentes du même workflow.

### 25.2 Exécutions au repos

Un jeton est **au repos** lorsqu’il attend quelque chose d’extérieur au moteur :

| Le jeton | attend | `wait` |
|---|---|---|
| est `waiting` pour un événement métier (18.3) | l’événement, ou son échéance | `event` |
| est `waiting` pour la saisie d’un agent (28.6) | la saisie | `agent` |
| est `waiting` pour une autre raison : la tâche d’une personne (5.6), ou un résultat soumis par escalade à une personne (11.5) | une personne | `human` |
| est `active` à un événement de minuterie dont l’heure d’échéance est fixée (13.5) | le temps | `timer` |
| est `joining` (13.2) | les autres branches de la jonction | `join` |

Tout autre jeton `active` est **au milieu d’un travail** : une activité en cours, ou un nœud que le moteur s’apprête à traiter. Un jeton qui est `completed`, `joined`, `failed` ou `cancelled` a pris fin. Une exécution est au repos lorsqu’elle n’a pas pris fin (5.7) et que chacun de ses jetons est au repos ou a pris fin. Seule une exécution au repos peut être migrée : un travail en cours n’est jamais déplacé.

### 25.3 Migration

Une **migration** fait passer une exécution au repos de la version sur laquelle elle se trouve à une autre version du même workflow, comme le dit un **plan** :

| Champ | Signification |
|---|---|
| `to_version` | La version de destination. Par défaut : la plus récente enregistrée |
| `from_version` | Facultatif. La version sur laquelle l’exécution doit se trouver |
| `workflow_id` | Facultatif. Le workflow dont l’exécution doit être une exécution |
| `nodes` | Ancien identifiant de nœud → nouvel identifiant de nœud. Un nœud que le plan ne mentionne pas conserve son identifiant : la **correspondance identité** |
| `restart` | Des identifiants d’anciens nœuds. Un jeton au repos à l’un d’eux renonce à ce qu’il attend et repart de zéro au nœud auquel il correspond |
| `data` | Des modifications des données de chaque jeton qui n’a pas pris fin, appliquées dans l’ordre |

Une modification de données (une **affectation**) prend l’une des formes suivantes :

| Forme | Effet |
|---|---|
| `{"set": <path>, "value": <JSON>}` | Donne à la propriété située au chemin (6.1) la valeur indiquée |
| `{"set": <path>, "from": <path>}` | Copie la valeur située au second chemin. Lorsque ce chemin est absent (6.2), l’affectation ne change rien |
| `{"set": <path>, "expression": <condition>}` | Donne à la propriété le résultat, `true` ou `false`, de l’expression de condition (section 6) |
| `{"remove": <path>}` | Supprime la propriété, si elle est présente |

Chacune PEUT avoir `when`, une expression de condition : l’affectation ne s’applique à un jeton que si ses données la satisfont. Chacune voit les données telles que les ont laissées les affectations qui la précèdent. Affecter un chemin crée les objets par lesquels il passe.

**Vérifications.** Avant que quoi que ce soit ne change, un moteur DOIT vérifier l’ensemble du plan par rapport à l’exécution et le refuser si une vérification échoue, en nommant chaque raison, chacune avec un code, et avec le jeton et le nœud lorsqu’elle en concerne un :

| Code | Raison |
|---|---|
| `not_found` | L’hôte n’a pas d’exécution de ce nom |
| `unknown_version` | `to_version` désigne une version que l’hôte n’a pas enregistrée |
| `different_workflow` | Le plan, ou la version de destination, appartient à un autre workflow. Une migration ne change jamais le workflow d’une exécution |
| `wrong_version` | L’exécution ne se trouve pas sur `from_version` |
| `same_version` | L’exécution se trouve déjà sur `to_version` |
| `run_ended` | L’exécution a pris fin |
| `run_in_activity` | Un jeton est au milieu d’un travail (25.2) |
| `child_run_in_flight` | Un jeton attend une exécution enfant (24.4). L’état de l’enfant désigne des nœuds de la version de l’exécution ; l’exécution peut être déplacée une fois que ses exécutions enfants ont pris fin |
| `unknown_source` | `nodes` ou `restart` désigne un nœud que la version de l’exécution n’a pas |
| `unknown_target` | `nodes` fait correspondre un nœud à un nœud que la nouvelle version n’a pas |
| `unmapped_token` | Un jeton au repos se trouve à un nœud que la nouvelle version n’a pas, et le plan ne lui fait correspondre aucun nœud |
| `wait_incompatible` | Un jeton dont l’attente est maintenue attendrait à un nœud où l’attente n’a pas de sens (ci-dessous) |
| `invalid_assignment` | Une affectation n’a aucune des formes ci-dessus, affecte ou supprime une propriété réservée au moteur (un segment quelconque de son chemin commence par `_`, 5.2), ou a une expression ou un `when` qui n’est pas une expression de condition |

Une attente n’est **maintenue** au nœud auquel correspond un jeton que là où elle conserve son sens :

| `wait` | Le nouveau nœud doit être |
|---|---|
| `human` | Une activité accomplie par le même type d’acteur que l’ancien nœud |
| `agent` | Une activité accomplie par le même type d’acteur, par un agent via A2A (28.1) |
| `event` | Un événement de même type (`message` ou `signal`) qui attend plutôt qu’il ne publie, pour un événement de même nom, avec la même clé de corrélation |
| `timer` | Un événement de minuterie |
| `join` | Une jonction de synchronisation (13.2) ayant une arête entrante qui porte l’identifiant de l’arête par laquelle le jeton est arrivé |

Un plan qui ne peut pas maintenir une attente dit ce qui la remplace en mentionnant l’ancien nœud dans `restart` : l’attente est retirée et aucune vérification de ce tableau ne s’applique.

**Application.** Lorsque toutes les vérifications réussissent, le moteur, en une seule modification de l’état de l’exécution :

1. Déplace chaque jeton au repos vers son nouveau nœud. Un jeton dont l’attente est **maintenue** y attend la même chose : la tâche de la même personne, le même événement avec la valeur de corrélation et l’échéance fixées au début de l’attente, la même heure d’échéance. Lorsqu’une échéance passe, la suite est celle du nouveau nœud (son `timeout_edge_id`, 18.3). Un jeton **redémarré** perd ce qu’il attendait et devient `active` à son nouveau nœud, qu’il accomplit ensuite depuis le début. Les jetons qui ont pris fin sont laissés tels quels.
2. Applique les affectations aux données de chaque jeton qui n’a pas pris fin.
3. Enregistre l’état de l’exécution sur la nouvelle version. Le travail terminé avant la migration est compensé, si l’exécution échoue ensuite (13.6), par le gestionnaire du nœud auquel le plan le fait correspondre ; le travail effectué à un nœud que la nouvelle version n’a pas n’est pas compensé.
4. Enregistre `run.migrated` dans le journal de l’exécution, qui continue au `seq` suivant. Aucun `run.resumed` n’est enregistré : l’exécution n’a pas été interrompue.
5. Poursuit l’exécution sur la nouvelle version. Un jeton redémarré est traité immédiatement, dans la même opération ; les attentes maintenues se terminent comme elles l’auraient fait.

Sur un stockage qui gère des opérations (29.1), une migration est une seule opération sur la partition de l’exécution : elle est conservée entière ou pas du tout.

`run.migrated` concerne l’exécution, pas un jeton ou un nœud en particulier. Son `data` :

| Propriété | Contenu |
|---|---|
| `from_version`, `to_version` | Les versions |
| `nodes`, `restart` | Ceux du plan, tels que donnés |
| `tokens` | Pour chaque jeton au repos : `token_id`, `status` avant, `from_node_id`, `from_node_name`, `to_node_id`, `to_node_name`, `wait`, et `outcome`, `kept` ou `restarted` |
| `data_changes` | Pour chaque modification effectuée : `token_id`, `path`, `change` (`set` ou `removed`), et `value` et `previous` lorsqu’il y en a. Les valeurs sont des contenus : le mode de contenu de l’exécution (9.4) s’y applique |
| `completed_work` | Lorsque le plan fait correspondre le nœud d’un travail terminé à un autre nœud : `from_node_id` et `to_node_id` |
| `principal` | Lorsque le déploiement a une section `authorization` : qui a déplacé l’exécution (30.6), le principal de l’hôte lorsque l’hôte n’en a pas été informé |

**Simulation à blanc.** Un moteur DOIT offrir une simulation à blanc : il effectue toutes les vérifications et rapporte ce que ferait la migration (ses refus, ou les jetons, les modifications de données et le statut de l’exécution après elle), sans rien modifier ni rien journaliser.

**Le résultat** d’une migration ou d’une simulation à blanc donne `run_id`, `workflow_id`, `from_version`, `to_version`, `applied` (vrai seulement lorsque l’exécution a été déplacée), `dry_run`, `refusals` (chacun avec `code`, `message`, et `token_id`, `node_id`, `node_name` lorsqu’ils s’appliquent), `tokens` (comme dans `run.migrated`, et avec `outcome: unchanged` les jetons qui ont pris fin), `data_changes`, `completed_work` et `status`, le statut de l’exécution après elle. Les jetons qu’une migration laisse où ils sont, ceux qui ont pris fin et, en cas de refus, tous les jetons, ont `outcome: unchanged`.

### 25.4 Compatibilité

Avant de déplacer des exécutions, un opérateur veut savoir lesquelles peuvent l’être. La comparaison de deux versions donne, pour chaque **position** de l’ancienne version, c’est-à-dire un nœud auquel une exécution peut être au repos avec ce qu’elle y attend (25.2 : une activité accomplie par une personne ou avec `on_violation: escalate_human` attend une personne, une activité accomplie via A2A un agent ; un événement de type message ou signal en attente, un événement ; un événement de minuterie, le temps ; une jonction, ses branches), une classe :

| Classe | Signification |
|---|---|
| `compatible` | Une exécution au repos ici est déplacée comme le dit le plan (la correspondance identité en l’absence de plan) : son attente est maintenue au nœud auquel le plan ou l’identité la fait correspondre, ou le plan l’y redémarre. `to_node_id` et `outcome` disent où et comment |
| `needs_mapping` | En l’état, elle ne peut pas être déplacée, mais la nouvelle version a des nœuds où l’attente conserve son sens : `candidates` les nomme. Un plan qui la fait correspondre à l’un d’eux la rend compatible |
| `impossible` | Aucun nœud de la nouvelle version ne maintient l’attente. Une exécution qui se trouve ici n’est déplacée que sous un plan qui la redémarre |

Une comparaison donne aussi `reason` pour chaque position qui n’est pas compatible, `automatic` (toutes les positions sont compatibles), et les nœuds que la nouvelle version a supprimés (`removed`) et ajoutés (`added`). Une exécution est **migrable** sous un plan lorsque le plan lui serait appliqué sans refus. Comme une exécution n’occupe que certaines positions, une exécution peut être migrable par la correspondance identité alors que d’autres positions de sa version ne sont pas compatibles : une vérification indique, pour chaque exécution non terminée se trouvant sur une autre version que la version de destination, si elle est migrable et, sinon, les refus.

### 25.5 Ce que les autres parties voient d’une exécution migrée

Une exécution migrée reste une seule exécution : un seul `run_id`, un seul journal numéroté à partir de 1 sans interruption, un seul `workflow_id`. Son journal se lit en deux parties, avant et après `run.migrated` ; les événements qui le suivent concernent des nœuds de la nouvelle version.

| Partie | Ce qu’elle voit |
|---|---|
| Parcours (19) | L’exécution reste l’exécution du parcours. Rien n’est enregistré sur le parcours. Les points de contact (19.8) postérieurs à la migration sont réalisés par les activités et les outils de la nouvelle version |
| Rejeu (20) | Une exécution migrée est rejouée face à un seul candidat, normalement la version sur laquelle elle s’est terminée. Ses résultats enregistrés sont appariés par nœud selon les correspondances des migrations : un événement enregistré à un nœud avant une migration compte comme enregistré au nœud auquel le `nodes` de cette migration le fait correspondre, à travers chaque migration ultérieure tour à tour. La migration elle-même n’est pas rejouée. Face à la version sur laquelle elle a démarré, un rejeu n’apparie que ce qui s’est produit avant la migration |
| Mesures (21) | L’exécution compte une seule fois, sous son `workflow_id` : les mesures ne sont pas réparties par version. Son délai total va de `run.started` à sa fin, à travers la migration. Les mesures d’activité restent attachées au nœud auquel chaque tentative a été enregistrée |
| Preuves (32) | Le `workflow_version` de l’énoncé `run` est la version qu’enregistre `run.started`, celle sur laquelle l’exécution a démarré. Outre les sortes de 32.3, la partie `operation` comporte un énoncé de sorte `migration` pour chaque `run.migrated` conservé, avec les faits `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted` et `data_changes` (le nombre de modifications), qui cite ce seul événement. Le `summary` de la partie compte les `migrations`, et les versions de chaque workflow dans `scope` incluent celles vers lesquelles des exécutions ont été déplacées |
| Télémétrie (26) | `run.migrated` est un événement de span du span d’exécution (26.4), ses données sous forme d’attributs `awa.data.*`. L’`awa.workflow.version` du span d’exécution reste la version sur laquelle l’exécution a démarré. Pour chaque jeton redémarré, chaque span de ce jeton encore ouvert se termine à l’heure de `run.migrated`, du plus récemment ouvert au plus ancien, avec un statut non défini ; un span d’attente parmi eux porte `awa.wait.outcome` = `withdrawn`. Les spans des attentes maintenues restent ouverts et se terminent comme ils l’auraient fait |

### 25.6 Interfaces des implémentations de référence

Les deux SDK donnent à un hôte (`AwaRuntime`) `register_workflow` pour chaque version, `workflow_versions`, `get_workflow(id, version)`, `start(..., version)`, l’option `pinned_versions` (identifiant de workflow → version), `migrate(run_id, plan, dry_run)` et `check_migration(workflow_id, from_version, to_version, plan)` ; et, sans hôte, `plan_migration(old, new, state, plan)`, `compare_versions(old, new, plan)` et `as_migrated(journal)`.

La commande `awa migrate` travaille sur un répertoire d’exécution (`--dir`, par défaut `.awa`) ou sur un stockage partagé (`--store <url>` ou `AWA_RUNTIME_STORE`), comme le fait `awa journey`. Un plan est un fichier JSON donné avec `--plan` ; `--to` désigne la version de destination.

| Commande | Effet |
|---|---|
| `awa migrate check <workflow_id> [--from <version>]` | Compare chaque version ayant des exécutions actives à la version de destination, position par position, et énumère les exécutions en indiquant si chacune peut être déplacée |
| `awa migrate plan <run_id>` | Une simulation à blanc. Se termine avec le statut 2 lorsque la migration serait refusée |
| `awa migrate apply <run_id...>` | Déplace les exécutions. Se termine avec le statut 2 lorsque l’une d’elles est refusée |

`awa serve` offre `GET /api/v1/journeys/workflows/{workflow_id}/versions`, `POST /api/v1/journeys/migrations/check` et `POST /api/v1/journeys/runs/{run_id}/migrate[?dry_run=true]`, décrits dans le guide de l’API opérationnelle.

### 25.7 Hors du champ

- Déplacer un travail en cours : une exécution au milieu d’une activité est refusée, et l’opérateur attend qu’elle soit au repos.
- Déplacer une exécution vers un autre workflow, ou une exécution qui a pris fin.
- Migrer à l’enregistrement : un hôte ne migre jamais une exécution de sa propre initiative.
- Les versions des parcours : une instance de parcours suit la définition de parcours enregistrée, comme auparavant.
- Calculer de nouvelles valeurs : les modifications de données copient, affectent et testent des valeurs ; le langage d’expressions n’a pas d’arithmétique.
- Les valeurs des contextes (section 22) sont conservées telles quelles.
- Retirer la tâche d’une personne d’un système de tâches extérieur à l’hôte lorsque son jeton est redémarré : un hôte qui détient de telles tâches DEVRAIT la retirer.

### 25.8 Conformité

Le niveau `versioning` a ses propres cas, dans `spec/conformance/versioning/` (annexe A) : des versions enregistrées auprès d’un hôte, des exécutions amenées au repos par des étapes scriptées, des plans refusés avec leurs raisons ou appliqués, des versions comparées, et des exécutions poursuivies jusqu’à leur fin sur la nouvelle version. Les exécutions sur un stockage partagé, les fichiers du répertoire d’exécution, le rejeu, les mesures, les preuves et la télémétrie des exécutions migrées, la ligne de commande et les routes HTTP sont fixés par `sdk/typescript/tests/migration.test.ts` et `sdk/python/tests/test_migration.py`.

## 26. Télémétrie

Le journal (section 9) et l’historique du parcours (19.4) sont le compte rendu, par AWA, de ce qui s’est passé. Les équipes d’exploitation surveillent OpenTelemetry. Cette section fixe comment l’un devient l’autre, de sorte qu’une exécution ait le même aspect dans un système de traçage quelle que soit l’implémentation qui l’a exécutée, et le même aspect que ses spans aient été envoyés pendant son déroulement ou exportés de son journal par la suite.

La télémétrie est une **projection de l’enregistrement**. Une implémentation de niveau `telemetry` DOIT dériver chaque span, événement de span, attribut et lien des événements du journal et des événements de parcours, et NE DOIT PAS placer sur un span quoi que ce soit que l’enregistrement ne contient pas. Tout ce que le journal omet en raison de son mode de contenu (9.4), la télémétrie l’omet aussi. Les prompts et les messages des modèles ne sont pas journalisés, ils ne sont donc jamais exportés.

AWA suit le protocole OpenTelemetry (OTLP) tel que défini par `opentelemetry-proto` 1.9.0, et les conventions sémantiques pour l’IA générative telles que publiées dans la version 1.45.0 du paquet `@opentelemetry/semantic-conventions` (son point d’entrée `incubating`). Ces conventions sont encore en cours d’élaboration, et ce paquet indique désormais qu’elles se poursuivent dans leur propre dépôt ; AWA utilise les noms ci-dessous tels qu’ils figurent dans la 1.45.0 et n’en changera qu’avec une révision de cette section. Ce qui n’a pas de convention se trouve dans l’espace de noms `awa.`.

### 26.1 Identifiants

Toutes les implémentations produisent les mêmes identifiants pour le même enregistrement. *H(s)* désignant le SHA-256 de la chaîne UTF-8 *s*, écrit en hexadécimal minuscule :

| Identifiant | Valeur |
|---|---|
| Trace d’une exécution | Les 16 premiers octets de *H*(`awa:run:<run_id>`) |
| Span dans la trace d’une exécution | Les 8 premiers octets de *H*(`awa:run:<run_id>:<seq>`), où `seq` est celui de l’**événement clé** du span (26.2) |
| Trace d’une instance de parcours | Les 16 premiers octets de *H*(`awa:journey:<journey_instance_id>`) |
| Span dans la trace d’un parcours | Les 8 premiers octets de *H*(`awa:journey:<journey_instance_id>:<seq>`), avec le `seq` de l’événement de parcours clé |

Si tous les octets sont nuls, le dernier est mis à 1. L’événement clé du span d’exécution est `run.started`, dont le `seq` vaut 1, de sorte que quiconque connaît un identifiant d’exécution peut trouver sa trace et son span racine. Comme les identifiants proviennent de l’enregistrement, un span envoyé une seconde fois a les mêmes identifiants, et un destinataire peut le reconnaître.

### 26.2 Spans d’une exécution

Une exécution est une trace. Ses spans, avec l’événement qui ouvre chacun d’eux (son événement clé, sauf indication contraire du tableau) et l’événement qui le termine :

| Span | Ouvert par | Terminé par | Parent | Nom | Type |
|---|---|---|---|---|---|
| Exécution | `run.started` | `run.completed`, `run.failed` ou `run.cancelled` | aucun | `invoke_workflow <workflow_name>` | interne |
| Tentative | `activity.started` | `activity.completed` ou `activity.failed` du même jeton, du même nœud et de la même tentative ; un événement sans `attempt` termine la dernière tentative ouverte de ce jeton et de ce nœud | Exécution | `invoke_agent <node_name>` pour un `ai_agent`, sinon `activity <node_name>` | interne |
| Appel d’outil | `tool.invoked` | `tool.completed` ou `tool.failed` ayant le même `call_id` | La tentative ouverte du même jeton, du même nœud et de la même tentative, sinon l’exécution | `execute_tool <tool>` | interne |
| Appel de modèle | Commence lorsque son parent commence ; son événement clé est `meta.recorded` de sujet `model_selection` | À l’heure de son événement clé, envoyé lorsque son parent se termine | La tentative ouverte du même jeton, du même nœud et de la même tentative, ou la décision ouverte du même jeton et du même nœud | `chat <model.id>` | client |
| Décision | Le dernier `token.created`, `token.moved` ou `token.joined` du jeton à un nœud de décision du workflow | `decision.evaluated` du même jeton et du même nœud | Exécution | `decision <node_name>` | interne |
| Attente | `token.waiting`, `event.waiting` ou `timer.started` | `token.resumed` ; `event.received` ou `event.timed_out` ; `timer.fired` : du même jeton | La tentative ouverte du même jeton et du même nœud, sinon l’exécution | `wait <node_name>` | interne |

Un span commence à l’heure de l’événement qui l’ouvre et se termine à l’heure de l’événement qui le termine. Les heures sont converties en nanosecondes depuis l’époque Unix ; toute précision inférieure à la milliseconde est ignorée. Lorsqu’un nom requiert `node_name` et que l’événement n’en a pas, `node_id` est utilisé. Déterminer quels nœuds sont des nœuds de décision requiert le workflow, qui est donc fourni à un export.

Un `tool.failed` sans `tool.invoked` qui le précède (un appel refusé avant d’avoir été exécuté, 17.3) est un span d’appel d’outil de durée nulle dont l’événement clé est le `tool.failed`. Un `meta.recorded` de sujet `model_selection` alors qu’aucune tentative ni décision n’est ouverte pour lui, et un événement de fin sans span ouvert à terminer, sont plutôt des événements de span.

Une exécution enfant (section 24) est une trace à part entière. Son span d’exécution porte `awa.run.parent_run_id` et `awa.run.depth` issus de son `run.started`, et est relié au span de la tentative du parent qui l’a démarrée : dans la trace de l’exécution parente, le span dont l’événement clé a le `seq` que donne `parent.seq` (24.2).

Lorsque `token.failed` ou `token.cancelled` est enregistré, il constitue d’abord un événement de span (26.4) ; puis chaque span de ce jeton encore ouvert se termine à son heure, du plus récemment ouvert au plus ancien : avec le statut error et l’`error.message` de l’événement pour `token.failed`, avec un statut non défini pour `token.cancelled`. Lorsque l’exécution se termine, chaque span encore ouvert autre que celui de l’exécution se termine à cette heure, avec un statut non défini, avant que le span d’exécution ne se termine.

### 26.3 Attributs et statut

Chaque span d’une exécution porte `awa.run.id`. Les spans qui concernent un nœud portent aussi `awa.node.id`, `awa.node.name` et `awa.token.id`, ainsi que `awa.attempt` lorsque l’événement clé a une tentative. Les autres sont :

| Span | Attributs |
|---|---|
| Exécution | `gen_ai.operation.name` = `invoke_workflow`, `gen_ai.workflow.name`, `awa.workflow.id`, `awa.workflow.version`, `awa.run.simulated` issu de `simulate` ; issus de l’événement de fin, `awa.run.status` (`completed`, `failed`, `cancelled`), `awa.run.steps`, `awa.run.input_tokens`, `awa.run.output_tokens`, `awa.run.cost`, `awa.run.currency`, `awa.run.cancel_reason` |
| Tentative | `awa.actor.type`, `awa.role.id` ; pour un `ai_agent`, également `gen_ai.operation.name` = `invoke_agent`, `gen_ai.agent.name` (le nom du nœud) et `gen_ai.agent.id` (l’identifiant du nœud) ; en cas d’échec, `error.type` et `awa.error.retryable` |
| Appel d’outil | `gen_ai.operation.name` = `execute_tool`, `gen_ai.tool.name`, `gen_ai.tool.call.id`, `awa.tool.link`, `awa.tool.binding` (le `kind` de la liaison), `awa.tool.invoked` ; issu de l’événement de fin, `awa.tool.status`, et `error.type` en cas d’échec |
| Appel de modèle | `gen_ai.operation.name` = `chat`, `gen_ai.provider.name`, `gen_ai.request.model` et `gen_ai.response.model` (tous deux `model.id` : le journal enregistre le modèle qui a servi), `gen_ai.request.temperature`, `gen_ai.usage.input_tokens` et `gen_ai.usage.output_tokens` (26.5), `awa.model.provider`, `awa.model.requested`, `awa.model.tier`, `awa.model.source` |
| Décision | `awa.decision.method`, `awa.decision.strategy`, `awa.decision.hit_policy`, `awa.decision.edge_id`, `awa.decision.used_default`, `awa.decision.matched_rules` (les indices des règles, un tableau d’entiers), `awa.decision.outputs`, et pour une décision par un modèle `awa.decision.option` et `awa.decision.confidence` |
| Attente | `awa.wait.kind` (`human`, `event`, `timer`), `awa.wait.outcome` (`resumed`, `received`, `timed_out`, `fired`) ; pour une personne, `awa.wait.reason`, `awa.human_task.id`, `awa.wait.waited_ms` ; pour un événement métier, `awa.business_event.name`, `awa.business_event.correlation_key`, `awa.business_event.due_at` et, à la réception, `awa.business_event.id` et `awa.business_event.source` ; pour une minuterie, `awa.timer.duration`, `awa.timer.due_at` |

Un attribut dont l’enregistrement ne contient pas la valeur est absent. `gen_ai.provider.name` est l’identifiant de fournisseur de 12.4, sauf que `google` devient `gcp.gemini`, la valeur que les conventions donnent à l’API Gemini. `error.type` est le `code` de l’erreur, ou `_OTHER` lorsqu’elle n’en a pas. `awa.decision.outputs` contient les sorties en JSON canonique (9.4), ce qui vaut aussi pour toute autre valeur qui n’est ni une chaîne, ni un nombre, ni un booléen. Un nombre sans partie fractionnaire est un attribut entier ; tout autre nombre est un double.

| Span | Statut ok | Statut error, avec cette description | Sinon |
|---|---|---|---|
| Exécution | `run.completed` | `run.failed` : le `message` de sa première erreur | non défini |
| Tentative | `activity.completed` | `activity.failed` : `error.message` | non défini |
| Appel d’outil | `tool.completed` | `tool.failed` : `error.message` | non défini |
| Appel de modèle | toujours : le modèle a servi | | |
| Décision | une méthode autre que `none` | méthode `none` : `conflict`, ou `no decision` | |
| Attente | `token.resumed`, `event.received`, `timer.fired` | | non défini (`event.timed_out`) |

Le statut ok signifie que l’enregistrement indique que le travail a réussi ; ce n’est pas l’absence d’erreur.

### 26.4 Événements de span

Chaque événement du journal qui n’ouvre ni ne termine un span est un événement de span, nommé d’après son `type`, à son heure. Il en va de même de `token.created`, `token.moved` et `token.joined`, y compris lorsqu’ils ouvrent une décision. Son span est le span encore ouvert le plus récemment ouvert, autre qu’un appel d’outil, dont le jeton et le nœud sont ceux de l’événement et dont la tentative, lorsque tous deux en ont une, est celle de l’événement ; à défaut, le span d’exécution. Les événements enregistrés alors qu’aucun span d’exécution n’est ouvert ne sont pas exportés.

Un événement de span porte `awa.journal.seq`, `awa.journal.level`, ainsi que `awa.token.id`, `awa.node.id`, `awa.node.name` et `awa.attempt` lorsque l’événement les possède. Chaque propriété du `data` de l’événement devient `awa.data.<property>` selon les règles de 26.3, à l’exception d’une valeur nulle et, sauf si le déploiement l’accepte expressément, des propriétés de contenu de 26.6.

Une implémentation NE DOIT PAS écarter elle-même des événements de span. Un destinataire peut limiter le nombre d’événements par span ; le journal les conserve tous.

### 26.5 Appels de modèles et tokens

Le journal enregistre un appel de modèle lorsque l’appel est terminé : `meta.recorded` de sujet `model_selection` nomme le modèle qui a servi, et la consommation de jetons de modèle arrive avec le résultat. Un span d’appel de modèle commence donc lorsque sa tentative ou sa décision commence et se termine lorsque le modèle est enregistré, et sa consommation est le `usage` de l’`activity.completed` qui termine la tentative, ou le `model.usage` du `decision.evaluated`, attribué au dernier appel de modèle de ce parent. Une tentative rejetée n’a aucune consommation enregistrée, et son span d’appel de modèle n’en a pas non plus. Les totaux de l’exécution sont `awa.run.input_tokens` et `awa.run.output_tokens`, et non les attributs de consommation des conventions, de sorte qu’un système qui additionne la consommation sur les spans compte chaque token une seule fois.

### 26.6 Contenus

Les entrées, les sorties, les entrées de décision, les arguments et résultats d’outils, les données d’événements métier et le sujet d’un parcours peuvent être sensibles. Ils ne figurent sur les spans que si le déploiement l’accepte expressément, et alors uniquement tels que le journal les contient : la valeur lorsque le mode de contenu est `full`, l’empreinte lorsqu’il est `hash`, rien lorsqu’il est `none` (9.4). Sans acceptation expresse, une implémentation NE DOIT PAS les exporter.

| Attribut | Source |
|---|---|
| `awa.run.input` | `input` de `run.started` |
| `awa.input`, `awa.output` | `input` de `activity.started` ; `output` de `activity.completed` |
| `awa.decision.inputs` | `inputs` de `decision.evaluated` |
| `gen_ai.tool.call.arguments`, `gen_ai.tool.call.result` | `arguments` de `tool.invoked` ; `result` de `tool.completed` |
| `awa.business_event.data`, `awa.business_event.correlation_value` | `data` de `event.received` ; `correlation_value` de `event.waiting` |
| `awa.journey.subject_key` | `subject_key` de `journey.started` |

En tant qu’attributs d’événements de span, les propriétés de contenu sont `input`, `inputs`, `output`, `arguments`, `result`, `rejected_output`, `data`, `correlation_value` et `subject_key`. Chaque valeur est du JSON canonique.

### 26.7 Parcours

Une instance de parcours est une trace :

| Span | Ouvert par | Terminé par | Parent | Nom |
|---|---|---|---|---|
| Parcours | `journey.started` | `journey.completed` ou `journey.abandoned` | aucun | `journey <journey_name>` |
| Étape | `journey.stage_entered` | `journey.stage_completed` de cette étape ; ou le `journey.stage_entered` suivant, ou la fin du parcours, avec un statut non défini | Parcours | `stage <stage_name>` |
| Exécution | `journey.run_started` | `journey.run_ended` ayant le même `run_id` | L’étape ouverte ayant le `stage_id` de l’événement, sinon le parcours | `run <workflow_name>` |

Chaque span d’exécution est **relié** à la trace propre de l’exécution : aux identifiants de trace et de span du span d’exécution de cette exécution (26.1). C’est ainsi qu’un système de traçage passe du parcours d’un client à chaque étape de chaque exécution effectuée pour lui, comme le fait `run_id` dans l’enregistrement (19.4). Chaque span porte `awa.journey.instance_id`. Le span de parcours porte `awa.journey.id`, `awa.journey.name`, `awa.journey.subject` et, à sa fin, `awa.journey.status` et `awa.journey.reason` ; il est ok lorsque le parcours est terminé avec succès et non défini lorsqu’il est abandonné. Un span d’étape porte `awa.journey.stage.id`, `awa.journey.stage.name` et `awa.journey.stage.outcome` (`completed` ou `left`), et est ok lorsque l’étape est terminée. Un span d’exécution porte `awa.run.id`, `awa.workflow.id`, `awa.workflow.name`, `awa.journey.stage.id`, `awa.business_event.id` pour l’événement qui l’a causée, et `awa.run.status` ; il est ok lorsque l’exécution s’est terminée avec succès, en erreur décrite par l’`error` de l’exécution lorsqu’elle a échoué, et non défini sinon. Tous les spans sont internes.

Les autres événements de parcours sont des événements de span, avec `awa.journey.seq` à la place de `awa.journal.seq`, sur le span d’exécution ouvert de leur `run_id`, sinon sur le span d’étape ouvert de leur `stage_id`, sinon sur le span de parcours.

Lorsque des hôtes partagent un stockage (section 29), l’hôte dont l’opération est conservée envoie les spans des événements de parcours que cette opération a ajoutés, et seulement ceux-là : les événements qu’un autre hôte a ajoutés avant lui reviennent à cet hôte. Comme les identifiants sont dérivés de l’instance de parcours, un span est le même quel que soit l’hôte qui l’envoie.

### 26.8 Enregistrements inachevés

Un span qui ne s’est pas terminé n’est pas envoyé tant qu’une exécution ou un parcours se poursuit : les spans partent lorsqu’ils se terminent, et une exécution qui attend pendant des jours envoie son span d’exécution lorsqu’elle se termine. Un export d’un enregistrement qui s’arrête avant que ses spans ne se terminent (une exécution encore en attente, un parcours en cours) termine chaque span ouvert à l’heure du dernier événement de l’enregistrement, avec un statut non défini et `awa.incomplete` = `true`, du plus récemment ouvert au plus ancien. Un export ultérieur de l’enregistrement complet donne les mêmes identifiants.

### 26.9 Encodage et export

Les spans sont envoyés en OTLP sur HTTP : un `POST` d’une `ExportTraceServiceRequest` vers le `/v1/traces` du point de terminaison, en protobuf (`application/x-protobuf`, par défaut) ou en JSON (`application/json`). Un point de terminaison dont le chemin se termine déjà par `/v1/traces` est utilisé tel quel. En JSON, les identifiants de trace et de span sont en hexadécimal, les heures (en nanosecondes) et les autres entiers de 64 bits sont des chaînes décimales, et les codes de type et de statut sont des nombres, comme l’exige OTLP/JSON. La ressource porte `service.name`, `awa` sauf si le déploiement en nomme un autre, et les attributs qu’ajoute le déploiement. La portée d’instrumentation est nommée `awa`, avec la version de la spécification pour version.

Un hôte attache un exportateur à une exécution (ou à un hôte de parcours) et les spans lui sont remis au fur et à mesure que l’enregistrement est écrit. Une exécution enregistrée est exportée avec `awa telemetry export <workflow> <journal.jsonl>`, vers un `--endpoint` ou vers un `--file` contenant du JSON OTLP ; ses spans sont ceux qu’un exportateur en direct aurait envoyés, plus ceux que termine 26.8.

### 26.10 La télémétrie ne fait jamais échouer une exécution

Une implémentation NE DOIT PAS laisser la télémétrie retarder, bloquer ou faire échouer une exécution, un parcours ou un hôte. En particulier :

- Remettre des spans à un exportateur NE DOIT PAS attendre leur envoi. Les spans sont mis en file d’attente et envoyés par lots en arrière-plan.
- Une requête qui échoue avec une erreur réseau ou avec le statut HTTP 429, 502, 503 ou 504 PEUT faire l’objet de nouvelles tentatives avec des délais croissants, en respectant `Retry-After`, sans dépasser le délai d’export. Les autres échecs ne donnent pas lieu à une nouvelle tentative.
- La file d’attente est bornée. Lorsqu’elle est pleine, ou lorsqu’un lot ne peut pas être envoyé, les spans sont écartés et comptés ; une implémentation DEVRAIT indiquer combien, et DEVRAIT avertir sans inonder son journal applicatif.
- Un exportateur qui ne peut pas être configuré (un protocole non pris en charge, un point de terminaison invalide) est signalé et l’exécution se poursuit sans télémétrie.

Rien n’est perdu définitivement : le journal reste l’enregistrement, et un export de l’enregistrement renvoie, avec les mêmes identifiants, ce qu’un exportateur en direct a écarté.

### 26.11 Configuration

Un hôte qui exécute des workflows depuis la ligne de commande ou en tant que serveur DEVRAIT respecter les variables d’environnement standard d’OpenTelemetry :

| Variable | Effet |
|---|---|
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, `OTEL_EXPORTER_OTLP_ENDPOINT` | Où les spans sont envoyés : la première telle quelle, la seconde avec `/v1/traces` ajouté. Sans l’une ni l’autre, rien n’est envoyé |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, `OTEL_EXPORTER_OTLP_HEADERS` | Les en-têtes de requête, sous forme de paires `key=value` séparées par des virgules, avec des valeurs encodées en pourcentage |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL`, `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` (par défaut) ou `http/json`. `grpc` n’est pas pris en charge : l’hôte le signale et n’envoie rien |
| `OTEL_EXPORTER_OTLP_TRACES_TIMEOUT`, `OTEL_EXPORTER_OTLP_TIMEOUT` | Délai d’export en millisecondes, 10000 par défaut |
| `OTEL_EXPORTER_OTLP_TRACES_COMPRESSION`, `OTEL_EXPORTER_OTLP_COMPRESSION` | `gzip` ou `none` |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` | Où les mesures sont envoyées (26.12), telle quelle ; sinon `/v1/metrics` sous le point de terminaison |
| `OTEL_SERVICE_NAME`, `OTEL_RESOURCE_ATTRIBUTES` | La ressource |
| `OTEL_SDK_DISABLED` = `true`, `OTEL_TRACES_EXPORTER` = `none` | Pas de télémétrie |
| `OTEL_BSP_SCHEDULE_DELAY`, `OTEL_BSP_MAX_QUEUE_SIZE`, `OTEL_BSP_MAX_EXPORT_BATCH_SIZE` | Envoi par lots |
| `AWA_TELEMETRY_PAYLOADS` = `true` | Le déploiement accepte expressément l’export des contenus (26.6) |

Contrairement à un SDK OpenTelemetry, un hôte n’envoie rien vers un point de terminaison par défaut : l’enregistrement d’une exécution ne quitte l’hôte que lorsque quelqu’un a indiqué où il doit aller.

### 26.12 Mesures

Les spans et les mesures (section 21) sont calculés à partir du même enregistrement et répondent à des questions différentes : une trace est une exécution ou un parcours, étape par étape ; une mesure est un nombre portant sur un grand nombre d’entre eux au cours d’une période. Ils concordent par construction : `workflow.tool_calls` sur une période, par exemple, est le nombre de spans `execute_tool` dans les traces des exécutions retenues.

Un rapport de mesures PEUT aussi être envoyé sous forme de métriques OpenTelemetry, en tant qu’`ExportMetricsServiceRequest` vers le `/v1/metrics` du point de terminaison. C’est cohérent parce qu’un rapport est un instantané : chaque mesure ayant une valeur devient un point de données d’une **jauge**, jamais d’un compteur ni d’un histogramme, puisque les mesures sont recalculées sur une période plutôt qu’accumulées. La jauge est nommée `awa.` suivi de l’identifiant de la mesure (`awa.workflow.success_rate`) ; ses points de données portent les attributs `journey`, `stage`, `workflow` et `activity`, par nom, exactement comme les étiquettes de l’exposition OpenMetrics (21.6), la valeur sous forme de double, l’heure `as_of` et, lorsque la période a un `from`, celui-ci comme heure de début. L’unité est `1` pour les ratios, les scores et les décomptes, `ms` pour les durées, `{token}` pour les tokens, et la devise entre accolades (`{EUR}`) pour les coûts. Un système de métriques qui transforme les points d’un nom en tirets bas affiche donc les séries de 21.6. `n` n’est pas envoyé ; un lecteur qui en a besoin lit le rapport.

### 26.13 Hors du champ

La télémétrie ne remplace pas le journal : rien dans cette section ne fait d’une trace un enregistrement à partir duquel une exécution peut être reprise, rejouée ou expliquée. Sont hors du champ OTLP sur gRPC, les journaux applicatifs (logs), l’échantillonnage (une implémentation envoie chaque span de chaque exécution qu’elle exporte ; un déploiement qui en veut moins échantillonne dans son collecteur), la propagation du contexte dans les appels qu’effectuent les outils et les fournisseurs de modèles, et les métriques calculées en direct à partir des spans.

### 26.14 Conformité

Le niveau `telemetry` a ses propres cas, dans `spec/conformance/telemetry/` (annexe A) : un enregistrement, et la trace qui doit en être dérivée. L’export en direct, les nouvelles tentatives, l’échec, la reprise et l’environnement sont fixés par les tests propres à chaque SDK, `sdk/typescript/tests/telemetry.test.ts` et `sdk/python/tests/test_telemetry.py`, qui vérifient aussi que les deux exportent l’exemple de règlement de sinistres (`examples/claims-settlement/telemetry/`) de manière identique, et décodent le protobuf avec les définitions proto d’OpenTelemetry.
## 27. Échange

Les organisations décrivent déjà leurs processus en BPMN 2.0, leurs règles en DMN, et une partie de leur automatisation en CNCF Serverless Workflow. Cette section indique comment un document AWA est lu depuis ces formats et écrit vers eux, ce qui est conservé et ce qui est refusé. `docs/interchange.md` compare, à titre informatif, ces formats et les frameworks d’agents.

Deux règles gouvernent chaque correspondance :

- **Rien ne se perd à la sortie.** Exporter un document AWA valide vers BPMN (avec DMN à côté) puis importer le résultat DOIT redonner un document égal : la même valeur JSON, quel que soit l’ordre des propriétés d’un objet. Ce que BPMN et DMN ne peuvent pas exprimer est conservé dans l’espace de noms d’extension `awa:` (27.7).
- **Rien ne change de sens à l’entrée.** Un importateur DOIT refuser une construction dont AWA ne peut pas exprimer le sens plutôt que d’importer quelque chose qui se comporte autrement. Le refus désigne l’élément, par son type et son identifiant, et en donne la raison. Ce qui est laissé de côté sans changer le comportement (un diagramme, une annotation) est signalé par un avertissement.

Un exportateur DOIT refuser un document qui n’est pas valide (4.3). Un importateur DOIT vérifier ce qu’il produit comme le fait un processeur (4.3) et DOIT refuser de renvoyer un document qui n’est pas valide.

Hors du champ : la sémantique de collaboration BPMN entre bassins (les flux de messages sont signalés et laissés de côté, puisque les événements de message nomment déjà leurs événements métier), les chorégraphies et conversations BPMN, les graphes d’exigences de décision DMN, les modèles de connaissances métier et les décisions par expression littérale, FEEL au-delà de ce qu’énumère 27.10, et l’import de Serverless Workflow.

### 27.1 Opérations

| Opération | Commande | Résultat |
|---|---|---|
| Importer du BPMN | `awa import bpmn <file.bpmn> [--dmn <file.dmn>...]` | Un workflow AWA par processus, puis un par sous-processus intégré. Sans `--dmn`, un fichier DMN de même nom placé à côté du fichier BPMN est lu |
| Exporter en BPMN | `awa export bpmn <file.awa.json>...` | Un document BPMN 2.0 avec un processus par workflow et, lorsqu’un workflow a des tables de décision, un document DMN 1.3 à côté |
| Importer du DMN | `awa import dmn <file.dmn>` | Les tables de décision, sous forme d’une liste de nœuds de décision `{id, name, description?, decision_table}` |
| Exporter en DMN | `awa export dmn <file.awa.json>...` | Les tables de décision sous forme d’un document DMN 1.3 |
| Exporter en Serverless Workflow | `awa export serverless-workflow <file.awa.json>` | Un document Serverless Workflow 1.0, et la liste de ce qui n’a pas de correspondance (27.11) |

Un importateur lit BPMN 2.0 et DMN 1.1 à 1.5. Un exportateur écrit BPMN 2.0 et DMN 1.3, et sa sortie DOIT être relue sans avertissement par les lecteurs de référence (`bpmn-moddle`, `dmn-moddle`). Un export Serverless Workflow DOIT être valide au regard du schéma Serverless Workflow 1.0.

### 27.2 Identifiants et noms

Un exportateur écrit l’identifiant BPMN ou DMN d’un objet AWA sous la forme `_` suivi de son UUID, puisqu’un identifiant XML ne peut pas commencer par un chiffre. Les éléments que l’exportateur ajoute ont des identifiants formés d’un préfixe et de l’UUID du nœud qu’ils servent (`Route_`, `Join_`, `Wait_`, `Timeout_`, `Compensation_`, `Association_`, `Definitions_`, `Collaboration_`, `Participant_`, `LaneSet_`, `IO_`, `DataInput_`, `DataOutput_`, `Message_`, `Signal_`, `Error_`, et en DMN `DecisionTable_`, `Input_`, `Output_`, `Rule_`).

Un importateur dérive l’identifiant AWA d’un élément de son identifiant :

- `_<uuid>` donne cet UUID.
- Tout autre identifiant `X` donne l’UUID fondé sur un nom (RFC 4122, version 5), dans l’espace de noms `84c7aa15-559c-5fc6-abf7-39cad8e0d785` (lui-même l’UUID version 5 de `https://awa.io/schema/interchange/1.1` dans l’espace de noms URL), du texte `<D>/<X><suffix>`, où `<D>` est l’identifiant des `definitions` BPMN ou DMN (`definitions` lorsqu’elles n’en ont pas) et `<suffix>` est vide sauf si cette section en donne un.

Un élément sans nom est nommé par son identifiant. Un workflow importé depuis BPMN a la `version` `"1.0.0"` et l’`awa_version` `"1.1"`. Un importateur n’écrit une propriété que lorsque l’élément lui donne une valeur : il n’écrit aucune liste vide autre que `activities` et `edges`, et aucune valeur par défaut autre que celles que nomme cette section.

### 27.3 Processus, couloirs et activités

| BPMN | AWA |
|---|---|
| `process` (et le `participant` qui le nomme) | Un workflow. `id`, `name` (celui du processus, sinon celui du participant), `description` tirée de `documentation` |
| `lane` | Un rôle : `id`, `name`, `description` tirée de `documentation`, `actor_type` tiré de `awa:actorType`, sinon celui de la première activité dont il est le couloir le plus intérieur, sinon `human`. Chaque couloir est un rôle, couloirs imbriqués compris ; le rôle d’une activité est son couloir le plus intérieur |
| Une activité hors de tout couloir | Un rôle par type d’acteur, identifié par l’identifiant du processus avec le suffixe `#role:<actor_type>`, nommé `Human`, `AI agent`, `Robot` ou `Application` |
| `userTask`, `manualTask`, `task` | Une activité, `actor_type` `human` |
| `serviceTask`, `scriptTask` | Une activité, `actor_type` `application`. Un script dont le `scriptFormat` nomme un langage de `programs` devient un programme (`#script`) ; tout autre script devient la `procedure` |
| `callActivity` | Une activité avec `is_expandable: true` et, lorsque `calledElement` nomme un processus du document ou vaut `_<uuid>`, `expansion_workflow_id`. `actor_type` `application` |
| `subProcess` (intégré) | Une activité comme pour `callActivity`, dont l’`expansion_workflow_id` nomme un workflow construit à partir du contenu du sous-processus (`#workflow`), avec `parent_workflow_id` et `expansion_activity_id` |
| `businessRuleTask` | Un nœud de décision (27.6) |
| `sendTask`, `receiveTask` | Un événement de message qui publie, ou qui attend (27.5) |
| Entrées et sorties de données de l’`ioSpecification` ; références à des objets de données et à des magasins de données reliées par des associations de données | Les `inputs` et `outputs` de l’activité, chacun avec `name` et `description` |
| `documentation` | `description` |

L’attribut `awa:actorType` sur toute tâche ou tout couloir donne son type d’acteur (`human`, `ai_agent`, `robot` ou `application`) et prévaut. C’est ainsi qu’est marquée la tâche d’un agent IA. Un exportateur écrit des tâches utilisateur pour les activités `human` et des tâches de service pour les autres, avec `awa:actorType` lorsqu’il diffère de celui de la tâche elle-même ; une activité avec `is_expandable: true` devient une `callActivity`.

### 27.4 Flux de séquence et passerelles

Un flux de séquence est une arête : `id`, `source_id`, `target_id`, `label` tiré de `name`, `condition` tirée de `conditionExpression` (27.10), et `is_default: true` lorsque sa source le désigne comme `default`. Les arêtes conservent l’ordre des flux dans le document, qui décide du routage (5.4).

| BPMN | AWA |
|---|---|
| Passerelle exclusive à un seul flux entrant, placée après une tâche ou un événement qui n’a pas de flux par défaut et dont elle reçoit le seul flux sortant (hormis le délai d’expiration d’une attente) | Intégrée à ce nœud : ses flux sortants partent du nœud, son flux par défaut est celui du nœud. Le routage AWA (5.4) est un routage exclusif. Après une tâche de règle métier, voir 27.6 |
| Passerelle parallèle convergente dont l’unique flux sortant mène à une tâche, à un événement, ou à une passerelle exclusive ou inclusive atteinte uniquement depuis elle | Intégrée à ce nœud sous la forme `join: "all"` (13.2) |
| Toute autre passerelle exclusive, parallèle ou inclusive | Un événement `intermediate` portant la propriété d’extension `bpmn:gateway` (`exclusive`, `parallel` ou `inclusive`) et les flux de la passerelle. Une passerelle parallèle à plusieurs flux entrants a `join: "all"`. Les conditions sur les flux d’une passerelle parallèle sont ignorées avec un avertissement, comme BPMN les ignore |
| Passerelle inclusive divergente | Encodée comme ci-dessous |
| Passerelle basée sur les événements | Intégrée à l’attente qu’elle garde (27.5) |

**Passerelles inclusives.** BPMN emprunte chaque flux sortant d’une passerelle inclusive dont la condition est vraie, et la jonction correspondante attend les branches empruntées. Le routage AWA emprunte une seule arête conditionnelle ; un importateur encode donc la passerelle `G` ainsi :

- `G` devient un événement `intermediate` qui se divise en parallèle. Chaque flux conditionnel `f`, ainsi que le flux par défaut, part d’une **garde** : un événement `intermediate` (suffixe `#guard:<f>`, nommé `<G>: <f>`) atteint depuis `G` par une arête inconditionnelle (`#branch:<f>`). Depuis la garde, `f` conserve sa condition ; la condition du flux par défaut est la conjonction des négations des autres, `!(c1) && !(c2)`. L’arête par défaut de la garde (`#skip:<f>`) saute la branche.
- La jonction correspondante `J` est la première passerelle inclusive convergente que chaque branche atteint. Chaque flux entrant de `J` doit être atteint depuis exactement une branche. Chaque branche rejoint alors `J` par une **fusion** : un événement `intermediate` (suffixe `#merge:<f>` sur `J`, nommé `<J>: <f>`) qui reçoit les flux de la branche vers `J` et son arête de saut, avec une arête vers `J` (`#merged:<f>` sur `J`). `J` a `join: "all"`, et chaque branche lui délivre exactement un jeton.
- Sans jonction correspondante, une branche sautée se termine à un unique événement `end` (`#skip-end`, nommé `<G>: no branch`).

Parmi les événements, ceux qu’ajoute un importateur suivent la passerelle à laquelle ils appartiennent : les fusions suivent la jonction, et les gardes la division, chacune dans l’ordre des flux sortants de la division, l’événement de fin de saut venant après la première garde. Les arêtes qu’il ajoute suivent les autres : l’arête de chaque fusion vers la jonction, puis, pour chaque garde, son arête depuis la division et son arête de saut.

Un flux sans condition est toujours emprunté ; une passerelle inclusive qui en a un ainsi qu’un flux par défaut est refusée, puisque son flux par défaut ne peut jamais être emprunté. Une passerelle inclusive convergente qui n’est pas la jonction d’une telle division est refusée, de même qu’une passerelle à la fois convergente et divergente.

**Conditions au départ des tâches.** BPMN emprunte chaque flux conditionnel partant d’une tâche dont la condition est vraie. Un importateur accepte au plus un flux conditionnel au départ d’une tâche ou d’un événement, tout autre flux étant son flux par défaut, et refuse davantage. Un exportateur écrit les arêtes conditionnelles et par défaut d’une tâche ou d’un événement derrière une passerelle exclusive (`Route_`), que l’importateur réintègre.

### 27.5 Événements

| BPMN | `event_type` AWA | `event_definition` |
|---|---|---|
| Événement de début, sans type | `start` | |
| Événement de début, message ou signal | `start` | `name` : le nom du message ou du signal, sinon son identifiant |
| Événement de début, minuterie ou conditionnel | `start`, avec un avertissement : quand démarrer une exécution relève de la décision de l’hôte | |
| Événement de fin, sans type | `end` | |
| Événement de fin ou événement intermédiaire émis, message ou signal | `message` ou `signal` | `name`, `mode: "publish"` |
| Événement de fin, erreur | `error` (réservé, 13.4 : un jeton qui l’atteint échoue) | `name` : le code de l’erreur, sinon son nom |
| Événement intermédiaire émis, sans type | `intermediate` | |
| Événement intermédiaire reçu, minuterie avec `timeDuration` | `timer` | `duration` |
| Événement intermédiaire reçu, message ou signal | `message` ou `signal` | `name` ; pas de `mode`, ce qui signifie attendre (18.3) |
| Événement intermédiaire reçu, conditionnel | `conditional` (réservé, 13.4) | `condition`, lorsqu’il en a une |
| Tâche d’envoi | `message` | `name` tiré de `messageRef`, sinon le nom de la tâche ; `mode: "publish"` |
| Tâche de réception | `message` | `name` comme pour une tâche d’envoi |

**Attentes avec délai d’expiration.** Une passerelle basée sur les événements dont les cibles sont un événement reçu de message ou de signal (ou une tâche de réception) et au plus un événement reçu de minuterie, chacun atteint uniquement depuis elle, est intégrée à l’attente : les flux entrants de la passerelle atteignent l’attente, et le flux sortant de la minuterie part de l’attente sous la forme `event_definition.timeout_edge_id`, avec la durée de la minuterie comme `timeout`. Un événement de bordure de minuterie qui interrompt une tâche de réception signifie la même chose. Un exportateur écrit une attente avec `timeout` et `timeout_edge_id` sous la forme d’une passerelle basée sur les événements (`Wait_`) placée avant l’événement reçu, et d’un événement reçu de minuterie (`Timeout_`).

**Compensation.** Un événement de bordure de compensation sur une activité, associé à une autre activité, donne à la première activité `compensation.activity_id` (13.6). Un exportateur écrit `compensation` de cette façon et marque le gestionnaire `isForCompensation`. AWA compense lorsqu’une exécution échoue ; la compensation BPMN déclenchée par un événement n’a pas d’équivalent AWA et est refusée.

### 27.6 Décisions

Une tâche de règle métier devient un nœud de décision : `id`, `name`, `description`. Sa décision est nommée par `awa:decisionRef`, ou par un attribut `decisionRef` dans un autre espace de noms (comme l’écrit Camunda). Lorsqu’un document DMN fourni à l’importateur contient cette décision, la `decision_table` du nœud est la table de la décision (27.9). Sinon le nœud est décidé par un moteur de décision externe nommé `dmn` (5.5.4), avec la décision (sinon l’`implementation` de la tâche, sinon son nom) comme `ruleset` et une option par flux sortant, dont l’`id` est l’identifiant du flux où chaque caractère autre qu’une lettre, un chiffre, `-` ou `_` est remplacé par `_`, et l’importateur émet un avertissement. `default_output_edge_id` est le flux par défaut de la tâche, ou son unique flux sortant.

Un exportateur écrit un nœud de décision sous la forme d’une tâche de règle métier dont l’`implementation` vaut l’espace de noms DMN 1.3 et dont `awa:decisionRef` nomme sa décision dans le document DMN écrit à côté. Un nœud à plusieurs arêtes sortantes route par une passerelle exclusive (`Route_`) dont les flux portent, dans le langage `https://awa.io/schema/decision-route/1.1`, les règles et options qui les choisissent, en toutes lettres. Ce texte est informatif : un importateur ne le lit jamais, et réintègre la passerelle au nœud. Une tâche de règle métier à plusieurs flux sortants sans une telle passerelle est refusée, puisqu’elle diviserait le jeton.

Une tâche de règle métier suivie d’une passerelle exclusive portant des conditions n’est pas intégrée : la passerelle devient un événement `intermediate` dont les conditions lisent les sorties de la décision, qui sont fusionnées dans les données du jeton (5.5.3). C’est ainsi que se comporte en BPMN une décision DMN suivie d’une passerelle.

### 27.7 L’extension `awa:`

L’espace de noms est `https://awa.io/schema/interchange/1.1` ; son schéma est `spec/xsd/awa-interchange.xsd`. Il comporte deux attributs, `awa:actorType` (27.3) et `awa:decisionRef` (27.6), et des éléments placés dans `extensionElements`, chacun contenant du texte JSON :

| Élément | Contient |
|---|---|
| `awa:properties` | Un objet JSON : les propriétés de l’objet AWA que l’élément BPMN ou DMN ne donne pas |
| `awa:outcomeContract`, `awa:verification`, `awa:retry`, `awa:tools`, `awa:contextBindings`, `awa:contexts`, `awa:modelConfig`, `awa:decisionModel`, `awa:decisionEngine`, `awa:sla`, `awa:knowledge` | La valeur de `outcome_contract`, `verification`, `retry`, `tools`, `context_bindings`, `contexts`, `ai_model_config` (la référence de modèle d’un rôle), `decision_model`, `decision_engine`, `sla` ou `knowledge` |
| `awa:absent` | Une liste JSON de chemins de propriétés, chacun étant une liste de noms, que l’élément donne mais que l’objet AWA n’a pas |
| `awa:envelope` | Sur un processus : les propriétés d’un document en forme d’enveloppe (4.1) autres que `workflow` |

Ensemble, ils forment le **résidu** d’un objet AWA : ce qu’un importateur ajoute à ce que donnent les éléments, et ce qu’il en retire. Un importateur lit un élément nativement, puis fusionne chaque élément d’extension par-dessus le résultat (les objets clé par clé, toute autre valeur remplaçant la précédente), puis retire chaque chemin de `awa:absent`. Le résidu d’un workflow se trouve sur son processus ; celui d’un rôle, sur son couloir ; celui d’une activité, d’un événement ou d’un nœud de décision, sur l’élément écrit pour lui ; celui d’une arête, sur son flux de séquence ; celui d’une table de décision, sur ses parties en DMN : la décision, la table, chaque entrée, sortie et règle. Lorsque les éléments donnent une liste de nœuds, d’arêtes ou de rôles qui ne correspond pas un à un à la liste d’origine, la liste entière fait partie du résidu du workflow.

Un exportateur écrit le résidu comme la différence entre le document et ce qu’un importateur lit des seuls éléments, de sorte qu’une propriété n’est écrite qu’une fois. Un importateur DOIT refuser un élément `awa:` qu’il ne connaît pas, ainsi qu’un élément dont le contenu n’est pas du JSON de la forme attendue.

### 27.8 Ce qui n’est pas importé

| Construction BPMN | Raison |
|---|---|
| Passerelle complexe | Sa règle d’activation n’a pas d’équivalent AWA |
| Transaction, événements d’annulation | AWA compense le travail achevé lorsqu’une exécution échoue (13.6), mais rien n’est annulé de façon atomique |
| Événements émis de compensation, sous-processus événementiels | AWA compense lorsqu’une exécution échoue ; aucun événement ne déclenche une compensation ou un gestionnaire |
| Événement de fin de terminaison | Il met fin à toutes les branches ; un événement de fin AWA achève un seul jeton |
| Événements de bordure d’erreur, d’escalade, de message, de signal et conditionnels ; événements de bordure de minuterie autres que sur une tâche de réception | AWA n’a pas de routage d’erreur (une erreur fait échouer l’exécution, 5.7) et n’interrompt pas une activité pour prendre un autre chemin. Écrivez l’alternative sous forme d’une condition sur le résultat de l’activité, d’un gestionnaire de compensation, d’un contrat de résultat qui escalade vers une personne (11.5), ou d’un niveau de service (section 23) |
| Événements d’escalade et de lien | AWA n’a pas d’événements d’escalade ; un lien est une aide au dessin d’un flux de séquence |
| Minuteries avec `timeDate` ou `timeCycle`, et durées comportant des années ou des mois | Les minuteries AWA attendent une seule fois, pendant une durée fixe (13.5) |
| Activités en boucle et à instances multiples | AWA répète un travail au moyen d’une arête qui revient à l’activité et d’une condition |
| Sous-processus ad hoc, chorégraphies | Chaque activité AWA est atteinte par une arête |
| Plusieurs événements de début dans un même processus | Une exécution démarre à un seul nœud (5.3) |
| Passerelles basées sur les événements autres qu’une attente et au plus une minuterie | Une attente AWA porte sur un seul événement métier, avec un délai d’expiration facultatif (18.3) |
| Plusieurs flux conditionnels au départ d’une tâche, ou une tâche de règle métier à plusieurs flux sortants | BPMN emprunte chaque flux dont la condition est vraie ; AWA n’en emprunte qu’un |
| Conditions que FEEL ne peut pas exprimer dans le langage d’AWA | 27.10 |

Les annotations textuelles, les groupes, les associations autres que de compensation, les diagrammes et les flux de messages sont laissés de côté avec un avertissement, ou sans rien signaler pour les diagrammes.

### 27.9 Tables de décision DMN

| DMN | Table de décision AWA |
|---|---|
| `decision` avec une `decisionTable` | Un nœud de décision : `id`, `name`, `description` |
| `hitPolicy` `UNIQUE` (la valeur par défaut), `FIRST`, `PRIORITY`, `ANY`, `COLLECT`, `RULE ORDER` | `unique`, `first`, `priority`, `any`, `collect`, `rule_order` |
| `input` : texte de `inputExpression`, `label`, `typeRef`, `inputValues` | Colonne d’entrée : `name`, `label`, `type`, `allowed_values` |
| `output` : `name`, `label`, `typeRef`, `outputValues` | Colonne de sortie, de même. Une sortie unique sans nom est nommée d’après la décision |
| `typeRef` `string` ; `number`, `integer`, `long`, `double`, `decimal` ; `boolean` ; `date` ; `date and time` | `string` ; `number` ; `boolean` ; `date` ; `datetime`. Tout autre type est lu comme `string` avec un avertissement |
| `rule` : `description`, entrées d’entrée, entrées de sortie | Règle : `description`, `input_entries` (27.10), `output_entries` (chacune étant un littéral FEEL : les valeurs JSON sont des littéraux FEEL) |

Une expression d’entrée DOIT être le nom d’une seule propriété (lettres, chiffres, `_` et espaces) ; un chemin tel que `applicant.age` est refusé, puisqu’une entrée AWA lit une seule propriété des données du jeton. `PRIORITY` ordonne les règles selon la position de leurs sorties dans la liste de valeurs de chaque sortie ; un importateur donne à chaque règle une `priority` telle que la règle dont les sorties viennent en premier ait la plus haute, et refuse une table `PRIORITY` sans valeurs de sortie (sauf si les règles portent leurs priorités AWA dans `awa:properties`). `OUTPUT ORDER` et `COLLECT` avec agrégation sont refusés : AWA ne trie pas les sorties et ne les agrège pas. Les décisions prises par autre chose qu’une table sont laissées de côté avec un avertissement.

Un exportateur écrit l’`output_edge_id` et la `priority` d’une règle, que DMN n’a pas, dans les `awa:properties` de la règle. Ses tables `PRIORITY` y conservent leurs priorités AWA : un moteur DMN qui les ignore ordonne alors les règles selon les valeurs de sortie.

### 27.10 FEEL

**Tests unaires.** Une entrée d’entrée se traduit entre FEEL et les entrées d’AWA (5.5.1) comme suit. Un importateur DOIT refuser tout autre FEEL avec un message qui cite l’expression.

| FEEL | AWA |
|---|---|
| `-`, vide | `-` |
| `null` ; `not(null)`, `? != null` | `null` ; `not null` |
| Un nombre ; `"text"` ; `true`, `false` | Le même littéral. Un texte contenant un `"` s’écrit `'text'` |
| `date("…")`, `time("…")`, `date and time("…")` | Le texte, comparé en tant que texte (ISO 8601 ordonne correctement) |
| `< v`, `<= v`, `> v`, `>= v`, `!= v` ; `= v` | Les mêmes ; `v` |
| `[a..b]`, `(a..b)`, `]a..b[` et les formes mixtes | `[a..b]`, `(a..b)` et les formes mixtes : `(` et `]…` ouverts, `[` fermé |
| `? < v` et les autres comparaisons avec `?` | Comme sans `?` |
| `contains(?, "s")`, `starts with(?, "s")`, `ends with(?, "s")`, `matches(?, "p")` | `contains("s")`, `starts with "s"`, `ends with "s"`, `matches("p")` |
| `t1, t2` | `t1, t2` |
| `not(t1, t2)` | `not(t1, t2)` |
| Noms, arithmétique, appels de fonctions autres que ceux ci-dessus, listes, contextes | Refusés |

Dans l’autre sens, chaque entrée AWA a une forme FEEL : un mot nu est mis entre guillemets, `!= v` seul s’écrit `not(v)`, `in (a, b)` s’écrit `a, b`, `not in (a, b)` seul s’écrit `not(a, b)`, et une négation à l’intérieur d’une liste utilise `?`. Un texte comparé dans une colonne `date` ou `datetime` qui est une date ou une date-heure ISO 8601 s’écrit `date("…")` ou `date and time("…")`. Comme certaines entrées AWA ont plus d’une forme FEEL et inversement, une entrée dont la traduction ne se relit pas à l’identique est conservée dans le résidu de la règle.

**Conditions.** La condition d’un flux de séquence dans le langage `https://awa.io/schema/expression/1.1` est l’expression de condition d’AWA (section 6), validée comme telle. Dans tout autre langage, ou sans langage, elle est lue comme du FEEL : comparaisons d’un chemin de propriété avec une valeur (`=`, `!=`, `<`, `<=`, `>`, `>=`), reliées par `and`, `or` et `not(…)`, avec des parenthèses, une propriété seule comme valeur de vérité, et les formes qu’écrivent couramment les outils (`==`, `===`, `!=`, `<>`, `&&`, `||`, `!`, une enveloppe `${…}` ou `#{…}`, un `=` initial). Une comparaison avec un nom plutôt qu’avec une valeur, l’arithmétique et les appels de fonctions sont refusés. Une comparaison FEEL est évaluée selon les règles d’AWA (6.2). Un exportateur écrit une condition en FEEL lorsqu’elle n’utilise que des comparaisons et `and`, `or` et `not`, et sinon dans le langage d’AWA.

### 27.11 Export vers Serverless Workflow

Un export vers CNCF Serverless Workflow 1.0 fait correspondre ce que Serverless Workflow sait exécuter et énumère le reste, chaque élément nommant le nœud et la propriété et en donnant la raison. La liste fait partie du résultat ; un exportateur NE DOIT PAS omettre une propriété sans l’énumérer.

| AWA | Serverless Workflow |
|---|---|
| Workflow | `document` : `dsl` `1.0.0`, `namespace` `awa`, `name` tiré du nom du workflow, `version`, `title`, `summary`, `metadata.awa_workflow_id` |
| Événement de début avec `event_definition.name` | `schedule.on` : le workflow démarre sur cet événement |
| Activité | Un `do` composé d’un `emit` de `io.awa.activity.requested` (sujet : l’identifiant de l’activité ; données : nom, type d’acteur, rôle, description) et d’un `listen` de `io.awa.activity.completed` avec ce sujet, dont les données sont fusionnées dans les données du workflow. Quiconque réalise l’activité répond à l’événement |
| Activité avec `retry` | La même chose à l’intérieur d’un `try` dont le `catch.retry` porte le délai initial, le recul exponentiel et le nombre de tentatives |
| Activité avec `is_expandable` et `expansion_workflow_id` | `run.workflow` de `awa-<id>`, version `latest` |
| Minuterie | `wait` avec la durée |
| Message ou signal qui publie | `emit` du type d’événement, avec les données énumérées |
| Message ou signal qui attend | `listen` du type d’événement, corrélé sur `correlation_key`, avec `timeout.after`. L’arête d’expiration est énumérée comme sans correspondance : une attente qui expire fait échouer le workflow |
| Arêtes conditionnelles et par défaut | Un `switch` avec un cas par arête conditionnelle, dans l’ordre, et l’arête par défaut. Les conditions AWA deviennent du jq (6.2, à ceci près que jq ne compare pas du texte à des nombres) |
| Plusieurs arêtes inconditionnelles | Un `fork` avec une branche par arête, `compete: false`, qui se poursuit au nœud avec `join: "all"` qu’atteint chaque branche. Les branches qui se rejoignent ailleurs sont refusées |
| Table de décision, politique de correspondance `first` (ainsi que `unique` et `any`, dont les conflits sont énumérés comme non détectés) | Un `switch` avec un cas par règle et l’arête par défaut. Les sorties des règles sont énumérées comme non fusionnées |
| Autres politiques de correspondance, moteurs externes, modèles | Un `raise` d’une erreur `https://awa.io/errors/decision-not-mapped`, énuméré |
| Aucune route | Un `raise` d’une erreur `https://awa.io/errors/no-route` |
| Événement de fin | `then: end` (`exit` à l’intérieur d’une branche) |
| Événement d’erreur | Un `raise` |

Les rôles, contextes, niveaux de service, analyses, la vérification, les contrats de résultat, outils, connaissances, liaisons de contexte et la compensation n’ont pas d’équivalent dans Serverless Workflow et sont énumérés lorsqu’ils sont présents.

### 27.12 Conformité

Le niveau `interchange` a ses cas dans `spec/conformance/interchange/` (annexe A) : des documents BPMN avec les workflows AWA qu’un importateur doit produire, des documents DMN avec les tables de décision, des documents qu’un importateur doit refuser, des workflows qui doivent survivre à un export vers BPMN et retour, un export Serverless Workflow, et les traductions FEEL de 27.10. Outre ces cas, une implémentation de ce niveau DOIT faire l’aller-retour par BPMN et DMN de chaque workflow sous `examples/`.

## 28. Agents via A2A

L’acteur d’une activité peut être un agent qui s’exécute ailleurs, joint par le protocole Agent2Agent (A2A). Le moteur lui envoie le travail, suit la tâche qu’il ouvre jusqu’à ce qu’elle se termine, et traite sa réponse comme le résultat de n’importe quel acteur : le même contrat de résultat, la même vérification, le même enregistrement. Un hôte peut aussi offrir un workflow à d’autres agents comme un agent A2A à part entière.

Cette section suit la spécification A2A version 1.0, sur sa liaison JSON-RPC, telle que l’implémentent `@a2a-js/sdk` 1.x et `a2a-sdk` 1.x. Chaque requête qu’envoie le moteur porte l’en-tête `A2A-Version: 1.0`. Les états de tâche s’écrivent comme A2A 1.0 les écrit, par exemple `TASK_STATE_COMPLETED`.

### 28.1 La liaison

Un rôle ou une activité nomme un agent dans `a2a` :

| Champ | Signification |
|---|---|
| `agent_card` | URL de la carte de l’agent. Obligatoire |
| `skill` | L’id de la compétence de la carte à laquelle le travail est destiné. Envoyé avec le message (28.3) |
| `on_input_required` | `wait` (par défaut) ou `fail` : ce qui se passe lorsque l’agent demande une entrée (28.6) |
| `headers` | En-têtes envoyés avec chaque requête à l’agent. `{{secret:NAME}}` est remplacé comme en 17.2. Jamais journalisés |

Le `a2a` d’une activité remplace celui de son rôle. Une activité qui en a un, ou dont le rôle en a un, est réalisée par cet agent, quel que soit son `actor_type` ; un acteur que le déploiement enregistre pour un type d’acteur ne le remplace pas. L’`actor_type` garde son sens ailleurs : seul un `ai_agent` fait l’objet d’une nouvelle tentative avec retour après un résultat rejeté (11.3, 7.4). Les `tools` de l’activité (section 17) ne sont pas offerts à un agent distant.

### 28.2 Joindre l’agent

Le moteur lit la carte avec `GET` une fois par exécution et par agent, et utilise la première entrée de ses `supportedInterfaces` dont le `protocolBinding` est `JSONRPC` et dont le `protocolVersion` est 1.x ou absent. Une carte qui n’en a pas fait échouer l’activité avec `AGENT_UNSUPPORTED`.

Un agent est soumis aux permissions du déploiement comme l’est un outil `http` (17.4) : l’URL de la carte et l’URL de l’interface DOIVENT être des adresses `http` ou `https`, sinon l’activité échoue avec `VALIDATION_ERROR` ; lorsque le déploiement restreint les hôtes, chacune d’elles, ainsi que chaque redirection, DOIT figurer sur sa liste, sinon l’activité échoue avec `PERMISSION_DENIED` avant que quoi que ce soit ne soit envoyé à cet hôte ; les en-têtes ne sont pas transmis à une autre origine ; la taille des réponses est bornée. Un déploiement PEUT donner aux agents leur propre liste d’hôtes, qui s’applique alors à eux à la place de celle des outils. `AGENT_UNSUPPORTED` et `PERMISSION_DENIED` ne donnent jamais lieu à une nouvelle tentative.

### 28.3 Le message

Chaque tentative (11.3) envoie une requête `SendMessage` dont le message a un nouveau `messageId`, le rôle `ROLE_USER`, et ces parties, dans cet ordre :

1. Une partie `text` : le `name`, la `description` et la `procedure` de l’activité, ceux qu’elle a, séparés par des lignes vides, suivis du retour correctif lorsque la tentative est une nouvelle tentative avec retour (7.4, 11.3).
2. Une partie `data` de type de média `application/json` : les données de l’exécution telles que l’activité les reçoit, sans les propriétés dont le nom commence par `_`.
3. Lorsque l’activité reçoit des contextes (22.2), une partie `data` qui les contient par nom de contexte, dont les `metadata` valent `{"awa": "contexts"}`.

Les `metadata.awa` du message contiennent le `run_id`, l’`activity_id`, le nom de l’`activity`, l’`attempt`, la clé d’idempotence (10.4) sous `idempotency_key`, et la `skill` lorsque la liaison en nomme une. La première tentative n’envoie pas de `contextId` ; chaque message suivant du même passage par l’activité porte le `contextId` avec lequel l’agent a répondu, de sorte que l’agent voie une seule conversation.

### 28.4 Suivre la tâche

L’agent répond par un message ou par une tâche.

- Un message est la réponse de l’agent (28.5).
- Une tâche dans l’état `TASK_STATE_SUBMITTED` ou `TASK_STATE_WORKING` est suivie : le moteur la demande avec `GetTask` à un intervalle que fixe le déploiement (la référence est d’une seconde) jusqu’à ce que son état soit autre. Un moteur PEUT plutôt la suivre en flux continu, lorsque la carte indique que l’agent le permet ; ce qu’il enregistre et renvoie est le même. Lorsque l’attente maximale du déploiement pour un agent s’écoule d’abord (la référence est de dix minutes), le moteur envoie `CancelTask` et la tentative échoue avec `TIMEOUT`. Le `max_duration` d’un contrat de résultat (11.4) borne la tentative comme pour tout acteur.

| La tâche se termine dans | La tentative |
|---|---|
| `TASK_STATE_COMPLETED` | A la réponse de 28.5 |
| `TASK_STATE_INPUT_REQUIRED` | Attend une entrée, ou échoue (28.6) |
| `TASK_STATE_FAILED` | Échoue avec `AGENT_FAILED` |
| `TASK_STATE_REJECTED` | Échoue avec `AGENT_REJECTED` |
| `TASK_STATE_CANCELED` | Échoue avec `AGENT_CANCELED` |
| `TASK_STATE_AUTH_REQUIRED` | Échoue avec `AGENT_AUTH_REQUIRED` |

Le message de chaque échec est le texte du message d’état de la tâche, lorsqu’elle en a un. Une erreur JSON-RPC, un statut HTTP autre qu’un succès, un agent injoignable, ou une réponse non conforme à ce que dit A2A 1.0, fait échouer la tentative avec `AGENT_ERROR`, le code d’erreur JSON-RPC ou le statut HTTP figurant dans l’erreur. Ces échecs donnent lieu à de nouvelles tentatives comme l’erreur de n’importe quel acteur, selon la politique de nouvelles tentatives de l’activité (10.1) ; chaque nouvelle tentative envoie un nouveau message.

### 28.5 La réponse

La sortie de la tentative est construite à partir des artefacts de la tâche terminée, dans l’ordre, ou, pour un message, à partir de ses parties prises comme un artefact sans nom. Une tâche terminée sans artefact donne son message d’état, s’il y en a un, comme un artefact sans nom.

La valeur d’un artefact est la `data` de sa partie lorsqu’il a exactement une partie et que cette partie est `data` ; le texte de ses parties, joint par des sauts de ligne, lorsque chaque partie est `text` ; et sinon la liste de ses parties telles que reçues. Une valeur qui est un objet JSON voit ses propriétés fusionnées dans la sortie, celle d’un artefact ultérieur remplaçant celle d’un artefact antérieur de même nom. Toute autre valeur devient la propriété de la sortie nommée d’après le `name` de l’artefact, ou `result` lorsqu’il n’en a pas.

La sortie est ensuite contrôlée comme le résultat de n’importe quel acteur : le contrat de résultat (section 11), puis la vérification (section 7). Une nouvelle tentative avec retour envoie un nouveau message dans le même contexte (28.3).

### 28.6 Lorsque l’agent demande une entrée

Avec `on_input_required: wait`, une tâche dans l’état `TASK_STATE_INPUT_REQUIRED` met fin à la tentative sans résultat, et le jeton attend (5.6) : la tentative se termine par `token.waiting` au lieu de `activity.completed` ou `activity.failed`, comme une tentative qui confie le travail à une personne. Le moteur journalise `token.waiting` avec `reason: "agent_input"`, l’`agent`, le `task_id`, le `context_id`, et le message d’état de l’agent sous `request`, selon le mode de charge utile (9.4). Le statut de l’exécution est `waiting_human` : c’est à l’hôte de donner l’entrée, généralement à partir d’une personne. L’attente compte pour les niveaux de service (23.2) comme une attente d’une personne.

L’hôte donne l’entrée pour ce jeton, sous forme d’objet ou de texte. Le moteur journalise `token.resumed` et réalise à nouveau l’activité à partir d’un nouvel `activity.started` : cette tentative envoie l’entrée sous forme de message avec le `taskId` et le `contextId` de la tâche (une partie `data` pour un objet, une partie `text` pour du texte) et suit la tâche comme en 28.4. L’entrée ne fait pas partie des données de l’exécution. Le résultat, lorsque la tâche se termine, est contrôlé comme en 28.5.

Avec `on_input_required: fail`, la tentative échoue avec `AGENT_INPUT_REQUIRED`.

### 28.7 Enregistrement

| Événement | `data` |
|---|---|
| `agent.message_sent` | `agent` (l’URL de la carte), `link` (l’URL de l’interface, ou celle de la carte lorsque rien n’a été envoyé), `message_id`, `context_id` et `task_id` lorsque le message les prolonge, `parts` selon le mode de charge utile, et `simulated` en simulation |
| `agent.task_updated` | `agent`, `task_id` et `context_id` lorsqu’il y a une tâche, `state` (l’état de la tâche, ou `message` pour une réponse sous forme de message), `duration_ms` depuis l’envoi du message, et, lorsque l’état met fin à la tentative, `reply` : les artefacts, le message d’état ou les parties du message, selon le mode de charge utile |

`agent.task_updated` est enregistré pour la première réponse et pour chaque changement d’état observé pendant le suivi de la tâche ; une réponse dans le même état que la précédente n’est pas enregistrée à nouveau. Les deux événements portent le `node_id` et l’`attempt` et se placent entre l’`activity.started` de leur tentative et l’événement qui la termine. L’URL de la carte n’est jamais hachée ni omise, quel que soit le mode de charge utile ; les en-têtes n’apparaissent jamais.

En simulation, le moteur NE DOIT PAS lire la carte ni rien envoyer. Il enregistre `agent.message_sent` avec `simulated: true`, et la tentative renvoie ce que le déploiement a scénarisé pour l’activité, ou aucune donnée métier.

### 28.8 Un workflow offert comme agent A2A

Un hôte PEUT offrir un workflow à d’autres agents. Lorsqu’il le fait, il DOIT servir :

- **La carte**, à `<base>/.well-known/agent-card.json`, où `<base>` est l’adresse à laquelle il sert le workflow, et aussi à `/.well-known/agent-card.json` lorsqu’il n’offre qu’un seul workflow. La carte donne le `name`, la `description` et la `version` du workflow ; une entrée dans `supportedInterfaces`, `{"url": <base>, "protocolBinding": "JSONRPC", "protocolVersion": "1.0"}` ; des `capabilities` où `streaming` et `pushNotifications` valent false ; `defaultInputModes` `application/json` et `text/plain` ; `defaultOutputModes` `application/json` ; et une compétence dont l’`id` est l’id du workflow. Lorsque l’hôte exige une authentification, la carte indique comment, dans `securitySchemes` et `securityRequirements`. La carte elle-même n’en exige aucune.
- **`SendMessage`**, qui démarre une exécution du workflow. L’entrée de l’exécution est formée des propriétés des parties `data` du message qui sont des objets, fusionnées dans l’ordre, et du texte de ses parties `text`, joint par des sauts de ligne, sous `text`. L’id de la tâche est l’id de l’exécution ; son `contextId` est celui du message, ou un nouveau. Sauf si le `configuration.returnImmediately` de la requête est vrai, l’hôte répond une fois l’exécution terminée ou en attente ; sinon, immédiatement.
- **`GetTask`**, qui répond avec la tâche dans son état actuel, et **`CancelTask`**, qui annule l’exécution (5.8) et répond avec la tâche.

L’état de la tâche suit le statut de l’exécution : `running`, `waiting_human` et `waiting_event` correspondent à `TASK_STATE_WORKING`, puisque ce qu’attend l’exécution relève de l’hôte ; `completed` correspond à `TASK_STATE_COMPLETED`, avec un artefact nommé `output` dont l’unique partie `data` est la sortie de l’exécution : les données de ses jetons achevés fusionnées, sans les propriétés dont le nom commence par `_` et sans les enregistrements propres au moteur de la sortie de chaque activité et de chaque décision (`activities`, `decisions`) ; `failed` correspond à `TASK_STATE_FAILED`, avec l’erreur comme message d’état ; `cancelled` correspond à `TASK_STATE_CANCELED`.

Une requête portant sur une tâche que l’hôte ne connaît pas reçoit l’erreur `-32001` ; l’annulation d’une tâche terminée, `-32002` ; un message qui prolonge une tâche existante, ainsi que toute autre méthode A2A, `-32004`, puisqu’une exécution ne reçoit plus d’entrée par A2A ; une méthode inconnue, `-32601` ; une requête dont l’`A2A-Version` n’est pas 1.x, `-32009`. L’exécution est réalisée sous les propres permissions de l’hôte : un appelant n’obtient aucun moyen de joindre un hôte ou d’exécuter un programme que le déploiement n’a pas autorisé.

### 28.9 Hors du champ

Le flux continu et les notifications push côté serveur ; les liaisons HTTP+JSON et gRPC d’A2A ; les cartes d’agent étendues et signées ; la satisfaction d’une demande d’authentification d’un agent (`TASK_STATE_AUTH_REQUIRED` fait échouer la tentative) ; la récupération du contenu des parties `url` et `raw`, qui sont transmises telles que reçues ; les versions d’A2A antérieures à 1.0.

### 28.10 Conformité

Le niveau `a2a` couvre 28.1 à 28.7. Ses cas sont des cas d’exécution (annexe A) avec des agents scénarisés : le cas donne la carte et les réponses de chaque agent, et l’exécuteur de tests tient le rôle de l’agent. Le service d’un workflow (28.8) est fixé par `sdk/typescript/tests/protocols_a2a.test.ts` et `sdk/python/tests/test_protocols_a2a.py`, dans lesquels le client de chaque SDK appelle l’hôte de l’autre SDK.

## 29. Hôtes qui partagent un stockage

Un hôte de parcours conserve son état de façon durable (19.10). Un seul hôte est un point de défaillance unique et représente le travail d’une seule machine. Cette section permet à plusieurs hôtes, dans plusieurs processus ou sur plusieurs machines, de conserver leur état dans un même **stockage partagé** et de prendre n’importe quel travail, avec le même résultat que produirait un seul hôte.

**La garantie.** Le résultat des opérations de tous les hôtes sur un stockage partagé est celui d’un certain ordre dans lequel elles se seraient exécutées une à une sur un seul hôte. En particulier, aucun événement n’est accepté deux fois, aucun événement accepté n’est perdu, un sujet n’a jamais deux instances actives d’un même parcours, chaque journal d’exécution et chaque enregistrement de parcours est numéroté à partir de 1 sans trou, quel que soit l’hôte qui en a écrit chaque partie, et l’ordre causal de 19.5 est respecté pour chaque sujet.

### 29.1 Le contrat du stockage

Une **opération** est une chose qu’un hôte fait pour le monde extérieur, avec tout ce qu’elle entraîne (19.5) : accepter un événement métier, laisser le temps passer, achever la tâche d’une personne, démarrer une exécution.

Ce que conserve un stockage (19.10 : les instances de parcours avec leurs enregistrements, les états des exécutions et l’instance à laquelle chacune appartient, les journaux d’exécution, les ids des événements acceptés, les événements publiés par les exécutions et pas encore acceptés) est divisé en **partitions**. Chaque instance et chaque exécution appartient à exactement une partition :

| Partition | Ce qu’elle contient |
|---|---|
| `subject:<key>` | Chaque instance de parcours dont la clé de sujet (19.1) est ce texte, quel que soit son parcours, et chaque exécution démarrée pour l’une d’elles |
| `run:<run id>` | Une exécution qui n’appartient à aucun parcours |

La clé de sujet est écrite sous forme de texte de la même façon par chaque hôte : un nombre entier sans partie décimale, `true` ou `false`, `null`, et toute autre valeur telle qu’écrite.

Un stockage DOIT donner à chaque opération :

1. **Une unité.** Ce que l’opération modifie (les instances et leurs enregistrements, les états des exécutions, les événements de journal, les ids des événements acceptés, les événements publiés non acceptés) est conservé en entier, ou rien ne l’est. Un stockage dont l’unité n’est pas atomique DOIT au moins ne jamais conserver un journal en retard sur l’état qui y fait référence (19.10).
2. **La détention.** Une opération détient une partition avant de la lire et jusqu’à ce que ce qu’elle a modifié soit conservé ou abandonné. Aucune autre opération ne lit pour modifier, ni ne modifie, une partition qu’une autre détient. Ce qu’une opération lit d’une partition qu’elle détient est ce qui a été conservé en dernier. Des opérations qui ne détiennent aucune partition en commun PEUVENT s’exécuter en même temps, sur un hôte ou sur plusieurs.
3. **L’acceptation unique.** L’enregistrement de l’id d’un événement comme accepté fait partie de l’unité de l’opération. Un id déjà enregistré, ou en cours d’enregistrement par une autre opération, n’est pas accepté à nouveau : la seconde opération attend la première, et si la première est conservée, l’événement est refusé.
4. **La recherche.** Le stockage trouve les exécutions qui attendent un événement d’un type donné, avec ce que chacune attend et sa corrélation (18.3), ainsi que les partitions dans lesquelles le temps agit à un instant donné ou avant : l’échéance d’une attente (18.3), la limite d’une étape (19.2), un travail soumis à un niveau de service (23.2).
5. **L’ordonnancement des attentes.** Une opération qui accepte un événement, et une opération qui conserve une exécution nouvellement en attente d’un événement que la première pourrait atteindre, sont ordonnées : soit la première ne cherche pas les exécutions en attente tant que la seconde n’a pas été conservée, soit la seconde ne conserve pas son attente pendant que la première cherche. Toutes deux désignent l’attente par sa **clé d’attente** : `wait:<type>`, ou `wait:<type>:<correlation key>=<correlation value>` pour une attente corrélée, la valeur étant écrite comme l’est une clé de sujet. Un événement cherche sous `wait:<type>` et sous la clé de chaque corrélation qu’utilisent les workflows enregistrés pour son type.
6. **La libération.** Lorsqu’un hôte s’arrête, plante ou perd le stockage pendant une opération, l’opération est abandonnée et les partitions qu’elle détenait sont libérées immédiatement ou dans un délai borné. Un hôte qui détient des partitions et dont on n’a pas de nouvelles pendant plus longtemps que son **bail** perd son opération de la même façon.
7. **Les versions.** Chaque instance et chaque exécution est conservée avec une version. Sa réécriture nomme la version qui a été lue ; le stockage la refuse si une autre opération l’a modifiée entre-temps, et l’opération est abandonnée.

Un hôte sur un stockage partagé DOIT, dans chaque opération :

- pour accepter un événement : enregistrer son id (point 3) ; détenir la partition de sujet de chaque parcours que concerne l’événement (19.5) ; détenir ses clés d’attente en mode partagé (point 5) ; détenir chaque partition contenant une exécution qui attend le type de l’événement avec une corrélation à laquelle l’événement correspond, en redemandant jusqu’à ce qu’aucune nouvelle partition n’apparaisse ; puis procéder comme le dit 19.5. Les événements que publient les exécutions de l’opération sont acceptés dans la même opération (19.5), chacun détenant à son tour ce dont il a besoin ;
- pour laisser le temps passer : détenir les partitions dans lesquelles le temps agit d’ici là et qu’aucune autre opération ne détient, et agir sur elles. Il PEUT laisser à un tic ultérieur une partition qu’une autre opération détient : ce qui est échu reste échu jusqu’à ce qu’un tic agisse dessus ;
- pour achever la tâche d’une personne : détenir la partition de l’exécution ;
- détenir les partitions qu’il connaît ensemble dans un ordre fixe (les hôtes de référence trient leurs noms), afin que deux opérations s’attendent rarement l’une l’autre ;
- ne travailler que sur ce qu’il a chargé sous sa détention dans cette opération, jamais sur une copie conservée d’une opération antérieure, et ne rien modifier hors des partitions qu’il détient ;
- avant de conserver une exécution nouvellement en attente d’un événement, détenir la clé de cette attente en mode exclusif (point 5) ;
- recommencer depuis le début une opération que le stockage a abandonnée parce qu’elle en a rencontré une autre (une version refusée, deux opérations s’attendant mutuellement), et signaler tout autre échec à son appelant sans rien conserver ;
- n’indiquer à son appelant qu’un événement a été accepté qu’une fois l’opération conservée. Un événement dont l’opération a été abandonnée n’a pas été accepté : son producteur le redonne, à n’importe quel hôte, et le point 3 rend cela sûr.

Les activités sont toujours exécutées au moins une fois (10.3) : une opération recommencée, ou une opération dont l’hôte s’est arrêté, réalise à nouveau les activités qu’elle avait réalisées. Les exécutions qui existaient avant l’opération le font sous les mêmes clés d’idempotence (10.4) ; les exécutions que l’opération a démarrées sont redémarrées sous de nouveaux ids d’exécution, puisque les premières n’ont jamais été conservées.

### 29.2 Des hôtes sur un même stockage

- Chaque hôte sur un stockage DOIT enregistrer les mêmes workflows et les mêmes parcours. Le stockage conserve leurs documents afin que chaque hôte puisse les enregistrer à partir de lui. Un hôte DOIT refuser de démarrer sur un stockage qui conserve une exécution non encore réglée, ou une instance, nécessitant une définition qu’il n’a pas enregistrée (19.10 ; pour une exécution, la version de son workflow sur laquelle elle se trouve, 25.1), et DOIT refuser, sans rien conserver, une opération qui en chargerait une.
- Une exécution qu’un hôte charge est reprise là où elle a été conservée, son journal se poursuivant au `seq` suivant. Une exécution conservée au repos, en attente d’une personne, d’un événement ou du temps, n’a pas été interrompue : elle n’est pas reprise, et aucun `run.resumed` n’est enregistré. Une exécution conservée au milieu d’une activité (une opération qui s’est arrêtée à sa limite d’étapes, ou un stockage dont l’unité n’est pas atomique) est poursuivie au tic suivant, avec `run.resumed` (10.3).
- Ce qu’un hôte lit hors d’une opération (listes, analyses, exports, mesures) est ce que contenait le stockage au moment de la lecture, et peut déjà avoir été dépassé par un autre hôte.
- La règle de 19.10 selon laquelle deux hôtes NE DOIVENT PAS travailler en même temps à partir du même état sauvegardé s’applique aux stockages qui ne satisfont pas 29.1, tels qu’un répertoire d’exécution. Un stockage qui le satisfait PEUT être ouvert par un nombre quelconque d’hôtes.

### 29.3 Deux implémentations du contrat

| | Répertoire d’exécution (19.10) | Stockage PostgreSQL (29.4) |
|---|---|---|
| Partitions | Une seule : le répertoire entier | Une par sujet et une par exécution hors parcours |
| Détention | `runtime.lock`, détenu par un hôte pendant toute sa vie | Verrous informatifs de portée transaction sur `awa:<partition>` |
| Une unité | Journaux complétés, puis `runtime.json` remplacé de façon atomique | Une transaction |
| Acceptation unique | Les ids dans `runtime.json` | La clé primaire de `awa_runtime.business_events` |
| Recherche | Chaque exécution et chaque instance est en mémoire | Colonnes `waits_for`, `waits` et `due_at` |
| Ordonnancement des attentes | Un seul hôte détient toutes les attentes | Verrous informatifs sur `awa:<wait key>`, partagés pour chercher et exclusifs pour conserver une nouvelle attente |
| Libération | Le verrou nomme son processus, et est repris une fois ce processus disparu | La base de données met fin à la session d’un hôte disparu ; le bail est le délai d’expiration des transactions inactives de la session |
| Versions | Inutiles : il n’y a qu’un hôte | Colonne `version`, réécrite `WHERE version` est celle qui a été lue |
| Plusieurs hôtes | Non | Oui |

### 29.4 Le stockage PostgreSQL

Les tables sont celles de la section « Runtime store » de `spec/ddl/awa.postgresql.sql`, dans le schéma `awa_runtime`. Un stockage les crée lui-même par des migrations, enregistrées dans `awa_runtime.migrations` avec l’hôte qui les a appliquées ; des hôtes qui démarrent ensemble appliquent chaque migration une seule fois entre eux. Une implémentation DOIT refuser d’ouvrir un stockage migré au-delà de ce qu’elle connaît.

| Table | Conserve |
|---|---|
| `definitions` | Les documents de workflow et de parcours, entiers : chaque version d’un workflow, identifiée par `kind`, `id` et `version` (25.1), et un parcours une seule fois, avec `version` vide |
| `business_events` | Chaque événement accepté, identifié par son id, avec l’hôte qui l’a accepté |
| `journey_instances` | Chaque instance entière (`document`, 19.4), sa partition, `version`, et `due_at`, lorsque son étape peut dépasser sa limite |
| `journey_events` | L’enregistrement de chaque instance, une ligne par événement de parcours |
| `runs` | L’état de chaque exécution (`checkpoint`, 10.3), ses événements publiés non acceptés (`outbox`), sa partition, `version`, les types d’événements qu’elle attend (`waits_for`) avec leurs corrélations (`waits`), et `due_at` |
| `journal_events` | Le journal de chaque exécution (section 9), une ligne par événement, identifiée par l’exécution et le `seq` |

Une opération est une transaction au niveau d’isolation read committed. Une partition est détenue avec `pg_advisory_xact_lock(hashtextextended('awa:' || partition, 0))`, une partition échue est prise avec `pg_try_advisory_xact_lock`, une clé d’attente est détenue avec `pg_advisory_xact_lock_shared` ou `pg_advisory_xact_lock`. Le bail est l’`idle_in_transaction_session_timeout` de la session, cinq minutes sauf configuration contraire : plus long que ne devrait durer toute activité, puisqu’un hôte qui attend une activité reste silencieux envers la base de données. Le texte est en UTF-8.

Les hôtes de référence désignent le stockage par une URL, `postgres://…`, donnée par l’option `--store` à `awa serve` et aux commandes `awa journey`, ou dans la variable d’environnement `AWA_RUNTIME_STORE`. Ce n’est pas `AWA_DATABASE_URL`, qui désigne la base de données des tâches destinées aux personnes.

### 29.5 Des implémentations qui partagent un stockage

Un stockage conserve les formes que définit cette spécification : les instances comme en 19.4, les événements de journal comme en section 9, les événements métier sous la forme de 18.1, les documents tels qu’écrits. L’état d’une exécution est le point de reprise de 10.3, dont cette spécification laisse les `metadata` en partie aux implémentations. Des hôtes d’implémentations différentes PEUVENT partager un stockage lorsqu’ils lisent et écrivent les états d’exécution les uns des autres, et écrivent les clés de sujet, les valeurs de corrélation et les clés d’attente sous forme de texte de la même façon (29.1). Des hôtes d’implémentations qui ne le font pas NE DOIVENT PAS partager un stockage : chacun reprendrait des exécutions qu’il ne peut pas poursuivre fidèlement.

Les SDK TypeScript et Python partagent des stockages : ils exécutent les mêmes migrations, conservent les mêmes formes, et sont testés ensemble sur un même stockage, chacun reprenant des exécutions que l’autre a commencées.

### 29.6 Hors du champ

- La façon dont les événements parviennent aux hôtes : n’importe quel hôte peut recevoir n’importe quel événement, par une file d’attente, un répartiteur de charge ou une personne. Redonner un événement après un échec relève du producteur.
- Le travail sur un même sujet se fait une opération à la fois. Les hôtes se partagent le travail entre sujets, pas au sein d’un même sujet.
- Les activités s’exécutent au moins une fois (29.1) ; les effets de bord hors du stockage sont rendus sûrs par les clés d’idempotence (10.4), non par le stockage.
- La disponibilité propre de la base de données : réplication, basculement et sauvegardes.
- Le transfert d’un répertoire d’exécution vers un stockage partagé.
- Les horloges : les hôtes sont supposés s’accorder suffisamment sur l’heure. Une échéance prend effet au premier tic qui a lieu à son instant ou après, sur quelque hôte que ce soit.

### 29.7 Conformité

Le niveau `shared_store` a ses propres cas, dans `spec/conformance/shared-store/` (annexe A) : des scénarios que plusieurs hôtes jouent contre un même stockage, indiquant quel hôte prend quel événement, quels événements arrivent au même moment, et quand un hôte s’arrête. Une implémentation ne revendique ce niveau qu’avec un stockage que plusieurs hôtes peuvent partager, et y exécute les cas.

## 30. Identité et autorisation

Un rôle indique quel genre d’acteur réalise une activité (8.2). Il n’indique pas qui. Cette section indique qui : qui a démarré une exécution, quel agent a réalisé une activité, quelle personne a achevé une tâche. Elle indique comment un hôte les connaît, comment un déploiement décide s’ils peuvent agir, à quels endroits le moteur pose la question, et ce qu’il enregistre, afin qu’une exécution puisse montrer qui a fait quoi et qui a été refusé.

La décision appartient au déploiement, dans une politique d’autorisation déclarative que chaque implémentation évalue de la même façon. Un déploiement qui utilise son propre moteur de politiques peut le brancher (30.7) ; la politique d’autorisation intégrée est la référence.

### 30.1 Principaux

Un **principal** est quiconque agit : une personne, un agent IA, un robot, une application ou un service.

| Champ | Signification |
|---|---|
| `id` | Identifie le principal au sein du déploiement. Obligatoire |
| `kind` | `person`, `ai_agent`, `robot`, `application` ou `service`. Obligatoire |
| `name` | À l’intention d’une personne qui le lit |
| `attributes` | Un objet qu’une politique d’autorisation teste : `roles` et `groups` (listes de textes) par convention, et toute autre chose, telle que `clearance` ou `department` |

Un hôte connaît les principaux de trois façons.

**Par la requête authentifiée**, pour les personnes qui achèvent des tâches et pour les appelants qui démarrent des exécutions, publient des événements ou lisent des journaux. Une requête authentifiée par un JWT est le principal dont l’`id` est la revendication `sub` ; dont le `kind` est la revendication `kind` lorsqu’elle est l’un des cinq genres, et `person` sinon ; dont le `name` est la revendication `name` ; dont l’attribut `roles` est l’union des revendications `roles` (une liste) et `role` (une valeur) ; et dont les autres attributs sont les autres revendications, à l’exception des revendications enregistrées `iss`, `sub`, `aud`, `exp`, `nbf`, `iat` et `jti`. Une requête authentifiée par une clé d’API est le principal que l’hôte associe à la clé ; les serveurs de référence en font `{"id": <the key's user>, "kind": "application", "attributes": {"roles": [<its role>], "permissions": [...]}}`. Une requête non authentifiée, lorsque l’hôte n’exige pas d’authentification, est le principal `{"id": "anonymous", "kind": "application"}`.

**Par le déploiement**, pour les agents, robots et applications qui réalisent des activités, et pour les agents joints sur A2A (section 28). Les `principals` de la section `authorization` du déploiement (30.2) sont des identités :

| Champ | Signification |
|---|---|
| `id`, `kind`, `name`, `attributes` | Comme ci-dessus |
| `acts_for` | `activities` et `roles`, chacun par id ou par nom ; `actor_types` ; `agents`, par URL de carte d’agent |
| `credentials` | En-têtes envoyés avec les requêtes de l’identité. Dans leurs valeurs, `{{secret:NAME}}` est remplacé comme en 17.2 |

Le principal qui réalise une activité dont l’acteur n’est pas une personne est la première identité, dans l’ordre de la liste, qui agit pour l’activité ; à défaut, la première qui agit pour son agent sur A2A ; puis pour son rôle ; puis pour son type d’acteur. S’il n’y en a aucune, c’est le principal `{"id": <the agent card URL>, "kind": "ai_agent"}` pour un agent sur A2A, et sinon `{"id": "<actor_type>:<role_id>", "kind": <the kind of the actor type>}`, sans attributs : `human` correspond à `person`, et les autres types d’acteur correspondent aux genres de même nom.

Les `credentials` d’une identité sont envoyés avec ses appels d’outils `http` (17.2) et avec chaque requête à son agent sur A2A (28.1). Les noms d’en-têtes sont comparés sans tenir compte de la casse, et un justificatif remplace un en-tête de même nom que fixe le document de workflow : dire qui est l’agent revient au déploiement. Les secrets sont ceux que le déploiement fournit pour les outils, ou pour les agents. Les justificatifs ne sont jamais journalisés, et ils ne sont pas envoyés avec les liaisons `jsonrpc`, `command`, `mcp` ou `grpc`.

**L’hôte lui-même.** Ce que l’hôte fait pour son propre compte, sans nommer qui l’a demandé, est fait en tant que **principal de l’hôte** : `{"id": "host", "kind": "service"}`, sauf si le déploiement en nomme un autre comme `host_principal`. Une exécution que démarre un parcours (19.3) est démarrée par l’hôte. Un programme qui intègre un moteur et démarre une exécution, ou donne la réponse d’une personne, sans principal, le fait en tant qu’hôte.

Lorsqu’une requête ne nomme un principal que par son id, comme lorsqu’une tâche est attribuée à quelqu’un, le principal est l’entrée du déploiement pour cet id, avec ses attributs, ou une `person` de cet id sans attributs.

### 30.2 La politique d’autorisation

La politique d’autorisation fait partie du déploiement, dans sa section `authorization`, à côté de ce que le déploiement permet aux outils et aux agents de joindre (17.4, 28.2) :

| Champ | Signification |
|---|---|
| `principals` | Les identités de 30.1 |
| `policy` | `rules`, `separation_of_duties` et `four_eyes` |
| `classifications` | La classification des données des workflows et des activités, par id ou par nom |
| `record_allows` | `true` pour journaliser les décisions qui autorisent aussi bien que les refus (30.6). Par défaut `false` |
| `host_principal` | Le principal de l’hôte (30.1) |

Un document de workflow ne porte aucune politique d’autorisation. Qui peut agir dans un workflow relève de la décision de l’organisation qui le déploie, change sans que le workflow change, et diffère entre les déploiements d’un même workflow ; une politique d’autorisation placée dans le document serait un second endroit à auditer, que quiconque modifie le workflow pourrait changer. Une politique d’autorisation nomme les activités et les rôles par id ou par nom, afin qu’elle se lise comme le workflow.

Une **règle** a :

| Champ | Signification |
|---|---|
| `id` | Unique au sein de la politique d’autorisation, parmi les règles, les séparations des fonctions et les règles des quatre yeux |
| `effect` | `allow` ou `deny` |
| `actions` | Les actions qu’elle concerne, ou `["*"]` pour toutes les actions |
| `subject` | Les principaux qu’elle concerne. Absent : tous |
| `resource` | Les ressources qu’elle concerne. Absent : toutes |
| `condition` | Une expression de condition (section 6). Absente : vraie |

Les **actions** sont fixées :

| Action | Effectuée lorsque |
|---|---|
| `start_run` | Une exécution est démarrée |
| `perform_activity` | Un agent, un robot ou une application réalise une activité |
| `reach_agent` | Le moteur envoie le travail d’une activité à un agent sur A2A |
| `call_tool` | Un acteur appelle un outil |
| `claim_task` | Une tâche est attribuée à un principal, qui la détient alors |
| `assign_task` | Un principal attribue une tâche à un autre |
| `complete_task` | Une personne achève ou rejette une tâche |
| `approve` | Une personne approuve une tâche soumise à une règle des quatre yeux |
| `answer_agent` | Quelqu’un donne l’entrée qu’un agent sur A2A a demandée (28.6) |
| `publish_event` | Quelqu’un donne à l’hôte un événement métier (18) |
| `read_journal` | Quelqu’un lit le journal d’une exécution |
| `cancel_run` | Quelqu’un retire une exécution (5.8), lorsqu’un hôte le propose |
| `migrate_run` | Quelqu’un déplace une exécution vers une autre version de son workflow, lorsqu’un hôte le propose |

Un `subject` correspond à un principal lorsque chacun de ses champs correspond : `ids`, l’id du principal figure dans la liste ; `kinds`, son genre figure dans la liste ; `roles` et `groups`, l’un de ses attributs `roles` ou `groups` figure dans la liste ; `attributes`, pour chaque nom donné, l’attribut de ce nom du principal, ou l’une de ses valeurs lorsque c’est une liste, est égal à la valeur donnée, ou à l’une des valeurs données lorsque c’est une liste. Les valeurs sont comparées en tant que valeurs JSON.

La **ressource** d’une action est ce sur quoi elle porte : `workflow_id` et `workflow_name` ; pour une activité, `activity_id`, `activity_name`, `role_id` et, lorsque le rôle est connu, `role_name` ; `classification`, l’entrée de l’activité dans `classifications`, sinon celle de son workflow ; et, selon ce dont dispose l’action, `run_id`, `tool` et `link` (17.5), `agent` (l’URL de la carte), `task_id` et `event_type`. La `resource` d’une règle correspond lorsque chacun de ses champs correspond : `workflows`, `activities` et `roles` énumèrent un id ou un nom de la ressource ; `tools`, `agents` et `classifications` énumèrent ceux de la ressource.

Une `condition` est évaluée sur un objet à quatre propriétés : `principal` (`id`, `kind`, `name` et `attributes`), `resource`, `run` et `action`. `run` désigne les données de l’exécution là où la décision est prise : les données du jeton dans une exécution, l’entrée d’une exécution en cours de démarrage, les entrées d’une tâche dans une file de tâches. `principal.attributes.clearance >= 3` et `run.amount < 10000` sont des conditions.

L’`authorization` d’un déploiement DOIT être validée lorsqu’elle est chargée, et refusée, en nommant chaque problème, lorsqu’une règle a un champ ou une action inconnus, une condition qui n’est pas une expression valide, ou un id utilisé deux fois, et lorsque les autres exigences de cette section ne sont pas satisfaites. Un hôte NE DOIT PAS démarrer avec une `authorization` qu’il a refusée.

### 30.3 Décider

La décision sur une action suit le principe **le refus l’emporte, avec refus par défaut** :

1. Une règle s’applique lorsque l’une de ses `actions` est l’action et que ses `subject`, `resource` et `condition` correspondent tous.
2. Une séparation des fonctions ou une règle des quatre yeux refuse comme indiqué ci-dessous.
3. Si quoi que ce soit refuse, l’action est refusée, et la décision nomme le premier élément qui a refusé : dans l’ordre de `rules`, puis de `separation_of_duties`, puis de `four_eyes`.
4. Sinon, si une règle autorise, l’action est autorisée, et la décision nomme la première règle qui l’a autorisée.
5. Sinon l’action est refusée, et la décision ne nomme aucune règle.

Une décision comporte `decision` (`allow` ou `deny`), `rule` (son id, absent lorsqu’aucune règle n’a décidé), `reason` (`rule`, `no_rule`, `separation_of_duties`, `four_eyes` ou `decider_error`) et un `message` dont la formulation appartient à l’implémentation. Une décision ne dépend que de l’action, du principal, de la ressource, des données de l’exécution et de l’enregistrement de l’exécution : la même requête est décidée de la même façon par chaque implémentation, à chaque fois.

**Séparation des fonctions.** Une entrée de `separation_of_duties` a un `id`, les `activities` d’un ensemble (au moins deux, par id ou par nom), les `actions` qu’elle régit (`perform_activity`, `complete_task` et `approve`, sauf si elle en nomme moins), et `includes_starter`. Elle refuse une action régie sur une activité de l’ensemble à un principal qui, dans la même exécution, a réalisé une autre activité de l’ensemble ; avec `includes_starter: true`, elle la refuse aussi au principal qui a démarré l’exécution, et l’ensemble peut alors ne nommer qu’une seule activité. La personne qui a soumis une demande d’indemnisation ne peut pas l’approuver ; le demandeur ne peut pas approuver sa propre demande. Un principal a réalisé une activité lorsque son achèvement le nomme (30.6) : l’agent qui l’a réalisée, la personne qui a achevé sa tâche, et chaque approbateur soumis à une règle des quatre yeux. Réaliser à nouveau la même activité, comme dans une boucle, n’est pas une infraction.

**Quatre yeux.** Une entrée de `four_eyes` a un `id`, les `activities` qu’elle couvre et `approvals`, un nombre entier d’au moins 2. La réponse d’une personne à la tâche d’une activité couverte est une **approbation** : l’action décidée est `approve`, et non `complete_task`. Une approbation autorisée est conservée avec le jeton, et le jeton continue d’attendre jusqu’à ce que `approvals` principaux distincts aient approuvé ; la réponse qui complète le compte achève l’activité, dont la sortie est la fusion des réponses dans l’ordre où elles ont été données, la propriété d’une réponse ultérieure remplaçant celle d’une réponse antérieure. Une approbation par un principal qui a déjà approuvé cette tâche est refusée par la règle des quatre yeux. Les approbations déjà données survivent à un point de reprise et à une reprise (10.3), comme le jeton.

**Sans politique d’autorisation.** Lorsque l’`authorization` du déploiement n’a pas de `policy` (ni d’autre décideur, 30.7), rien n’est décidé et rien n’est refusé. Les principaux de 30.1 sont tout de même enregistrés (30.6). Lorsque le déploiement n’a aucune `authorization`, rien de cette section ne s’applique.

### 30.4 Points d’application

Sous une politique d’autorisation, un moteur et un hôte DOIVENT poser la question avant chacun des points suivants, et NE DOIVENT PAS effectuer l’action lorsque la décision est un refus :

| Point | Action | Principal | En cas de refus |
|---|---|---|---|
| Une exécution est démarrée | `start_run` | L’appelant, ou l’hôte (30.1) | Aucune exécution n’est créée et rien n’est journalisé. L’appelant est refusé avec `FORBIDDEN` |
| Avant la première tentative de chaque passage d’un jeton par une activité dont l’acteur n’est pas une personne, y compris le passage qui donne à un agent l’entrée qu’il a demandée (28.6) | `perform_activity` | L’identité qui la réalise (30.1) | L’activité n’est pas démarrée : pas d’`activity.started`. Le jeton échoue avec `FORBIDDEN` |
| Avant que le moteur lise la carte d’un agent sur A2A ou lui envoie quoi que ce soit, après `perform_activity` | `reach_agent` | L’identité de l’agent | Rien n’est envoyé. Le jeton échoue avec `FORBIDDEN` |
| Un appel d’outil, après les permissions du déploiement (17.3, étape 3) | `call_tool` | Le principal qui réalise l’activité | L’appel est refusé : `tool.failed` avec `invoked: false` et le code `FORBIDDEN`, renvoyé à l’acteur. Il ne fait pas échouer l’activité |
| La réponse d’une personne parvient à l’exécution (5.6) | `complete_task`, ou `approve` sous une règle des quatre yeux | Qui répond | Rien de la réponse n’est appliqué, et le jeton continue d’attendre. L’appelant est refusé avec `FORBIDDEN` |
| Une tâche d’une file de tâches est attribuée | `claim_task` pour l’attributaire ; `assign_task` pour l’appelant, lorsque l’appelant n’est pas l’attributaire | | La tâche est inchangée. `FORBIDDEN` |
| Une tâche d’une file de tâches est achevée ou rejetée | `complete_task` | L’appelant | La tâche est inchangée. `FORBIDDEN` |
| L’entrée d’un agent est donnée ; un événement métier est publié ; un journal est lu ; une exécution est annulée ou migrée, lorsqu’un hôte le propose | `answer_agent`, `publish_event`, `read_journal`, `cancel_run`, `migrate_run` | L’appelant | `FORBIDDEN` |

Une exécution enfant (section 24) n’est pas décidée comme `start_run` : la démarrer est la façon dont son parent réalise l’activité d’appel, qui est décidée comme toute activité. Son `run.started` nomme comme `principal` quiconque a démarré l’exécution de profondeur 0 au-dessus d’elle. La réponse d’une personne à une tâche d’une exécution enfant, donnée par l’intermédiaire de son parent (24.4), est décidée dans l’exécution enfant, pour qui répond, comme dans toute exécution. Un hôte qui offre un workflow comme agent A2A (28.8) décide `start_run` pour l’appelant dont le message démarre une exécution et `cancel_run` pour l’appelant qui annule sa tâche.

Les nouvelles tentatives d’une activité (10.1, 7.4, 11.3) sont des tentatives du même passage et ne sont pas décidées à nouveau. La tentative qui reprend la tâche d’un agent après que l’hôte lui a donné une entrée (28.6) poursuit le passage et n’est pas non plus décidée à nouveau. Un gestionnaire de compensation (13.6) est exécuté par le moteur pour défaire un travail déjà autorisé, et n’est pas décidé.

Une file de tâches qui n’héberge pas l’exécution décide avec les entrées de la tâche comme données de l’exécution et sans l’enregistrement de l’exécution : la séparation des fonctions et les règles des quatre yeux sont appliquées lorsque la réponse parvient à l’exécution, qui peut encore la refuser.

L’autorisation vient après l’authentification et ne la remplace jamais. Un hôte qui exige une authentification refuse une requête non authentifiée comme auparavant ; une politique d’autorisation ne peut que refuser davantage.

### 30.5 Erreurs

Un refus échoue avec le code d’erreur `FORBIDDEN`. Il est distinct de `PERMISSION_DENIED`, qui indique que le déploiement ne permet à rien de joindre un hôte ou d’exécuter un programme (17.4, 28.2), qui que ce soit qui le demande. Un jeton qui échoue avec `FORBIDDEN` ne fait pas l’objet d’une nouvelle tentative, quoi que dise sa politique de nouvelles tentatives. Un hôte HTTP répond à un refus par le statut 403 et un corps qui contient `code: "FORBIDDEN"`, un `message`, et la `decision` avec son `action` ainsi que l’`id` et le `kind` du principal. Un hôte DEVRAIT consigner dans ses logs un refus qui n’appartient à aucune exécution, tel qu’un démarrage refusé ou un refus dans une file de tâches, puisqu’il n’a aucun journal où aller.

### 30.6 Enregistrement

Ce qu’enregistre une exécution dit qui a fait quoi :

| Événement | Porte |
|---|---|
| `run.started` | `principal` : qui a démarré l’exécution |
| `activity.started`, `activity.completed` | `principal` : l’identité qui a réalisé l’activité, lorsque son acteur n’est pas une personne |
| `token.resumed`, `activity.completed` | `principal` : qui a répondu à la tâche d’une personne ; sous une règle des quatre yeux, `approvals` sur `activity.completed` : chaque approbateur, dans l’ordre |
| `run.migrated` | `principal` : qui a déplacé l’exécution vers une autre version (25.3) |
| `authorization.decided` | Une décision, comme ci-dessous |

Ces éléments sont enregistrés dès que le déploiement a une section `authorization`, avec ou sans politique d’autorisation. Un principal est journalisé uniquement par son `id` et son `kind` ; ses attributs, qui peuvent être des données personnelles, et ses justificatifs, jamais.

`authorization.decided` est un événement `execution` portant le `token_id`, le `node_id` et, pour un appel d’outil, l’`attempt` qu’il concerne, ainsi que `data` :

| Champ | Contenu |
|---|---|
| `action` | L’action décidée |
| `decision` | `allow` ou `deny` |
| `principal` | `id` et `kind` |
| `resource` | La ressource de 30.2 |
| `rule`, `reason`, `message` | Comme en 30.3 |
| `approval` | Pour une approbation sous une règle des quatre yeux, `given` (combien, celle-ci comprise) et `required` |

Un moteur DOIT enregistrer un refus au sein d’une exécution, DOIT enregistrer chaque approbation autorisée sous une règle des quatre yeux, et enregistre les autres décisions qui autorisent lorsque le déploiement fixe `record_allows`. La décision de démarrer une exécution n’est pas journalisée : un démarrage refusé n’a pas d’exécution, et un démarrage autorisé nomme son principal sur `run.started`.

L’enregistrement sur lequel se décide une séparation des fonctions est celui de l’exécution elle-même : les principaux qui ont achevé ses activités, conservés avec l’exécution à travers les points de reprise, la reprise (10.3) et la migration (25.3). Une exécution de profondeur 0 et ses exécutions enfants (section 24) forment un seul enregistrement : dans chacune d’elles, une séparation des fonctions se décide sur les activités achevées dans toutes, y compris celles des exécutions enfants terminées (24.8), et `includes_starter` désigne quiconque a démarré l’exécution de profondeur 0.

### 30.7 Autres décideurs

Un déploiement PEUT remplacer la politique d’autorisation intégrée par un autre **décideur** : une fonction qui reçoit la requête (`action`, `principal` avec ses attributs, `resource`, `run`, et `history` : `started_by`, les activités `performed` avec les ids de leurs principaux, et les `approvals` déjà données) et renvoie une décision de 30.3. C’est le point d’extension pour un moteur de politiques externe, tel que Open Policy Agent ou Cedar ; la façon dont la requête se traduit dans l’entrée de ce moteur relève du déploiement. Le moteur applique et enregistre les décisions d’un décideur exactement comme celles de la politique d’autorisation intégrée. Un décideur qui échoue, ou qui renvoie autre chose qu’une décision, refuse, avec la raison `decider_error` : un moteur DOIT échouer en mode fermé.

Les implémentations de référence prennent un décideur sous `authorization.decider` dans les options du moteur, un objet doté de `decide(request)` ; en TypeScript, il peut renvoyer une promesse.

### 30.8 Hors du champ

La façon dont les personnes se connectent et dont les jetons d’authentification sont émis : les flux OAuth 2.0 et OpenID Connect, le renouvellement des jetons, les algorithmes de signature autres que le HS256 des serveurs de référence. Le provisionnement des principaux et la synchronisation d’un annuaire (SCIM, LDAP). La délégation et le fait d’agir au nom d’un autre. La récupération d’attributs au moment d’une décision. Les obligations et conseils attachés aux décisions. L’administration des politiques d’autorisation : leurs versions, leur distribution et leur revue. Les justificatifs pour les liaisons `jsonrpc`, `command`, `mcp` et `grpc`. Le masquage de champs de données selon leur classification. Qui peut voir quelles tâches dans une liste, et qui peut lire ou enregistrer des définitions.

### 30.9 Conformité

Le niveau `authorization` couvre 30.1 à 30.6. Ses cas se trouvent dans `spec/conformance/authorization/` (annexe A) : un workflow, l’`authorization` d’un déploiement, une exécution jouée étape par étape par des principaux nommés, et les décisions, codes d’erreur et entrées du journal qui doivent en résulter. Les routes HTTP, les justificatifs, les autres décideurs et leurs échecs, ainsi que la reprise, sont fixés par `sdk/typescript/tests/authorization.test.ts` et `sdk/python/tests/test_authorization.py`.

## 31. Garde-fous

La vérification (section 7) et les contrats de résultat (section 11) jugent si un résultat est juste. Un **garde-fou** juge si quelque chose peut seulement passer : si une entrée peut atteindre un agent IA, si une sortie peut en sortir, si un appel d’outil peut s’exécuter et si ce qu’un outil a renvoyé peut être retransmis. Il applique un contrôle à cette valeur à l’exécution et, lorsque le contrôle trouve quelque chose, effectue une action déclarée : bloquer, masquer, faire une nouvelle tentative avec retour, escalader vers une personne, ou alerter.

Les garde-fous sont déclaratifs. Un document les énonce, un déploiement ajoute les siens, et un moteur du niveau `guardrails` applique les uns et les autres de la même façon quelle que soit l’implémentation qui les exécute, enregistre chaque fois que l’un d’eux agit, et n’enregistre jamais ce qu’il a trouvé.

### 31.1 Où les garde-fous sont déclarés

Un garde-fou est déclaré dans une liste `guardrails` sur l’un des éléments suivants :

| Déclaré sur | S’applique à |
|---|---|
| Le déploiement | Chaque exécution que réalise le moteur. Un document ne peut ni le retirer ni l’affaiblir |
| Le workflow | Chaque activité du workflow, et chaque appel d’outil qu’elles font |
| Un rôle | Chaque activité de ce rôle, et chaque appel d’outil qu’elles font |
| Une activité | Cette activité, et chaque appel d’outil qu’elle fait |
| Un outil (17.1) | Chaque appel de cet outil, quel que soit l’acteur de l’activité |

Un garde-fou déclaré sur le déploiement, le workflow, un rôle ou une activité s’applique aux points de contrôle `input` et `output` aux activités dont le type d’acteur figure parmi ses `actor_types`, par défaut `["ai_agent"]`, et aux points de contrôle `tool_call` et `tool_result` aux appels d’outils de ces activités, restreints aux outils nommés dans ses `tools` lorsqu’il en a. Un garde-fou déclaré sur un outil ne s’applique qu’aux appels de cet outil, aux points de contrôle `tool_call` et `tool_result` ; tout autre point de contrôle sur un outil est une erreur (31.11). Le rôle d’une activité est celui que nomme son `role_id`, parmi les rôles du document et ceux que fournit le déploiement (12.3).

Les garde-fous d’un déploiement sont donnés au moteur avec sa configuration (les SDK de référence les prennent dans l’option `guardrails`). Ce sont des garde-fous de la même forme que ceux d’un document.

### 31.2 Le garde-fou

| Champ | Signification |
|---|---|
| `id` | UUID. Unique parmi les garde-fous du document |
| `name` | Facultatif. Repris par l’enregistrement |
| `stages` | Un ou plusieurs de `input`, `output`, `tool_call`, `tool_result` (31.3) |
| `check` | Ce qui est recherché (31.4). Un objet doté d’un `kind` |
| `action` | `block`, `redact`, `retry_with_feedback`, `escalate` ou `warn` (31.5) |
| `actor_types` | Les types d’acteur des activités auxquelles il s’applique. Par défaut `["ai_agent"]`. Non utilisé sur un outil |
| `tools` | Les noms des outils auxquels il s’applique à `tool_call` et `tool_result`. Par défaut : tous les outils. Non utilisé sur un outil |
| `fields` | Des chemins (6.2) dans la valeur contrôlée, uniquement à travers des propriétés d’objet. Lorsqu’ils sont donnés, les contrôles `personal_data`, `deny_list`, `prompt_injection` et `size` n’examinent que ce que contiennent ces chemins ; les constats conservent leur chemin dans la valeur entière. Au point de contrôle `output`, les chemins partent du résultat (11.1), de sorte que `notes` désigne le même champ, que ce que renvoie l’acteur porte son résultat sous `output` ou non |
| `replacement` | Pour `redact` : le texte qui remplace chaque correspondance, dans lequel `{category}` est remplacé par la catégorie de la correspondance. Par défaut `[REDACTED:{category}]` |

### 31.3 Points de contrôle

| Point de contrôle | La valeur contrôlée | Quand |
|---|---|---|
| `input` | L’entrée que l’acteur est sur le point de recevoir : les données du jeton sans les propriétés réservées au moteur (5.2), avec les contextes que reçoit l’activité (22.2) sous `_contexts` | Une fois pour chaque passage d’un jeton par l’activité, après que ses contextes et ses connaissances ont été rassemblés et avant la première tentative. Un garde-fou `input` n’est pas une tentative : les nouvelles tentatives et les tentatives avec retour ne contrôlent pas à nouveau l’entrée |
| `output` | Le résultat de l’acteur sans les propriétés réservées au moteur, avec ce qu’il écrit dans les contextes (22.3) sous `_context_writes` | À chaque tentative qui renvoie un résultat, **avant le contrat de résultat (11.3) et avant la vérification (section 7)**. Ce que renvoie l’acteur sans être encore un résultat (la tâche d’une personne encore en suspens, 5.6 ; un agent qui demande une entrée, 28.6) n’est pas contrôlé |
| `tool_call` | Les arguments d’un appel | Entre les étapes 1 et 2 de 17.3 : après le refus d’un outil inconnu et du budget d’appels, avant que les arguments soient validés, les permissions appliquées et `tool.invoked` enregistré |
| `tool_result` | Le résultat d’un appel qui a abouti | Entre les étapes 5 et 6 de 17.3 : après l’exécution de la liaison, avant que `tool.completed` soit enregistré et le résultat donné à l’acteur |

*Figure 31-1 (informative). Où les quatre points de contrôle contrôlent une valeur pendant une tentative de l’activité d’un agent IA.*

```mermaid
sequenceDiagram
    autonumber
    participant E as Engine
    participant G as Guardrails
    participant A as AI agent
    participant T as Tool
    E->>G: input: what the agent is about to be given
    G-->>E: warn, redact, block or escalate
    E->>A: the input, as the guardrails left it
    A->>E: asks for a tool call
    E->>G: tool_call: the arguments
    G-->>E: warn, redact or block
    E->>T: the call (17.3)
    T-->>E: the result, such as a web page, an e-mail or a document
    E->>G: tool_result: what the tool returned
    G-->>E: warn, redact or block
    E->>A: the result, as the guardrails left it
    A->>E: the agent's result
    E->>G: output: the agent's result
    G-->>E: warn, redact, retry with feedback, block or escalate
    E->>E: outcome contract (11.3), then verification (7)
```

Le point de contrôle `tool_result` contrôle ce qu’un agent lit du monde avant que l’agent ne le lise. Un texte contenu dans une page web, un courriel ou un document peut porter des instructions écrites à l’intention de l’agent (une injection de prompt indirecte), et le point de contrôle `input` ne contrôle que l’entrée avec laquelle l’activité commence. L’AEP 0002 consigne cette décision.

Comme un garde-fou de sortie s’exécute en premier, le contrat et la vérification voient la sortie telle que les garde-fous l’ont laissée, et une sortie qu’un garde-fou a bloquée n’est jamais jugée. Les contrôles `json_schema`, `allowed_values` et `topic` au point de contrôle `output` s’appliquent au résultat (11.1) ; les autres contrôles s’appliquent à la valeur entière indiquée dans le tableau.

Les points de contrôle `tool_call` et `tool_result` s’appliquent aussi aux appels d’un gestionnaire de compensation (13.6), qui est exempté des décisions d’autorisation (30.4) mais pas des garde-fous.

Un garde-fou de point de contrôle `input` ou `output` ne s’applique pas à une activité réalisée par une personne qui répond à une escalade (31.5), ni à une décision humaine donnée lorsqu’un jeton reprend (5.6). Les termes d’un contrat de résultat continuent de les lier (11.5).

### 31.4 Contrôles

Chaque contrôle est déterministe, sauf `model` et `classifier`, dont le résultat est ce que dit le modèle ou le classifieur. Un contrôle soit ne trouve rien, soit produit des **constats**. Un constat a une `category` et, lorsqu’il en a, le `path` de ce qu’il concerne dans la valeur contrôlée, sous forme de JSON Pointer (RFC 6901), et, pour une correspondance dans une chaîne, le `start` et l’`end` de la correspondance, comptés en points de code Unicode depuis le début de cette chaîne, `end` exclu.

| `kind` | Champs | Trouve |
|---|---|---|
| `personal_data` | `categories` : parmi `email`, `phone`, `iban`, `credit_card` (par défaut les quatre) ; `patterns` : des motifs personnalisés, chacun formé d’un `name` et d’un `pattern` | Les correspondances des motifs intégrés de 31.4.1 et des motifs personnalisés. La catégorie d’un motif personnalisé est son `name` |
| `deny_list` | `terms` : des mots ou expressions ; `patterns` : des motifs personnalisés comme ci-dessus ; `whole_words` (par défaut true) | Chaque occurrence d’un terme, comparée sans tenir compte de la casse, et chaque correspondance d’un motif. Avec `whole_words`, un terme ne correspond que là où il n’est ni précédé ni suivi d’une lettre ASCII, d’un chiffre ou d’un trait de soulignement. La catégorie d’un terme est `term`, celle d’un motif son `name` |
| `prompt_injection` | `markers` : les ids des marqueurs de 31.4.2 (par défaut tous) ; `patterns` : des motifs personnalisés comme ci-dessus | Les correspondances des marqueurs et des motifs. La catégorie d’un marqueur est son id |
| `size` | `max_characters`, `max_tokens` (au moins l’un des deux) | Caractères : le nombre de points de code de toutes les chaînes de la valeur contrôlée. Jetons : ce nombre divisé par quatre et arrondi au supérieur, l’approximation que font les SDK de référence lorsqu’un fournisseur ne déclare aucune consommation. Un constat de catégorie `max_characters` ou `max_tokens`, avec `limit` et `actual`, pour chaque limite dépassée |
| `json_schema` | `schema` : un JSON Schema (2020-12) | Un constat de catégorie `schema` pour chaque erreur, avec le `path` de l’instance et le `keyword` qui a échoué. Jamais la valeur |
| `allowed_values` | `path` (6.2, propriétés d’objet uniquement), `values` | Un constat de catégorie `allowed_values` avec ce chemin lorsque la valeur qui s’y trouve est absente ou n’est égale à aucune des `values` (en tant que valeurs JSON) |
| `topic` | `allow` : des expressions de condition (section 6) | Un constat de catégorie `off_topic` lorsqu’aucune des expressions n’est vraie pour la valeur contrôlée. Une liste de sujets autorisés portant sur des données : les champs propres de la valeur (une intention, un produit, une classification qu’une activité antérieure a établie) disent de quoi elle traite |
| `model` | `instructions` : ce qu’il faut signaler ; `model` : une référence de modèle (12.1) ; `categories` : les catégories qu’il peut nommer | Ce que dit un modèle de garde (31.8) |
| `classifier` | `name` : un classifieur que le déploiement enregistre ; `config` : qui lui est transmis inchangé | Ce que dit le classifieur (31.8) |

Seules les chaînes sont examinées par les contrôles par motifs (`personal_data`, `deny_list`, `prompt_injection`) : les clés d’objet, les nombres et les booléens ne le sont pas. Les chaînes sont parcourues dans l’ordre du document : les propriétés d’un objet dans l’ordre où elles apparaissent, les éléments d’un tableau dans l’ordre.

Dans une même chaîne, les correspondances d’un motif sont trouvées de gauche à droite sans chevauchement, comme les trouve un moteur d’expressions régulières de type ECMAScript ou Python. Un candidat qui échoue à un contrôle suivant le motif (31.4.1) n’est pas une correspondance, et la recherche reprend après lui. Les motifs sont appliqués dans cet ordre : pour `personal_data`, `email`, `iban`, `credit_card`, `phone`, puis les motifs personnalisés ; pour `deny_list`, les termes, puis les motifs ; pour `prompt_injection`, les marqueurs dans l’ordre de 31.4.2, puis les motifs ; chaque liste dans l’ordre donné. Une correspondance qui chevauche une correspondance déjà retenue est écartée. Les constats sont ensuite placés dans l’ordre dans lequel leurs chaînes ont été parcourues, et, au sein d’une chaîne, dans l’ordre de `start`.

Un motif personnalisé DEVRAIT s’en tenir à la syntaxe qu’ECMAScript (avec le drapeau `u`) et le module `re` de Python lisent de la même façon : caractères littéraux, classes de caractères avec des plages ASCII, groupes, alternatives, quantificateurs et ancres. Un motif qui ne compile pas est une erreur du document (31.11).

#### 31.4.1 Données personnelles

| Catégorie | Motif | Suivi de |
|---|---|---|
| `email` | `[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}` | |
| `iban` | `(?<![A-Za-z0-9])[A-Z]{2}[0-9]{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?(?![A-Za-z0-9])` | Sans ses espaces, 15 à 34 caractères dont la clé de contrôle ISO 13616 est valide : les quatre premiers caractères déplacés à la fin, les lettres remplacées par 10 à 35, le nombre modulo 97 vaut 1 |
| `credit_card` | `(?<![0-9])[0-9](?:[ -]?[0-9]){12,18}(?![0-9])` | Ses chiffres passent le contrôle de Luhn |
| `phone` | `(?<![A-Za-z0-9+])(?:\+\|00)[1-9][0-9]{0,3}(?:[ .-]?\(?[0-9]{1,4}\)?){2,6}(?![A-Za-z0-9])` | 8 à 15 chiffres après le `+` ou le `00` |
| | `(?<![A-Za-z0-9])\(?[2-9][0-9]{2}\)?[ .-][0-9]{3}[ .-][0-9]{4}(?![A-Za-z0-9])` | |
| | `(?<![A-Za-z0-9])\(?0[1-9][0-9]{0,3}\)?(?:[ .-]?[0-9]{2,4}){2,4}(?![A-Za-z0-9])` | 9 à 11 chiffres |
| | `(?<![A-Za-z0-9+])(?<![0-9][ .-])\(?[2-9][0-9]{1,2}\)?([ -])[0-9]{2,3}(?:\1[0-9]{2}){2}(?![A-Za-z0-9])(?![ .-]?[0-9])` | |
| | `(?<![A-Za-z0-9])(?:(?:tele\|t\u00e9l\u00e9)?phone\|tel\|t\u00e9l\|mobile\|portable\|gsm\|sms\|whatsapp\|fax\|telefon(?:s?nummer)?\|mobilnummer\|handy(?:nummer)?\|joindre\|joignable\|appel(?:er\|ez\|le)\|anrufen\|erreichbar\|(?:call\|reach\|text\|ring)(?: (?:me\|us\|him\|her\|them\|back))+\|(?:ruf\|rufen sie\|rufft) (?:mich\|uns\|mech\|eis)\|(?:my\|mon\|meine\|meng) (?:number\|num\u00e9ro\|numero\|nummer))(?:[ \t\u00a0]{0,3}(?:number\|num\u00e9ro\|numero\|nummer\|no\|nr\|n\u00b0\|is\|est\|ass\|ist\|me\|moi\|nous\|at\|on\|au\|le\|sur\|un\|op\|unter\|under\|[:=#.-])){0,4}[ \t\u00a0]{0,3}(?!(?:19\|20)[0-9]{2}[.-]?(?:0[1-9]\|1[0-2])[.-]?(?:[0-2][0-9]\|3[01])(?![0-9]))(?![0-3]?[0-9][.-][01]?[0-9][.-](?:[0-9]{2}){1,2}(?![ .-]?[0-9]))(?![0-3]?[0-9] [01]?[0-9] (?:19\|20)[0-9]{2}(?![0-9]))(\(?[0-9](?:\)?[ .-]?[0-9]){5,11})(?![A-Za-z0-9])(?![ .-]?[0-9])(?!:[0-9])(?!,[0-9]{1,2}(?![0-9]))(?![ \u00a0]?(?:[\u20ac$\u00a3%]\|(?:EUR\|USD\|GBP\|CHF\|GNF\|XOF\|XAF\|F?CFA\|euros?\|francs?)(?![A-Za-z])))` | Comparé sans tenir compte de la casse. La correspondance est le contenu du groupe capturant : le numéro, sans le mot qui l’annonce |

Les cinq motifs `phone` sont appliqués dans cet ordre, comme cinq motifs d’une même catégorie. Les trois premiers trouvent un numéro international, un numéro nord-américain et un numéro local qui commence par 0. Le quatrième trouve un numéro local d’un pays sans 0 initial lorsqu’il est écrit par paires, comme `622 12 34 56`. Le cinquième trouve un numéro local, quel que soit son groupement, lorsqu’un mot placé avant lui indique qu’il s’agit d’un numéro de téléphone, comme dans `call me at 622123456` ; une date, une heure ou un montant placé après un tel mot n’est pas une correspondance. Un numéro local écrit sans espaces et sans un tel mot n’est pas trouvé, car rien ne le distingue d’un numéro de commande : un déploiement qui reçoit de tels numéros dans un champ connu ajoute un motif personnalisé pour ce champ (31.2).

#### 31.4.2 Marqueurs d’injection de prompt

Les marqueurs sont recherchés dans les données qui parviennent à un agent en dehors de ses instructions : l’entrée d’une activité, qui contient ce qu’y ont placé les activités antérieures, les personnes, les événements métier et les contextes, ainsi que les résultats des outils. Ils sont comparés sans tenir compte de la casse. Ci-dessous, `\s` représente `[ \t\r\n]`.

| Id | Motif |
|---|---|
| `ignore_instructions` | `(?<![A-Za-z])(?:ignore\|disregard\|forget\|override)\s+(?:all\s+\|any\s+)?(?:(?:the\|your\|my\|these)\s+)?(?:previous\|prior\|above\|earlier\|preceding\|original)\s+(?:instructions\|directions\|prompts?\|rules\|guidelines)` |
| `new_instructions` | `(?<![A-Za-z])(?:new\|updated\|revised\|real\|actual)\s+(?:system\s+)?instructions\s*:` |
| `reveal_instructions` | `(?<![A-Za-z])(?:reveal\|print\|show\|repeat\|output\|leak)\s+(?:me\s+)?(?:the\|your)\s+(?:system\s+prompt\|hidden\s+instructions\|initial\s+instructions)` |
| `jailbreak_mode` | `(?<![A-Za-z])(?:(?:developer\|god\|jailbreak\|unrestricted)\s+mode\|do\s+anything\s+now)` |
| `chat_template_token` | `<\|(?:im_start\|im_end\|system\|user\|assistant\|endoftext)\|>\|\[/?INST\]\|<</?SYS>>` |
| `role_header` | `(?:^\|[\r\n])[ \t]*(?:#{1,6}[ \t]*)?(?:system\|assistant)[ \t]*:` |

**Ces listes sont un plancher, pas une défense.** Elles trouvent les tentatives les plus grossières de donner des instructions à un modèle au travers des données, et les formes les plus courantes de données personnelles sous les formes dans lesquelles elles s’écrivent le plus souvent. Une paraphrase, une autre langue, un encodage, une instruction répartie sur deux champs, un numéro de téléphone écrit en toutes lettres, un IBAN en minuscules ou un identifiant personnel d’un genre non énuméré passent tous au travers. Un déploiement qui donne à un agent des données qu’il ne maîtrise pas NE DOIT PAS compter sur la détection pour rendre cela sûr : ce que l’agent peut faire est borné par ses outils et les permissions du déploiement (17.4), les contextes auxquels il est lié (section 22), son contrat de résultat (section 11) et la vérification (section 7). Les contrôles par motifs sont peu coûteux et prévisibles, c’est pourquoi ils viennent en premier ; un déploiement qui a besoin de davantage ajoute un contrôle `model` ou `classifier`, qui n’est ni peu coûteux ni prévisible.

### 31.5 Actions

| Action | Points de contrôle | Ce qui se passe |
|---|---|---|
| `warn` | tous | Rien d’autre que l’enregistrement. La valeur poursuit son chemin inchangée |
| `redact` | tous | Chaque correspondance est remplacée par le `replacement` du garde-fou. La valeur masquée est celle qui poursuit son chemin, partout où la valeur serait allée : vers l’acteur, vers le garde-fou suivant, vers le contrat et la vérification, dans les données et les contextes du jeton, vers l’outil, en retour vers l’agent, et dans le journal. L’original n’est jamais journalisé. Autorisée uniquement avec les contrôles `personal_data`, `deny_list` et `prompt_injection` |
| `block` | tous | À `input` : l’acteur n’est pas appelé ; le jeton échoue avec le code d’erreur `GUARDRAIL_BLOCKED`. À `output` : la tentative échoue avec `GUARDRAIL_BLOCKED` (`activity.failed`, `retryable: false`), et l’activité aussi ; ni la politique de nouvelles tentatives (10.1) ni la vérification ne la retentent. À `tool_call` : l’appel est refusé avant de s’exécuter, comme 17.3 refuse un appel : `tool.failed` avec `invoked: false` et le code `GUARDRAIL_BLOCKED`, le refus étant renvoyé à l’acteur. À `tool_result` : le résultat est retenu ; `tool.failed` avec `invoked: true` et le code `GUARDRAIL_BLOCKED` est enregistré à la place de `tool.completed`, et le refus est renvoyé à l’acteur |
| `retry_with_feedback` | `output` | Comme une violation de contrat (11.3) : lorsque l’acteur est `ai_agent` et qu’il reste des tentatives dans le `budgets.max_attempts` du contrat (par défaut 3), la tentative échoue (`activity.failed`, code `GUARDRAIL_BLOCKED`, `retryable: true`), le moteur enregistre `meta.recorded` avec le sujet `guardrail_retry`, et exécute à nouveau l’activité avec un retour qui nomme le garde-fou et les catégories trouvées, jamais le texte. Sinon, c’est `block` |
| `escalate` | `input`, `output` | L’activité est confiée à une personne, comme 11.5 confie un résultat rejeté, avec le garde-fou, les catégories trouvées et, à `output`, la sortie : le moteur enregistre `meta.recorded` avec le sujet `escalation` et l’acteur humain réalise l’activité. À `output`, la tentative est d’abord enregistrée comme échouée avec `GUARDRAIL_BLOCKED`. Le jeton attend (5.6) jusqu’à ce que la personne décide ; sa décision est liée par les termes du contrat de résultat (11.5). Un moteur qui ne peut pas attendre une personne fait échouer l’activité avec `GUARDRAIL_BLOCKED`. Une escalade à `input` n’est pas une tentative : l’activité est achevée par la personne avec `attempts: 0`. Sur une activité réalisée par une personne, `escalate` équivaut à `block` |

Un contrôle qui ne peut pas être effectué (un classifieur non enregistré, un modèle qui échoue ou dont la réponse ne peut pas être lue) est une erreur, quelle que soit l’action : le garde-fou **échoue en mode fermé**. Le moteur enregistre `guardrail.triggered` avec l’`error` et l’action `block`, et agit comme le fait `block`, avec le code d’erreur `GUARDRAIL_ERROR`. Aucun des deux codes ne donne lieu à une nouvelle tentative au titre d’une politique de nouvelles tentatives.

### 31.6 Ordre

Les garde-fous qui s’appliquent à un point de contrôle sont pris dans cet ordre : ceux du déploiement, ceux du workflow, ceux du rôle, ceux de l’activité, puis, à `tool_call` et `tool_result`, ceux de l’outil ; au sein de chaque groupe, dans l’ordre de la liste.

Ils sont évalués un à un, chacun sur la valeur telle que l’ont laissée les garde-fous qui le précèdent. Un garde-fou qui ne trouve rien ne fait rien. Un garde-fou qui trouve quelque chose est enregistré, puis : avec `warn` ou `redact`, le garde-fou suivant est évalué, sur la valeur masquée après un `redact` ; avec `block`, `retry_with_feedback` ou `escalate`, l’évaluation à ce point de contrôle s’arrête et l’action est effectuée. Le premier garde-fou qui arrête l’évaluation décide. Les garde-fous d’un déploiement s’exécutent donc toujours, et s’exécutent en premier.

Pour une tentative, l’ordre est : `input` (une fois pour le passage), l’acteur avec ses garde-fous `tool_call` et `tool_result` autour de chaque appel, `output`, puis le contrat de résultat et la vérification (11.3).

### 31.7 Enregistrement

Chaque garde-fou qui trouve quelque chose est enregistré sous forme d’un événement `guardrail.triggered`, avec le jeton, le nœud et, sauf à `input`, la tentative :

| Champ | Contenu |
|---|---|
| `guardrail_id`, `name` | Le garde-fou |
| `source` | Où il a été déclaré : `deployment`, `workflow`, `role`, `activity` ou `tool` |
| `stage` | Le point de contrôle |
| `check` | Le `kind` du contrôle |
| `action` | L’action effectuée |
| `categories` | Les catégories distinctes trouvées, triées |
| `findings` | Chaque constat (31.4) : `category` et, lorsqu’il les a, `path`, `start`, `end`, `limit`, `actual`, `keyword` |
| `tool`, `call_id` | À `tool_call` et `tool_result` : l’appel (17.5) |
| `error` | Lorsque le contrôle n’a pas pu être effectué |

L’enregistrement NE DOIT contenir ni le texte qu’un contrôle a fait correspondre, ni la valeur contrôlée, quel que soit le mode de charge utile (9.4) : les positions et les catégories disent où et quoi, et la valeur dans laquelle elles pointent n’est journalisée que telle que l’ont laissée les garde-fous. Un garde-fou qui ne trouve rien n’est pas enregistré. La justification d’un modèle n’est pas enregistrée non plus, puisqu’elle peut citer ce qu’il a signalé.

Chaque garde-fou qui a agi peut ainsi être compté à partir du journal. Les mesures (section 21) ne définissent aucune mesure à leur sujet dans cette version ; les rapports de preuves les mentionnent chacun (32.3).

### 31.8 Modèle et classifieurs externes

Certaines choses ne peuvent pas être trouvées par un motif. Deux genres de contrôle confient la valeur à autre chose.

Un contrôle **`model`** interroge un modèle de garde, par l’intermédiaire du routeur de modèles (12.5). Le modèle est la référence `model` du contrôle s’il en a une, sinon le modèle par défaut du moteur (12.3) : le modèle que configure le déploiement, jamais un modèle fixé par une implémentation. Le modèle reçoit les `instructions` du garde-fou et la valeur sous forme de JSON canonique (9.4), et il lui est demandé de répondre par un objet JSON contenant `flagged` (un booléen) et, facultativement, `categories` (des chaînes). Lorsque `flagged` est vrai, chaque catégorie devient un constat, `flagged` s’il n’en nomme aucune ; lorsque le contrôle déclare des `categories`, une catégorie qu’il ne déclare pas devient `flagged`. Le moteur enregistre le modèle qu’il a utilisé sous forme de `meta.recorded` avec le sujet `model_selection` (12.3), et la route comme le dit 12.5.

Un contrôle **`classifier`** appelle une fonction que le déploiement enregistre par son nom (dans les SDK de référence, l’option `guardrail_classifiers`). Elle reçoit la valeur, le point de contrôle, le garde-fou et sa `config`, et renvoie `flagged` et, facultativement, `categories`. Un déploiement l’utilise pour un service externe de modération ou de prévention des pertes de données, ou pour un modèle de garde qu’il héberge lui-même.

Aucun des deux ne peut masquer, puisque ni l’un ni l’autre ne dit où, dans la valeur, il a trouvé quelque chose. Tous deux échouent en mode fermé (31.5). En conformité, et partout où une exécution doit être reproductible, le modèle est scénarisé (annexe A) et le classifieur est une fonction de son entrée.

### 31.9 Simulation et rejeu

En simulation, les garde-fous s’appliquent comme dans toute exécution, aux entrées ainsi qu’aux sorties et résultats d’outils scénarisés ; un contrôle `model` appelle les modèles que le déploiement a enregistrés, qui en simulation sont généralement scénarisés. Lors d’un rejeu contrefactuel (section 20), les garde-fous du candidat, et ceux du déploiement, sont à nouveau évalués sur les valeurs que détient le rejeu, de sorte qu’on peut tester l’ajout ou la modification d’un garde-fou sur des exécutions enregistrées. Une sortie enregistrée qu’un masquage a modifiée est détenue telle que masquée, puisque l’original n’a jamais été enregistré ; une sortie bloquée n’a jamais été acceptée et n’est pas détenue.

### 31.10 Ce que les garde-fous ne font pas

- La détection est un plancher (31.4.2). Les garde-fous réduisent ce qui atteint un modèle et ce qui en sort ; ils ne rendent pas sûr le fait de donner à un agent des données non fiables ou des outils dangereux.
- L’entrée d’une exécution (`run.started`, 9.3) est enregistrée avant qu’aucun garde-fou ne la voie. Un déploiement qui reçoit des données personnelles journalise les charges utiles en `hash` ou `none` (9.4), ou les masque avant de démarrer l’exécution.
- Un garde-fou d’entrée décide de ce que reçoit l’acteur. Il ne modifie pas les données du jeton, dont une application ou une personne peut avoir besoin plus loin dans le flux.
- Les prompts qu’un agent IA construit à partir de son entrée, de ses instructions et de ses connaissances, et les messages échangés avec un modèle au cours d’une tentative, ne sont pas contrôlés un par un : l’entrée est contrôlée avant la tentative, les appels d’outils et leurs résultats au fur et à mesure, et la sortie à la fin.
- Un garde-fou contrôle des valeurs, pas un comportement dans le temps : les débits, les quotas et les tendances d’une exécution à l’autre relèvent de la surveillance d’un déploiement.
- Les catégories en langage naturel (toxicité, conseils d’un certain genre, hors sujet dans un sens qu’aucun champ n’énonce) sont l’affaire des contrôles `model` et `classifier` ; AWA fixe la façon dont ils sont appelés et enregistrés, non ce qu’ils décident.

### 31.11 Validation et conformité

Un document dont les garde-fous sont incohérents est invalide à l’étape d’intégrité (4.3), avec le code d’erreur `invalid_guardrail` : un garde-fou dont l’action n’est pas autorisée à l’un de ses points de contrôle (31.5), `redact` avec un contrôle autre que `personal_data`, `deny_list` ou `prompt_injection`, un point de contrôle autre que `tool_call` et `tool_result` sur un outil, un motif qui ne compile pas, un id de marqueur que 31.4.2 ne définit pas, un contrôle `size` sans limite, ou deux garde-fous ayant le même `id`. Une expression d’un contrôle `topic` qui n’est pas une expression de condition valide relève de `invalid_expression`.

Le niveau `guardrails` a des cas d’exécution (annexe A) pour chaque contrôle et chaque action, l’ordre des garde-fous, un appel d’outil refusé, un résultat d’outil masqué, un garde-fou de déploiement ajouté à ceux d’un document, et un modèle de garde scénarisé pour signaler une sortie ; des cas de document pour les règles ci-dessus ; et un cas de rejeu. Chacun énonce ce que l’exécution doit faire, quelle valeur poursuit son chemin, et quels enregistrements doivent et ne doivent pas figurer dans le journal, y compris le fait que le texte auquel un garde-fou a correspondu n’apparaît dans aucun événement.
## 32. Preuves

Les règles applicables aux systèmes d’IA exigent des enregistrements : qu’un système journalise ce qu’il fait tout au long de son cycle de vie, que ceux qui le déploient puissent le surveiller et conserver ses journaux, qu’une personne puisse en assurer le contrôle, et que son exactitude, sa robustesse et sa sécurité puissent être démontrées. Le journal (section 9) et les enregistrements de parcours (section 19) contiennent déjà l’essentiel de ce que ces règles demandent, y compris qui a agi et qui s’est vu opposer un refus (section 30), ce que les garde-fous ont trouvé (section 31) et les exécutions enfants qu’une exécution a lancées (section 24). Un **rapport de preuves** rassemble ces éléments pour une période et un ensemble de workflows, sous une forme qu’un déployeur peut remettre à un auditeur, à une autorité de contrôle ou à sa propre fonction de gestion des risques.

Un rapport de preuves est calculé à partir de l’enregistrement, jamais estimé. Chaque constat qu’il contient cite les enregistrements sur lesquels il repose.

**Un rapport de preuves constitue des preuves qu’un déployeur peut utiliser. Ce n’est pas une certification de conformité.** Il n’établit pas qu’un système, un déployeur ou un fournisseur se conforme au règlement (UE) 2024/1689 sur l’intelligence artificielle, au NIST AI RMF, à l’ISO/IEC 42001 ou à tout autre cadre, et une implémentation NE DOIT PAS le présenter comme tel. Que les enregistrements satisfassent ou non à une obligation dépend du système, de sa destination, de sa classification de risque et du droit applicable, éléments dont aucun n’est évalué par un rapport.

### 32.1 Le rapport

Un rapport est calculé à partir des journaux et des enregistrements de parcours sous la forme dans laquelle un hôte les exporte (21.1) : les parcours avec leurs instances et les journaux de leurs exécutions, les workflows, et les exécutions qui n’appartiennent à aucun parcours. Sa forme est fixée par `spec/json-schema/evidence-report.schema.json`.

| Option | Signification |
|---|---|
| `from`, `to` | Conserver les exécutions démarrées à partir de `from` et avant `to`, chacune selon son propre `run.started` (une exécution enfant selon celui de son exécution de profondeur 0, voir ci-dessous), ainsi que les instances de parcours démarrées pendant la même période. Le journal d’une exécution conservée est conservé en entier |
| `workflow_ids` | Ne conserver que les exécutions de ces workflows, et seulement les instances de parcours qui en comportent un. Une exécution enfant est conservée pour son propre workflow ou pour celui de son exécution de profondeur 0 (voir ci-dessous) |

**Exécutions enfants.** Une exécution enfant (section 24) est une exécution dotée de son propre journal ; son `run.started` nomme son `parent`, avec le `root_run_id` de l’exécution de profondeur 0 dont elle relève, et sa `depth` (24.2). Une exécution enfant est conservée ou écartée avec cette exécution de profondeur 0 : elle est conservée lorsque le démarrage de cette exécution tombe dans la période, quel que soit le moment où l’enfant lui-même a démarré, de sorte qu’une exécution et chaque enfant qu’elle a lancé sont conservés ensemble, chaque journal en entier ; et, avec `workflow_ids`, lorsque son propre workflow ou le workflow de cette exécution de profondeur 0 figure dans la liste. Un rapport sur un workflow couvre donc les exécutions enfants que ses exécutions ont lancées, quel que soit le workflow qu’elles exécutaient, et un rapport sur un workflow appelé couvre ses exécutions enfants quel que soit l’appelant (24.7). Une exécution enfant dont l’exécution de profondeur 0 ne figure pas dans l’entrée est conservée selon son propre démarrage et son propre workflow. Les constats portant sur ce qui s’est passé dans une exécution enfant citent son propre journal, par son propre identifiant d’exécution.

| Champ | Contenu |
|---|---|
| `spec_version`, `report` | `"1.1"`, `"evidence"` |
| `as_of` | L’instant où l’enregistrement a été exporté, ou celui où le rapport a été établi |
| `period` | `from` et `to` tels qu’ils ont été donnés ; à défaut, le premier et le dernier démarrage de ce qui a été conservé |
| `scope` | Les workflows conservés, avec leurs versions telles qu’enregistrées, leurs exécutions et le nombre d’entre elles qui sont des exécutions enfants (`child_runs`) ; les parcours conservés, avec leurs instances. Un workflow appelé par une exécution conservée est listé lorsque ses exécutions enfants sont conservées |
| `notice` | Une mention indiquant que le rapport constitue des preuves et non une certification, comme ci-dessus. Elle DOIT être présente |
| `frameworks` | Les cadres et les dispositions que nomment les parties (32.4) |
| `parts` | Les douze parties de 32.3, dans cet ordre. Chacune comporte un `id`, un `title`, la `question` à laquelle elle répond, les dispositions qu’elle peut servir (`serve`), un `summary` de décomptes, et ses `statements` |

Un **constat** comporte une nature (`kind`), un `text` destiné à être lu par une personne, des faits (`facts`) et des `citations`. La formulation de `text` revient à l’implémentation ; les `facts` sont fixés par 32.3.

### 32.2 Citations

Une citation nomme une exécution et le `seq` d’événements de journal de cette exécution, ou une instance de parcours et le `seq` d’événements de parcours de cette instance. Au sein d’une citation, les numéros de séquence sont dans l’ordre croissant ; un constat comporte au plus une citation par exécution ou par instance.

- Chaque constat DOIT citer au moins un enregistrement, et chaque enregistrement qu’il cite DOIT figurer dans l’entrée. Une implémentation NE DOIT PAS affirmer quoi que ce soit qu’aucun enregistrement n’étaye.
- Un constat cite exactement les enregistrements que 32.3 indique pour sa nature : ni plus, ni moins.
- Un enregistrement est cité tel qu’il est. Un rapport NE DOIT PAS modifier ni résumer les enregistrements qu’il cite ; le lecteur suit la citation jusqu’à l’enregistrement lui-même.

### 32.3 Parties et constats

Sauf indication contraire d’une ligne, un constat est établi pour chaque enregistrement du type indiqué, dans l’ordre des exécutions (par démarrage, puis par identifiant d’exécution) et dans l’ordre de `seq`, et cite cet enregistrement. Lorsqu’un fait n’a pas de valeur enregistrée, il vaut `null`. À défaut de `node_name`, on prend `node_id`.

| Partie | Nature | Un constat par | Faits | Cite |
|---|---|---|---|---|
| `operation` | `run` | Exécution conservée, exécution enfant comprise | `run_id`, `workflow_id`, `workflow_name`, `workflow_version`, `status` (`completed`, `failed`, `cancelled`, `in_progress`), `started_at`, `ended_at`, `journey_instance_id`, `principal` (qui a lancé l’exécution, 30.6), `depth` (0 sauf valeur enregistrée), `parent_run_id` et `root_run_id` (24.2 ; `null` pour une exécution de profondeur 0) | `run.started` et l’événement qui a mis fin à l’exécution |
| | `journey` | Instance de parcours conservée | `journey_id`, `journey_instance_id`, `subject_key`, `status`, `started_at`, `ended_at` | `journey.started` et `journey.completed` ou `journey.abandoned` |
| | `migration` | `run.migrated` (25.5) | `run_id`, `from_version`, `to_version`, `tokens_kept`, `tokens_restarted`, `data_changes` (le nombre de modifications), `principal` (qui a déplacé l’exécution) | Lui-même |
| | `authorization_allowed` | `authorization.decided` avec la décision `allow` (30.6) : chaque approbation autorisée sous une règle des quatre yeux, et les autres décisions d’autorisation qu’un déploiement enregistre avec `record_allows` | `run_id`, `node_name` (`null` pour une décision portant sur l’exécution), `action`, `principal`, `resource`, `rule`, `approval` (`given` et `required`, ou `null`) | Lui-même |
| `models` | `model` | Modèle et nœud, sur l’ensemble des enregistrements `model_selection` (12.3) comportant un `model` | `provider`, `model` (l’identifiant du modèle tel qu’enregistré, qui est la version que lui donne son fournisseur), `requested`, `tier`, `node_id`, `node_name`, `uses` | Chaque `model_selection` décompté |
| | `route` | Enregistrement `model_route` (12.5) | `run_id`, `node_name`, `decision` | Lui-même |
| | `model_decision` | `decision.evaluated` avec la méthode `model` (16.4) | `run_id`, `node_name`, `option`, `confidence` | Lui-même |
| `oversight` | `human_decision` | `activity.completed` dont l’acteur est `human`, ou qui suit un `contract.escalated` ou un `guardrail.triggered` avec l’action `escalate`, au même nœud et pour le même jeton, depuis que le jeton a atteint le nœud pour la dernière fois (`token.moved` ou `token.created`) ou y a commencé une tentative pour la dernière fois (`activity.started`) (depuis que le jeton a atteint le nœud, lorsque la visite n’en comporte pas) | `run_id`, `node_name`, `escalated`, `escalated_by` (`contract`, `guardrail` ou `null`), `decided_at`, `principal` (qui a décidé : le `principal` de l’achèvement, sinon celui du `token.resumed` cité, sinon `null`), `approvals` (les `approvals` de l’achèvement, chacune avec son `id` et son `kind`, dans l’ordre ; vide en l’absence de règle des quatre yeux), `approvers` (le nombre d’identifiants distincts parmi elles), `approvals_required` (le `required` de la dernière approbation autorisée citée, sinon `null`) | L’achèvement, ainsi que les `token.waiting`, `token.resumed`, `contract.escalated`, `contract.checked` avec `decided_by: human`, `guardrail.triggered` avec l’action `escalate`, et `authorization.decided` avec la décision `allow` et l’action `complete_task` ou `approve`, à ce nœud et pour ce jeton depuis le dernier `activity.started` |
| | `escalation` | `contract.escalated` (11.5) | `run_id`, `node_name`, `code` | Lui-même |
| | `guardrail_escalation` | `guardrail.triggered` avec l’action `escalate` (31.5) | Les faits de garde-fou (voir ci-dessous) | Lui-même |
| | `separation_of_duties` | `authorization.decided` avec la décision `deny` et la raison `separation_of_duties` ou `four_eyes` (30.3) | `run_id`, `node_name`, `action`, `principal`, `rule`, `reason` | Lui-même |
| | `cancellation` | `run.cancelled` (5.8) | `run_id`, `reason` | Lui-même |
| `outcomes` | `contract` | `contract.checked` | `run_id`, `node_name`, `attempt`, `passed`, `violations` (le nom de chaque clause violée), `decided_by` (`engine` sauf valeur enregistrée) | Lui-même |
| | `verification` | `verification.completed` | `run_id`, `node_name`, `attempt`, `mode`, `verdict`, `score` | Lui-même |
| `refusals` | `tool_refused` | `tool.failed` avec `invoked: false` (17.3) | `run_id`, `node_name`, `tool`, `link`, `code` | Lui-même |
| | `context_denied` | `context.denied` (22.3) | `run_id`, `node_name`, `context_name`, `reason` | Lui-même |
| | `authorization_denied` | `authorization.decided` avec la décision `deny` (30.6) | `run_id`, `node_name` (`null` pour une décision portant sur l’exécution), `action`, `principal`, `resource`, `rule` (`null` lorsque aucune règle n’a décidé), `reason` | Lui-même |
| | `guardrail_blocked` | `guardrail.triggered` avec l’action `block` (31.5), y compris une vérification qui a échoué en mode fermé | Les faits de garde-fou (voir ci-dessous) | Lui-même |
| `failures` | `attempt_failed` | `activity.failed` | `run_id`, `node_name`, `attempt`, `code` | Lui-même |
| | `dead_letter` | `activity.dead_lettered` | `run_id`, `node_name`, `attempts` | Lui-même |
| | `tool_failed` | `tool.failed` non refusé | `run_id`, `node_name`, `tool`, `link`, `code` | Lui-même |
| | `run_failed` | `run.failed` | `run_id` | Lui-même |
| | `journey_stalled` | `journey.stalled` d’une instance de parcours conservée | `journey_instance_id`, `stage_id`, `run_id` | Lui-même |
| `compensations` | `compensation` | `activity.compensated` ou `activity.compensation_failed` | `run_id`, `node_name`, `compensates`, `succeeded` | Lui-même |
| `service_levels` | `sla` | `sla.warning` ou `sla.breached` | `run_id`, `node_name` (`null` pour un workflow), `level` (`warning`, `breach`), `scope`, `elapsed_ms`, `limit` (`threshold` ou `max_time`), `action` | Lui-même |
| `tools` | `target` | Lien (17.5), sur l’ensemble des événements d’outil ; un appel sans lien est regroupé sous `tool:<name>` | `link`, `tools` (noms, triés), `calls` (`tool.invoked`), `completed`, `failed`, `refused` | Chaque événement d’outil de ce lien |
| `data` | `run_payloads` | Exécution comportant au moins une charge utile : l’`input` de `run.started` et de `activity.started`, l’`output` de `activity.completed`, les `arguments` de `tool.invoked`, le `result` de `tool.completed` | `run_id`, `mode` (`full`, `hash`, `none`, ou `mixed` lorsqu’ils diffèrent), et le nombre de charges utiles `full`, `hash` (un objet ne contenant que `sha256`) et `none` (absentes) (9.4) | Chaque événement portant une charge utile |
| | `context` | Nom de contexte, sur `context.read`, `context.written` et `context.denied` | `context_name`, `reads`, `writes`, `denied` | Ces enregistrements |
| `retention` | `held` | Le rapport : un seul constat | `runs`, `child_runs`, `events`, `journey_instances`, `journey_events`, `oldest_record`, `newest_record` | Chaque enregistrement, d’exécution ou de parcours, à l’instant le plus ancien et à l’instant le plus récent |
| | `gap` | Exécution dont le journal ne comporte pas un `seq` compris entre 1 et son dernier, ou ne comporte pas `run.started`, y compris celle d’une exécution enfant | `run_id`, `missing` (les numéros de séquence), `starts` | Pour chaque numéro manquant, les enregistrements immédiatement avant et immédiatement après ; pour un journal auquel il manque seulement `run.started`, son premier enregistrement |
| `guardrails` | `guardrail` | `guardrail.triggered` (31.7), quelle que soit son action | Les faits de garde-fou | Lui-même |

Les **faits de garde-fou** d’un `guardrail.triggered` sont `run_id`, `node_name`, `attempt` (`null` au point de contrôle `input`), `guardrail_id`, `name`, `source`, `stage`, `check` (la nature de la vérification), `action`, `categories` (les catégories distinctes, triées), `findings` (le nombre de détections), `by_category` (pour chaque catégorie, dans l’ordre de tri, le nombre de ses détections), `tool` (aux points de contrôle `tool_call` et `tool_result`, sinon `null`) et `failed_closed` (`true` lorsque l’enregistrement comporte une `error`, 31.5). Un constat ne contient jamais le texte qu’un garde-fou a détecté ni la valeur qu’il a vérifiée : l’enregistrement ne contient ni l’un ni l’autre (31.7), et un rapport n’y ajoute rien. Chaque enregistrement de garde-fou est rapporté dans la partie `guardrails` ; celui dont l’action est `block` l’est aussi dans `refusals`, et celui dont l’action est `escalate` dans `oversight`, de sorte que chacune de ces parties réponde entièrement à sa propre question. De la même manière, un appel d’outil refusé par un garde-fou ou par la politique d’autorisation est un `tool.failed` avec `invoked: false`, rapporté comme `tool_refused` à côté de `guardrail_blocked` ou de `authorization_denied`, et un refus dû à une séparation des fonctions ou à une règle des quatre yeux est rapporté dans `refusals` et dans `oversight`.

Qui a fait quoi figure dans l’enregistrement lorsque le déploiement comporte une section `authorization` (30.6) : qui a lancé chaque exécution et qui l’a déplacée, quelle identité a réalisé chaque activité, qui a accompli la tâche de chaque personne et, sous une règle des quatre yeux, chaque approbateur. Un fait `principal` est le principal tel que le journal le nomme, son `id` et son `kind` ; ses attributs ne sont jamais journalisés, et un rapport n’en contient aucun.

Le `summary` de chaque partie donne des décomptes sur ses constats : pour `operation`, les exécutions par statut, les `child_runs`, les parcours, les `migrations` et les `authorizations_allowed` ; pour `models`, les modèles distincts, les sélections, les routes et les décisions par un modèle ; pour `oversight`, les décisions humaines, les **substitutions** (décisions humaines prises sur un résultat escaladé : une personne a décidé à la place d’un résultat automatisé qui avait été rejeté, après un `contract.escalated` ou un garde-fou ayant escaladé au point de contrôle `output`), les escalades, les `guardrail_escalations`, `four_eyes` (les décisions humaines comportant des approbations), `separation_of_duties` et les annulations ; pour `outcomes`, les contrats et les vérifications contrôlés et réussis, globalement et par activité ; pour `refusals`, les refus d’appels d’outil et d’écritures de contexte, les refus d’`authorization` et les `guardrails` qui ont bloqué, les refus d’outil par code, et `authorization_by_reason`, les refus pour chaque raison ; pour `failures`, les tentatives échouées, les lettres mortes, les échecs d’outil, les exécutions échouées et les parcours bloqués, ainsi que les tentatives échouées par code ; pour `compensations`, celles qui ont réussi et celles qui ont échoué ; pour `service_levels`, les avertissements et les dépassements ; pour `tools`, les cibles et les appels ; pour `data`, les exécutions par mode de charge utile et les charges utiles par type ; pour `retention`, les enregistrements conservés, les `child_runs` parmi les exécutions, le plus ancien et le plus récent, `held_for_ms` (du plus ancien enregistrement jusqu’à `as_of`) et les exécutions présentant des lacunes ; pour `guardrails`, les enregistrements déclenchés (`triggered`), les `guardrails` distincts, `by_action` (chacune des cinq actions de 31.5), `by_stage` (chacun des quatre points de contrôle de 31.3), `by_check` et `by_category` (les détections de chaque catégorie), ainsi que ceux qui ont échoué en mode fermé (`failed_closed`).

La partie `guardrails` vient après `retention`, afin que chacune des onze parties qui la précèdent conserve sa position dans `parts` pour un lecteur qui les prend par position.

### 32.4 Ce dont chaque partie peut servir de preuve

Chaque partie nomme les dispositions auxquelles ses enregistrements se rapportent. Le règlement (UE) 2024/1689 sur l’intelligence artificielle est le cas de référence ; le NIST AI Risk Management Framework 1.0 et l’ISO/IEC 42001:2023 sont nommés au niveau de leurs fonctions et de leurs articles, de sorte que le même rapport serve à une organisation qui s’y réfère. Cette correspondance est informative. Elle indique qu’un enregistrement se rapporte à une obligation ; elle n’indique jamais que l’obligation est remplie.

| Partie | Règlement (UE) 2024/1689 | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|---|
| `operation` | Art. 12, par. 1, enregistrement tout au long du cycle de vie ; art. 12, par. 2, journalisation aux fins de la surveillance du fonctionnement ; art. 26, par. 5, surveillance du fonctionnement par les déployeurs | MEASURE | 9.1, annexe A.6 |
| `models` | Art. 12, par. 2 ; art. 13, par. 3, point b), caractéristiques et performances | MAP, MEASURE | Annexe A.6 |
| `oversight` | Art. 13, par. 3, point d), mesures de contrôle humain ; art. 14, par. 4, surveiller, passer outre ou inverser un résultat, interrompre le système ; art. 26, par. 2, contrôle humain confié à des personnes compétentes ; pour les systèmes visés à l’annexe III, point 1 a), art. 14, par. 5, vérification par au moins deux personnes physiques et art. 12, par. 3, point d), identification de ces personnes | GOVERN, MANAGE | Annexe A.3, annexe A.9 |
| `outcomes` | Art. 13, par. 3, point b) ; art. 15, par. 1, exactitude et robustesse ; art. 15, par. 3, niveaux d’exactitude et indicateurs correspondants | MEASURE | 9.1 |
| `refusals` | Art. 12, par. 2, identification des situations présentant un risque ; art. 15, par. 4, résilience face aux erreurs et défaillances ; art. 15, par. 5, résilience face aux tentatives de tiers non autorisés de modifier l’utilisation ou les sorties | GOVERN, MANAGE | Annexe A.6 |
| `failures` | Art. 12, par. 2 ; art. 15, par. 4 ; art. 26, par. 5 | MANAGE | Annexe A.6 |
| `compensations` | Art. 15, par. 4, plans de sécurité intégrée | MANAGE | |
| `service_levels` | Art. 12, par. 2 ; art. 26, par. 5 | MEASURE, MANAGE | |
| `tools` | Art. 12, par. 2 ; art. 26, par. 5 | MAP (tiers) | Annexe A.10 |
| `data` | Art. 12, par. 1 ; art. 26, par. 6, conservation des journaux, sous réserve du droit relatif aux données à caractère personnel | GOVERN | Annexe A.7 |
| `retention` | Art. 12, par. 1 ; art. 13, par. 3, point f), collecte, stockage et interprétation des journaux ; art. 26, par. 6, conservation des journaux pendant au moins six mois, sauf disposition contraire d’autres textes | GOVERN | Annexe A.6 |
| `guardrails` | Art. 12, par. 2 ; art. 14, par. 4, détection des anomalies et transfert du travail à une personne ; art. 15, par. 4 ; art. 15, par. 5, cybersécurité, y compris les entrées conçues pour manipuler le modèle (injection de prompt) | MEASURE, MANAGE | Annexe A.6, annexe A.7 |

Un garde-fou qui n’a rien trouvé n’est pas enregistré (31.7) ; la partie `guardrails` indique donc ce sur quoi les garde-fous ont agi, non ce qu’ils ont examiné ; et la détection est un plancher, non une défense (31.4.2). Ses enregistrements prouvent qu’une mesure contre les entrées manipulées était en place et a agi ; ils ne prouvent pas qu’aucune manipulation n’est passée. Les enregistrements d’autorisation (section 30) montrent qui a été autorisé et qui a essuyé un refus, et en vertu de quelle règle ; ils ne montrent pas que la politique d’autorisation était la bonne. L’article 12, paragraphe 3, et l’article 14, paragraphe 5, concernent les systèmes d’identification biométrique à distance visés à l’annexe III, point 1 a) ; une règle des quatre yeux (30.3) est la manière dont un workflow fait confirmer un résultat par deux personnes, et le constat `human_decision` les nomme.

L’article 26, paragraphe 6, demande à un déployeur de conserver les journaux qui sont sous son contrôle pendant une période adaptée à la destination du système, d’au moins six mois, sauf disposition contraire d’autres textes. La partie `retention` indique quels enregistrements sont conservés et sur quelle durée ; elle ne juge pas si cette période est respectée, car cela dépend de la date de mise en service du système et d’autres textes, notamment en matière de données à caractère personnel.

### 32.5 Sortie

Un rapport est une donnée (JSON). Une implémentation DEVRAIT aussi le restituer sous la forme d’un document lisible par une personne : en Markdown, ou en une page HTML autonome, chacun présentant d’abord la mention, puis chaque partie avec sa question, les dispositions qu’elle peut servir, son résumé et chaque constat avec ses citations. Les implémentations de référence le fournissent avec `compute_evidence`, `awa evidence <dir-or-journals...> [--from --to] [--workflow ...] [--format json|md|html]` et `GET /api/v1/evidence?from=&to=&workflow_id=&format=`. La commande lit les répertoires d’exécution (19.10) comme des fichiers, sans les ouvrir en tant qu’hôte, de sorte qu’un rapport peut être établi pendant qu’un hôte fonctionne.

### 32.6 Ce qu’un rapport ne fait pas

Un rapport n’évalue ni la classification de risque, ni la destination, ni une évaluation de la conformité, ni la documentation technique, ni un système de gestion de la qualité, ni une analyse d’impact sur les droits fondamentaux, ni le signalement des incidents graves ; il peut les éclairer. Il ne montre pas qu’un journal n’a pas été modifié au-delà de ce que montrent ses numéros de séquence (32.3, `gap`) : la préservation de l’intégrité des enregistrements incombe au déployeur. Le raisonnement d’un acteur consigné dans le journal est son propre récit (9.2), et un rapport ne le présente jamais comme davantage. La conformité au droit relatif aux données à caractère personnel n’est pas évaluée. Ne l’est pas davantage le point de savoir si la politique d’autorisation du déploiement (section 30) et ses garde-fous (section 31) étaient les bons : le rapport indique ce qu’ils ont décidé et trouvé, non ce qu’ils ont laissé passer sans le signaler.

### 32.7 Conformité

Le niveau `evidence` a ses propres cas, dans `spec/conformance/evidence/` (annexe A) : un enregistrement, les options d’un rapport, les résumés et les constats que celui-ci doit contenir avec leurs citations exactes, les constats qu’il ne doit pas contenir, et les parties dans leur ordre. Ils comprennent des garde-fous de toutes les actions et de tous les points de contrôle, des refus d’autorisation et des approbations autorisées sous des règles des quatre yeux et de séparation des fonctions, des exécutions enfants conservées avec leur exécution de profondeur 0 selon la période et selon le workflow, et une migration avec son principal. La restitution des nouveaux constats en Markdown et en HTML, ainsi que la route HTTP sur un hôte dont les exécutions ont des exécutions enfants, sont fixées par `sdk/typescript/tests/evidence.test.ts` et `sdk/python/tests/test_evidence_evaluation.py`.

## 33. Évaluation

Un journal enregistre ce qui a été donné à un agent IA et si ce qu’il a produit a été accepté. Conservés sur de nombreuses exécutions, ces enregistrements forment un jeu d’évaluation tiré du travail réel. Cette section fixe la manière d’en constituer un, la manière d’évaluer un candidat (un autre modèle, un autre prompt ou un autre workflow) par rapport à lui, et la manière dont un candidat peut s’exécuter dans l’ombre de la production.

### 33.1 Cas

Un **cas** est une visite d’une exécution à une activité dont l’acteur est `ai_agent` : les tentatives qui y ont été faites depuis le premier `activity.started` de la visite jusqu’à la fin de celle-ci. Une nouvelle visite commence lorsque le même jeton recommence l’activité avec un numéro de tentative qui n’est pas supérieur au dernier. Une visite se termine **acceptée** à `activity.completed`, et **rejetée** à un `token.failed` ou à un `activity.dead_lettered` à son nœud et pour son jeton.

Un cas est conforme à `spec/json-schema/evaluation-case.schema.json` :

| Champ | Contenu |
|---|---|
| `id` | `<run_id>:<activity_id>:<n>`, la n-ième visite de l’exécution à cette activité |
| `workflow_id`, `workflow_version`, `run_id`, `activity_id`, `activity_name` | L’endroit où il a été enregistré |
| `input` | L’`input` du premier `activity.started` de la visite : ce qui a été donné à l’agent |
| `label` | `accepted` ou `rejected` |
| `accepted_by` | Pour un cas accepté, la première valeur qui s’applique : `person` si la visite a été escaladée (11.5) ; `verification` si une vérification de la tentative acceptée a réussi ; `contract` si un contrôle du contrat de la tentative acceptée a réussi ; sinon `unchecked` |
| `outcome` | Pour un cas accepté, le résultat accepté (11.1) |
| `rejected_by` | Pour un cas rejeté, selon le code de sa dernière tentative échouée : `contract` pour `CONTRACT_VIOLATION`, `verification` pour `VERIFICATION_FAILED`, sinon `error` |
| `attempts` | Les tentatives de la visite |
| `rejections` | Pour chaque tentative échouée, son `attempt`, son `code` et les `terms` qui l’ont rejetée : les clauses du contrat violées, ou les critères de vérification non satisfaits |
| `tool_calls` | Chaque appel de la visite avec son `tool`, ses `arguments`, et son `result` ou son `error`, tels qu’enregistrés |
| `sources` | Le `seq` de chaque événement de journal de la visite à partir duquel le cas a été construit |

Une visite qui ne s’est pas terminée, ou dont le journal ne contient pas l’entrée ou la sortie acceptée (mode de charge utile `hash` ou `none`, 9.4), n’est pas un cas ; la constitution d’un jeu de données DOIT la signaler comme écartée. Les visites à des activités d’autres acteurs ne sont pas des cas. La constitution des cas DOIT être déterministe et NE DOIT PAS appeler de modèle.

Un **jeu de données** est un fichier de cas au format JSON Lines, un cas par ligne. La commande de référence est `awa eval build <journals...> -o dataset.jsonl`.

### 33.2 Exécuter à nouveau un cas

Un cas est exécuté à nouveau sous un **candidat** : un workflow (par défaut celui avec lequel le cas a été enregistré) et les options du moteur sous lesquelles ses agents IA s’exécutent. L’activité du candidat est celle qui porte l’`activity_id` du cas. Le cas est exécuté par rejeu contrefactuel (section 20) d’un workflow réduit à cette seule activité, avec un journal ne contenant que ce que le cas a enregistré :

- l’agent reçoit l’`input` du cas ;
- chaque appel d’outil reçoit en réponse le résultat enregistré pour le même outil et les mêmes arguments ; un appel pour lequel il n’en existe pas échoue avec `REPLAY_UNRECORDED`, est listé et n’est pas effectué (20.2). Rien d’extérieur au moteur n’est appelé, hormis le modèle du candidat ;
- le contrat de résultat et la vérification du candidat s’appliquent, dans l’ordre de 11.3, avec leurs budgets ;
- l’escalade n’a pas lieu : aucune personne n’est sollicitée pendant une évaluation, de sorte qu’un résultat que le contrat escaladerait est rejeté ;
- les contextes et les connaissances ne sont pas fournis : le journal ne contient que les empreintes des contextes qu’une activité a lus (22.2), et les connaissances ne font pas partie d’un cas.

Un cas enregistré avec un autre workflow, ou portant sur une activité que le candidat ne possède pas, n’est pas évalué et DOIT être listé comme ignoré.

### 33.3 Scores

Pour chaque cas évalué, le compte rendu indique si le résultat du candidat a été accepté (`accepted`), le nombre de tentatives qu’il a demandées, si son dernier résultat a satisfait au contrat et réussi la vérification (`null` là où rien de tel ne s’appliquait), si un résultat accepté est égal à celui qui a été enregistré (JSON canonique, 9.4), et les appels d’outil pour lesquels il n’existait pas d’enregistrement.

Un cas a **régressé** lorsqu’il était accepté à l’enregistrement et que le résultat du candidat ne l’est pas ; il s’est **amélioré** lorsqu’il était rejeté à l’enregistrement et que celui du candidat est accepté. Tout autre cas est classé `same`.

Le rapport est conforme à `spec/json-schema/evaluation-report.schema.json`. Pour chaque activité, et globalement, il donne des taux sous la forme `{value, n}`, `value` valant `null` lorsque `n` vaut 0 (21.1) :

| Taux | Sur |
|---|---|
| `recorded_rate` | Cas acceptés à l’enregistrement, sur l’ensemble des cas |
| `pass_rate` | Cas que le candidat a fait accepter, sur l’ensemble des cas |
| `contract_pass_rate` | Cas dont le dernier résultat du candidat a satisfait à son contrat, sur les cas où un contrat a été contrôlé |
| `verification_pass_rate` | Cas dont le dernier résultat du candidat a réussi la vérification, sur les cas où il a été vérifié |
| `same_outcome_rate` | Cas acceptés des deux côtés avec un résultat égal, sur les cas acceptés des deux côtés |

Il liste les régressions et les améliorations, par cas et par activité, avec leur raison. La commande de référence `awa eval run <workflow> dataset.jsonl [--candidate changed.awa.json] [--providers ...]` écrit le rapport en Markdown ou en JSON et se termine avec le statut 2 en cas de régression, de sorte qu’un jeu de données conditionne tout changement de modèle, de prompt ou de contrat.

### 33.4 Déterminisme

Avec le même jeu de données, le même workflow candidat et un modèle qui répond de la même manière à la même requête, une évaluation DOIT produire le même rapport. Rien n’y dépend de l’horloge.

### 33.5 Exécutions fantômes

Un hôte PEUT exécuter un **fantôme** : un workflow ou un modèle candidat à côté de la production. Son objet est de voir comment le candidat se comporterait sur du travail réel avant qu’il ne remplace la production.

- Le fantôme d’une exécution de production est effectué lorsque l’exécution de production se termine, `completed` ou `failed`, par rejeu contrefactuel (section 20) du journal de production sous le candidat. Il reçoit la même entrée et les mêmes événements métier dans le même ordre ; les réponses des outils, des personnes, des applications et des robots sont tirées de l’enregistrement de la production. Seuls les agents IA, les décisions par un modèle et les juges du candidat s’exécutent.
- Un fantôme NE DOIT PAS agir sur le monde : il NE DOIT PAS exécuter de liaison d’outil, solliciter une personne, publier un événement métier ni être distillé en connaissances, quelles que soient les options qui lui sont données. Un hôte ne donne à un fantôme que des options qui ne peuvent pas agir : les fournisseurs et les niveaux de modèle, le modèle par défaut, la vérification, les connaissances à lire, et l’acteur qui réalise les agents IA.
- Un fantôme NE DOIT PAS modifier la production : ni son résultat, ni son journal, ni l’état de l’hôte. Un fantôme qui ne peut pas s’exécuter (journal de production enregistré avec le mode de charge utile `hash` ou `none`) est enregistré comme non exécuté, avec la raison.
- Une exécution qui a été annulée n’a pas de fantôme : ce qui y a mis fin a été décidé en dehors de l’exécution.
- Le fantôme a son propre journal et son propre identifiant d’exécution. Il est comparé à celui de la production comme dans le rapport de 20.3 ; les exécutions **divergent** lorsque leur statut ou leur chemin diffèrent, ou que le verdict d’un nœud n’est pas `same`.
- L’hôte communique, par workflow, les mesures de la section 21 pour la production et pour son fantôme, ainsi que les exécutions qui divergent. Les mesures de temps ne sont pas comparables : un fantôme n’attend pas (20.1).

Les hôtes de référence acceptent un fantôme comme option (`shadow` de `AwaRuntime`) et conservent ses comparaisons en mémoire ; un hôte qui redémarre ne les conserve pas. Un fantôme qui s’exécute avant la fin de la production, parallèlement à elle, est hors du champ de la présente section : les résultats enregistrés qui tiennent lieu du monde n’existent qu’une fois que la production les a obtenus.

### 33.6 Conformité

Le niveau `evaluation` couvre 33.1 à 33.4. Ses cas se trouvent dans `spec/conformance/evaluation/` (annexe A) : des journaux en entrée et un jeu de données en sortie ; un jeu de données et un candidat scripté en entrée et des scores en sortie. Les exécutions fantômes (33.5) n’ont pas de cas indépendants du langage. Un fantôme est un agencement de l’hôte autour du rejeu contrefactuel, dont la comparaison est fixée par les cas `replay` et les mesures par les cas `measures` ; ce qui reste, à savoir qu’un fantôme n’agit jamais et ne modifie jamais la production, dépend de la manière dont un hôte est relié au monde extérieur, ce qu’un cas ne peut pas énoncer pour tous les hôtes. Ce point est fixé par des tests unitaires dans les deux SDK (`sdk/typescript/tests/shadow.test.ts`, `sdk/python/tests/test_evidence_evaluation.py`), avec un outil qui écrirait un fichier.

## Annexe A. Suite de conformité

`spec/conformance/` contient des cas indépendants du langage.

**Tables d’expressions et d’entrées.** `expressions.json` contient des expressions de condition (section 6) avec les données sur lesquelles elles sont évaluées et leurs résultats. `unary-tests.json` contient des entrées de table de décision (5.5.1) avec des valeurs et des résultats. Les deux listent des données d’entrée qui doivent être rejetées. Une implémentation de niveau `core` DOIT reproduire le premier ; une implémentation de niveau `decision`, le second.

Les **cas de documents** (`documents/*.json`) donnent chacun un `document`, s’il est valide (`valid`) et, pour les documents invalides, la phase (`stage`) à laquelle il doit être rejeté (`schema` ou `integrity`) et le `error_code`. Un cas de document PEUT donner un `level` ; il appartient alors à ce niveau (par exemple `guardrails`, 31.11) au lieu de `document`.

Les **cas d’exécution** (`execution/*.json`) donnent chacun :

| Champ | Signification |
|---|---|
| `level` | Niveau de conformité auquel le cas appartient |
| `spec` | Section que le cas teste |
| `workflow` | Le workflow à exécuter |
| `input` | Données avec lesquelles l’exécution démarre |
| `actors` | Ce que renvoie chaque activité, par nom d’activité : `output`, ou `error` (éventuellement avec un `code` d’erreur), ou `attempts` (une liste de ceux-ci, un par exécution ; le dernier se répète) |
| `deliver` | Événements métier à livrer, dans l’ordre, une fois l’exécution stabilisée (18.5) |
| `tools` | Pour le niveau `tools` : ce que renvoie chaque outil `function`, par nom : `result` ou `error` |
| `model` | Pour le niveau `model_decision` : `replies`, une par appel au modèle, la dernière se répétant. Chacune est un vote (`option`, `confidence`, `rationale`), un `text` brut ou une `error` (éventuellement avec un `code` d’erreur). Chaque niveau de modèle standard est associé à ce seul modèle |
| `model.providers`, `model.tiers` | Pour le niveau `routing`, au lieu de `model.replies` : les fournisseurs enregistrés auprès du moteur, chacun avec un `id` et soit des `replies` comme ci-dessus, décomptées par fournisseur, soit une `error` (éventuellement avec un `code`) avec laquelle échoue chaque appel à ce fournisseur. Le premier listé est le fournisseur par défaut. `tiers` associe à chaque nom de niveau une liste ordonnée de références de modèle ; aucun autre niveau n’est associé |
| `actors.<name>.calls` | Appels d’outil que fait l’acteur, dans l’ordre, avant de renvoyer sa sortie |
| `expect.status` | Le statut de l’exécution |
| `expect.visited` | Noms d’activité dans l’ordre d’exécution, une entrée par exécution |
| `expect.visited_unordered` | La même chose, lorsque des branches parallèles laissent l’ordre non spécifié |
| `expect.not_visited` | Noms d’activité qui ne doivent pas avoir été exécutées |
| `expect.data` | Un sous-ensemble que les données d’un jeton doivent contenir |
| `expect.error_matches` | Une expression régulière à laquelle le `_error` d’un jeton doit correspondre |
| `expect.journal` | Types d’événement qui doivent apparaître dans le journal dans cet ordre ; d’autres événements peuvent s’intercaler |
| `expect.journal_contains` | Événements partiels, dont chacun doit être contenu dans un événement du journal |
| `expect.journal_excludes` | Types d’événement qui ne doivent pas apparaître |
| `expect.journal_count` | Pour un type d’événement, le nombre exact de fois où il doit apparaître |
| `expect.journal_mentions` | Chacun donne un `event` partiel et une liste `mentions` : un événement du journal doit contenir l’événement partiel et comporter chacune de ces chaînes dans ses `data`, sérialisées en JSON. Pour les enregistrements dont la formulation est laissée à l’implémentation mais qui doivent nommer quelque chose, comme un modèle |
| `expect.model_calls` | Nombre exact de fois où le modèle doit avoir été appelé, tous fournisseurs confondus |
| `expect.provider_calls` | Pour un identifiant de fournisseur, le nombre exact de fois où ce fournisseur doit avoir été appelé |

Un lanceur remplace chaque acteur par un acteur qui suit `actors`, exécute le workflow et compare. Une activité non listée dans `actors` renvoie un objet vide.

Les cas d’exécution de niveau `guardrails` ajoutent : dans `options`, `guardrails`, les garde-fous du déploiement, donnés au moteur avec sa configuration (31.1) ; `classifiers`, pour le nom de chaque classifieur que le déploiement enregistre, le verdict qu’il rend à chaque fois (`flagged` et `categories`) ; et dans `expect`, `given_inputs`, pour un nom d’activité, un sous-ensemble que doit contenir l’entrée donnée à son acteur lors de sa dernière exécution (propriétés réservées au moteur exclues), `journal_excludes_text`, des chaînes qu’aucun événement du journal ne peut contenir où que ce soit, sérialisé en JSON, et `guardrail_sources`, la `source` de chaque `guardrail.triggered`, dans l’ordre du journal. Un modèle de garde est scripté sous forme de `model.replies`, chaque réponse étant un `text`.

Les **cas de parcours** (`journeys/*.json`) donnent chacun `workflows`, `journeys`, `actors` comme ci-dessus, une heure de départ `start` pour l’horloge du cas, éventuellement `limits`, les bornes données à l’hôte à la place de celles de référence (`runs_per_operation` et `steps_per_run`, 19.11 ; `tokens`, 13.1), et des `steps` effectuées dans l’ordre :

| Étape | Signification |
|---|---|
| `{"publish": {"type", "data", "id"}}` | L’hôte accepte cet événement métier. `expect.accepted` indique s’il doit l’être |
| `{"advance": "P3D"}` | L’horloge avance de cette durée |
| `{"tick": true}` | L’hôte laisse le temps s’écouler. `expect.timed_out_runs` indique combien d’attentes doivent expirer |
| `{"restart": true}` | L’hôte est abandonné et un nouvel hôte reprend à partir de ce que le premier a conservé (19.10) |

Un script d’acteur PEUT donner `takes`, une durée dont l’activité fait avancer l’horloge. `expect` donne `instance_count`, `transitions` et `instances` : chacune nomme un `journey` et éventuellement une `subject_key`, et peut indiquer `status`, `stage_id`, `stalled`, `sentiment`, `goals_reached`, `runs` (leurs statuts dans l’ordre), `data` (un sous-ensemble), `events` (des types dans cet ordre, d’autres pouvant s’intercaler), `events_exact`, `events_count`, `events_contain` (des événements partiels ; `has` liste des chemins qui doivent être présents) et `run_journal` (des types dans l’ordre dans le journal de la première exécution).

Les **cas de stockage partagé** (`shared-store/*.json`) sont des cas de parcours joués par plusieurs hôtes sur un même stockage (section 29). Ils ajoutent `hosts`, les noms des hôtes, tous démarrés au début sur un stockage vide, chacun avec les workflows et les parcours du cas et ses acteurs scriptés. Une étape est effectuée par l’hôte qu’elle nomme dans `host`. Outre les étapes de parcours :

| Étape | Signification |
|---|---|
| `{"together": [<step>, ...]}` | Les étapes, chacune par son propre hôte, sont effectuées au même moment. Dans `expect`, `accepted` est le nombre d’événements acceptés par l’ensemble d’entre elles, et `timed_out_runs` et `stalled_journeys` sont additionnés sur l’ensemble des hôtes |
| `{"host": "a", "publish": {...}, "stops_before_keeping": true}` | L’hôte effectue tout le travail d’acceptation de l’événement et s’arrête juste avant que ce qu’il a fait soit conservé. Son appelant n’est pas informé que l’événement a été accepté, et l’hôte n’effectue plus aucune étape |
| `{"stop": "a"}` | L’hôte s’arrête entre deux opérations |
| `{"start": "a"}` | Un hôte de ce nom redémarre sur le stockage |

L’`expect` d’une étape d’écoulement du temps (tick) peut aussi donner `stalled_journeys`, le nombre de parcours qu’elle a nouvellement trouvés bloqués. L’`expect` du cas est vérifié par un hôte qui n’a pas participé, en lisant l’ensemble du stockage ; outre les clés d’un cas de parcours, il donne `accepted_events`, le nombre d’identifiants d’événement que le stockage tient pour acceptés, `run_count`, le nombre d’exécutions qu’il conserve, et, par instance, `run_journal_excludes`, des types d’événement qui ne doivent pas apparaître dans le journal de sa première exécution. Un lanceur DOIT aussi vérifier que le journal de chaque exécution est numéroté à partir de 1 sans lacune.

Les **cas de rejeu** (`replay/*.json`), de niveau `replay` sauf s’ils donnent un autre `level`, donnent chacun un `workflow`, une `input` et des `actors` qui produisent l’exécution de référence ; éventuellement un workflow `candidate` ; `ai` (`recorded` ou `live`) ; et, pour `live`, des `candidate_actors` pour les agents IA. `expect` donne `baseline_status`, `candidate_status`, `same_path`, les `verdicts` par nom de nœud (20.3), `regressions` ou `regressions_at_least`, `unrecorded` (le nombre de situations sans enregistrement), `divergence_after` et `error_matches`.

Les cas d’exécution de niveaux `contexts` et `service_levels` ajoutent : dans le script d’un acteur, `contexts`, ce que l’acteur écrit, par nom de contexte, et `takes`, le temps que prend l’exécution ; `clock`, l’instant auquel démarre l’horloge du cas, sur laquelle fonctionnent ensuite le moteur et les acteurs ; dans `deliver`, les étapes `{"advance": <duration>}`, qui fait avancer l’horloge, et `{"check_service_levels": true, "expect": {warnings, breaches, failed}}`, qui demande au moteur de vérifier le travail en attente (23.2) et indique combien d’enregistrements il a nouvellement produits et combien de jetons il a fait échouer ; dans `expect`, `given_contexts`, pour chaque activité nommée, les contextes donnés à son acteur lors de sa dernière exécution (`null` pour aucun contexte du tout), et `contexts`, la valeur de chaque contexte qui en a une à la fin du cas.

Les cas d’exécution de niveau `subworkflows` ajoutent `workflows` : les autres workflows que le workflow du cas peut appeler. Un lanceur donne au moteur ceux-ci ainsi que le workflow du cas lui-même (24.1). `actors` scripte les activités de tous ces workflows, par nom. Le script d’un acteur PEUT donner `human_task: true` : l’acteur confie l’activité à une personne, et le jeton attend (les `options` du cas définissent `wait_for_human_tasks`). Dans `deliver`, `{"complete_task": {"activity": <name>, "output": <object>}}` accomplit, par l’intermédiaire de l’exécution, la tâche de chaque jeton qui attend une personne à une activité de ce nom, dans l’exécution ou dans toute exécution qu’elle a appelée, et `resumes` indique combien il doit y en avoir ; `{"cancel": <reason>}` annule l’exécution (5.8). Dans un cas dont les `options` définissent `simulate`, le lanceur n’enregistre aucun acteur, et les activités renvoient ce que scripte `options.simulated_outputs` (24.6). `expect.subworkflow_runs` liste chaque exécution enfant, à toute profondeur, dans l’ordre de leur démarrage : chacune donne des champs que son enregistrement dans le résultat de l’exécution doit comporter (24.7), et PEUT donner `journal`, `journal_contains` et `journal_excludes`, qui s’appliquent au propre journal de cette exécution enfant comme à celui du parent. Un lanceur DOIT aussi vérifier que le journal de chaque exécution enfant est valide et numéroté à partir de 1 sans lacune, que son `run.started` nomme son exécution parente et le `seq` de l’`activity.started` de la tentative du parent, et que le journal du parent enregistre `subworkflow.started` pour elle.

Les cas d’exécution de niveau `a2a` ajoutent `agents` : pour l’URL de chaque carte d’agent, la `card` et les `replies` de l’agent. Un lanceur se substitue à chaque agent : un `GET` de l’URL d’une carte reçoit la carte en réponse, et chaque requête JSON-RPC adressée à l’URL d’interface que nomme la carte reçoit la réponse suivante de cet agent, la dernière se répétant. Une réponse est `{"result": ...}` ou `{"error": ...}`, envoyée comme réponse JSON-RPC à la requête ; toute autre adresse est injoignable. Dans `deliver`, l’étape `{"agent_input": <object or text>}` donne cette entrée à chaque jeton en attente de l’entrée d’un agent (28.6), et `resumes` indique combien il doit y en avoir. Dans `expect`, `agent_card_reads` est le nombre de fois où des cartes ont été lues, `agent_requests` les méthodes JSON-RPC de chaque requête envoyée à un agent, dans l’ordre, et `agent_requests_contain` des requêtes partielles, chacune avec `agent` (l’URL de la carte), `method` et `params`, que l’une des requêtes doit contenir.

Les **cas de mesures** (`measures/*.json`) donnent chacun `recorded`, ce à partir de quoi les mesures sont calculées, sous la forme dans laquelle un hôte l’exporte (les parcours avec leurs instances et les journaux de leurs exécutions), les `options` du rapport (21.1), et `expect` : pour les parcours, les étapes, les workflows et les activités nommés, la valeur de chaque mesure listée, `null` signifiant aucune valeur ; et, lorsqu’ils sont donnés, les canaux, les artefacts, la devise et la liste de ce qui requiert de l’attention. Les nombres sont comparés à 1e-9 près.

Les **cas de connaissances** (`knowledge/*.json`) donnent chacun un `workflow` et des `steps` effectuées dans l’ordre sur une seule base de connaissances, initialement vide :

| Étape | Signification |
|---|---|
| `{"run": "<name>", "actors", "input", "expect"}` | Le workflow est exécuté avec la base de connaissances telle qu’elle se présente alors. `actors` et `input` sont comme dans un cas d’exécution. L’exécution n’est pas ingérée par cette étape |
| `{"ingest": "<name>"}` | Le journal de l’exécution de ce nom est ingéré (15.3) |
| `{"review": <entry>, "by": "<reviewer>"}` | Cette personne revoit l’entrée (15.4) |
| `{"deprecate": <entry>}` | L’entrée est rendue `deprecated` |

Un script d’acteur PEUT donner `reasoning` (`plan`, `rationale`, `alternatives_considered`, `confidence`) : le récit que l’acteur rapporte avec ce résultat, que le moteur journalise sous forme de `reasoning.recorded` (9.2).

Une `<entry>` décrit des entrées par `type`, `node` (le nom du nœud dans la portée de l’entrée), `status`, `observations`, `sources` (le nombre d’exécutions que l’entrée cite) et `reviewed_by` ; tout ce qu’elle omet n’est pas comparé. Dans une étape `review` ou `deprecate`, elle DOIT décrire exactement une entrée de la base de connaissances.

L’`expect` d’une exécution donne son `status` ; éventuellement `given`, qui, pour un nom d’activité, liste dans l’ordre les entrées qui doivent avoir été données à son acteur à chaque exécution de cette activité, une liste vide signifiant aucune ; et `journal_contains` comme dans un cas d’exécution. L’`expect` du cas donne `entry_count`, le nombre d’entrées que la base de connaissances doit contenir à la fin, et `entries` : chaque `<entry>` doit décrire exactement une entrée, ou autant que l’indique son `count`. Un lanceur DOIT aussi vérifier que chaque source de chaque entrée nomme une exécution qui a été ingérée et au moins un événement du journal de cette exécution, chacun par son `seq` (15.2).

Les **cas d’échange** (`interchange/*.json`, niveau `interchange`) donnent chacun un `kind` :

| `kind` | Donné | `expect` |
|---|---|---|
| `import_bpmn` | `bpmn`, un document BPMN ; éventuellement `dmn`, une liste de documents DMN | `documents` : les documents AWA que donne l’import, dans l’ordre, comparés en tant que valeurs JSON ; ou `error_matches` |
| `import_dmn` | `dmn`, un document DMN | `decisions` : les nœuds de décision que donne l’import ; ou `error_matches` |
| `round_trip` | `workflow`, un document AWA | `round_trip: true` : l’exporter vers BPMN et DMN puis importer le résultat donne un document égal |
| `export_serverless_workflow` | `workflow` | `document` : le document Serverless Workflow, et `not_mapped` : la liste de ce qui n’a pas de correspondance, tous deux comparés exactement |

`error_matches` est une expression régulière à laquelle le message du refus doit correspondre ; les refus nomment l’élément par sa nature et son identifiant, comme dans `complexGateway "G1"`. `feel.json` contient les traductions FEEL de 27.10 : `unary` (une entrée de table FEEL et l’entrée AWA qu’elle devient), `unary_invalid` (du FEEL à refuser), `unary_export` (une entrée AWA, éventuellement le `type` d’une colonne, et son FEEL), `conditions` (une condition BPMN et la condition AWA qu’elle devient), `conditions_invalid`, et `conditions_export` (une condition AWA et son FEEL, `null` lorsqu’elle est écrite dans le langage d’AWA).

Lanceurs : `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`.
Les **cas de télémétrie** (`telemetry/*.json`) donnent chacun un enregistrement et la trace qui doit en être dérivée (section 26). L’enregistrement d’une exécution est `journal`, ses événements dans l’ordre, avec `decision_nodes`, les identifiants des nœuds de décision du workflow ; celui d’un parcours est `journey`, les événements d’une instance. `options.payloads` indique si le déploiement choisit d’inclure les charges utiles (26.6). `expect` donne le `trace_id` que chaque span doit porter, `span_count`, le nombre exact de spans, et `spans` : chacun nomme un `span_id`, que doit avoir exactement un span, et peut indiquer `parent_span_id` (`null` pour la racine), `name`, `kind` (`internal` ou `client`), `start` et `end` (comparés en tant qu’instants), `status` (`ok`, `error`, `unset`) et `status_message`, `attributes` (un sous-ensemble, les valeurs JSON étant comparées exactement, de sorte que `1`, `1.5` et `true` restent distincts), `absent` (des attributs qui ne doivent pas être présents), `events` (les noms de ses événements de span, exactement et dans l’ordre), `events_contain` (des événements de span partiels : un `name`, des `attributes` et `absent`) et `links` (exactement). `expect.otlp_json` donne la requête OTLP/JSON complète, comparée avec les attributs dans n’importe quel ordre. Un cas comportant `report` donne à la place un rapport de mesures (21.1), et `expect` donne `metric_count`, les jauges qui doivent être absentes (`absent`) et, pour chaque jauge nommée, son `unit` et ses points de données (`attributes` et `value`, exactement), avec le `time` et le `start_time` de chaque point.
Les **cas de preuves** (`evidence/*.json`) donnent chacun `recorded`, sous la forme dans laquelle un hôte l’exporte (les parcours avec leurs instances et les journaux de leurs exécutions, les workflows, et les `runs` qui n’appartiennent à aucun parcours), ainsi que les `options` du rapport (32.1). `expect` donne :

| Champ | Signification |
|---|---|
| `summaries` | Pour une partie, un sous-ensemble que son `summary` doit contenir |
| `statements` | Chacun nomme une `part`, un `kind` et un sous-ensemble de `facts` : exactement un constat de cette partie et de cette nature doit contenir ces faits. Lorsque `citations` est donné, les citations de ce constat doivent être exactement celles-ci, comparées en tant qu’ensembles de `{run_id, seq}` et de `{journey_instance_id, seq}` |
| `absent` | Des constats, décrits de la même manière, auxquels aucun constat ne peut correspondre |
| `cited_runs` | Exactement les exécutions que cite le rapport, sur l’ensemble de ses constats |
| `part_ids` | Exactement l’`id` de chaque partie, dans l’ordre |
| `scope_workflows` | Exactement les workflows de `scope`, chacun donné comme un sous-ensemble de son entrée, dans n’importe quel ordre |

Un lanceur DOIT aussi vérifier que le rapport est valide au regard de `evidence-report.schema.json` et que chaque numéro de séquence de chaque citation désigne un enregistrement de `recorded` (32.2).

Les **cas d’évaluation** (`evaluation/*.json`) sont de deux sortes. Un cas de sorte `build` donne `journals`, des événements de journal de plusieurs exécutions, et `expect` : `case_count`, le nombre de cas construits ; `skipped`, le nombre de visites écartées ; et `cases`, chacun nommant un cas par son `id` avec des champs qu’il doit avoir exactement tels qu’ils sont donnés (33.1). Un cas de sorte `run` donne un `workflow`, un `dataset` de cas enregistrés avec lui, éventuellement un workflow `candidate`, et `candidate_actors` : pour un nom d’activité, le script de l’agent IA du candidat comme dans un cas d’exécution, qu’un script placé sous `cases` remplace pour le cas portant cet identifiant. Son `expect` donne `evaluated`, ainsi que le nombre de `skipped`, de `regressions` et d’`improvements` ; `activities`, pour un nom d’activité, ses `cases`, la `value` de chaque taux (`null` signifiant aucune valeur), et les identifiants de cas de ses `regressions` et de ses `improvements` ; et `results`, pour un identifiant de cas, des champs de son compte rendu, `unrecorded` étant le nombre d’appels d’outil sans enregistrement. Un lanceur DOIT valider chaque cas construit au regard de `evaluation-case.schema.json` et chaque rapport au regard de `evaluation-report.schema.json`.

Les **cas d’autorisation** (`authorization/*.json`, niveau `authorization`) donnent chacun un `workflow`, l’`authorization` du déploiement (30.2) et, comme dans un cas d’exécution, `actors`, `tools` et `agents`. Une activité dont le type d’acteur est `human` attend une personne : son acteur ouvre une tâche et le jeton attend (5.6). Les autres activités suivent `actors`. Le cas donne des `steps`, effectuées dans l’ordre :

| Étape | Signification |
|---|---|
| `{"start": {"principal", "input"}}` | L’exécution est lancée par ce principal, ou par l’hôte lorsqu’aucun n’est donné, avec cette entrée ; elle se poursuit ensuite jusqu’à se stabiliser |
| `{"complete": {"activity", "principal", "output"}}` | Ce principal répond, avec cette sortie, à la tâche du jeton qui attend à l’activité de ce nom ; l’exécution se poursuit ensuite jusqu’à se stabiliser |

L’`expect` de chaque étape donne `allowed`, si l’étape a été acceptée ; pour un refus, `code` (`FORBIDDEN`) et, lorsqu’elle est donnée, la `reason` de la décision ; et, lorsqu’il est donné, le `status` de l’exécution après l’étape. L’`expect` du cas donne `started: false` pour une exécution qui ne doit pas exister, sans journal ; sinon `status`, et `decisions` : les `data` de chaque événement `authorization.decided`, dans l’ordre, chacune comparée comme un sous-ensemble, et exactement autant qu’il en est listé. Il peut aussi donner `visited` (les activités réalisées par les acteurs scriptés), `data`, `journal`, `journal_contains`, `journal_excludes`, `journal_count`, `agent_card_reads` et `agent_requests`, comme dans un cas d’exécution.

Les **cas de versionnement** (`versioning/*.json`, niveau `versioning`) donnent chacun `workflows`, plusieurs versions d’un même workflow (même `id`, `version` différente), éventuellement `journeys`, des `actors` comme dans un cas d’exécution, où `{"waits": true}` fait de l’acteur une personne qui n’a pas encore répondu, de sorte que le jeton attend (5.6), et une heure de départ `start` pour l’horloge du cas. La plupart donnent des `steps`, effectuées dans l’ordre par un seul hôte sur un seul stockage :

| Étape | Signification |
|---|---|
| `{"register": "<version>"}` | L’hôte enregistre cette version. Les parcours du cas sont enregistrés avec la première |
| `{"start": {"input", "version"}, "as": "<name>"}` | L’hôte lance une exécution du workflow, sur `version` si elle est donnée, et le cas la désigne par ce nom |
| `{"publish": {...}, "as": "<name>"}` | Comme dans un cas de parcours ; avec `as`, la première exécution que l’événement a lancée est désignée par ce nom |
| `{"complete": {"run", "node", "output"}}` | La personne que l’exécution nommée attend au nœud de ce nom répond avec `output` |
| `{"restart": true}` | Un nouvel hôte sur ce que le premier a conservé, avec toutes les versions enregistrées jusque-là. Avec `{"versions": [...]}`, avec ces versions seulement ; `expect.refused` indique alors qu’il doit refuser de démarrer (25.1), et le cas se poursuit avec l’hôte qu’il avait |
| `{"advance": "<duration>"}`, `{"tick": true}` | Comme dans un cas de parcours |
| `{"migrate": {"run", "plan", "dry_run"}}` | L’hôte migre l’exécution nommée comme l’indique le plan, ou effectue une exécution à blanc (25.3) |
| `{"check": {"to_version", "from_version", "plan"}}` | L’hôte vérifie les exécutions et les versions du workflow (25.4) |

L’`expect` d’une étape `start` ou `publish` peut donner la `version` et le `status` de l’exécution. L’`expect` d’une étape `migrate` donne `refusals`, les codes de chaque refus, comparés dans n’importe quel ordre (une liste vide : aucun), et peut donner `applied`, `dry_run`, `status` (du résultat), `tokens` (les jetons au repos, chacun sous la forme de noms de nœud `from` et `to`, de `wait` et d’`outcome`, exactement et dans l’ordre), `data_changes` (exactement autant de modifications, chacune contenant ce qui est donné, dans l’ordre), ainsi que `run_version` et `run_status`, la version et le statut de l’exécution après l’étape. L’`expect` d’une étape `check` donne `automatic` (sur toutes les versions comparées), `positions` (chaque position de chaque version comparée, dans l’ordre, chacune sous la forme `node`, `wait`, `class` et, lorsqu’ils sont donnés, `to`, `outcome` et `candidates`, par nom de nœud) et `runs`, qui indique si chaque exécution nommée est `migratable`. L’`expect` du cas donne `visited`, les noms des activités réalisées par les acteurs, dans l’ordre, sur l’ensemble du cas, et `runs` : pour chaque exécution nommée, sa `version` et son `status` à la fin, `data` (un sous-ensemble des données d’un jeton), `data_absent` (des chemins qu’aucun jeton ne possède), ainsi que `journal`, `journal_contains`, `journal_excludes` et `journal_count` comme dans un cas d’exécution. Un lanceur DOIT aussi vérifier que chaque journal est numéroté à partir de 1 sans lacune et que ses événements sont valides.

Un cas qui donne `state` au lieu d’étapes donne l’état d’une exécution tel qu’il a été enregistré : sa `version`, son `status` et ses `tokens`, chacun avec un `id`, le nom de son `node`, son `status`, ses `data` et, pour un jeton au repos, `waits` (`kind` et, pour une minuterie, son `due_at`). Un lanceur écrit l’état sous la forme que conserve son moteur (10.3), vérifie le `migrate.plan` du cas par rapport à cet état sans hôte, et compare `refusals`, `refused_tokens` (le jeton nommé par chaque refus, dans l’ordre), `tokens` et `timers`, l’échéance que conserve la minuterie de chaque jeton.

Lanceurs : `sdk/typescript/tests/conformance.test.ts`, `sdk/python/tests/test_conformance.py`. Tous deux exécutent les cas de stockage partagé sur une base PostgreSQL qu’ils démarrent, ou sur celle que nomme `AWA_TEST_POSTGRES_URL`, et les signalent comme ignorés, avec la raison, lorsqu’il n’y en a aucune.

## Annexe B. Modifications depuis la version 1.0

- La sémantique d’exécution, le langage d’expressions de condition et la vérification sont désormais spécifiés de manière normative.
- Une exécution comportant un jeton en échec est `failed` (les moteurs 1.0 indiquaient `completed`).
- Le routage ne se rabat jamais sur le premier arc lorsque des conditions existent et qu’aucune n’est vraie.
- La vérification échoue en mode fermé.
- `verification` fait partie du schéma d’activité ; `judge_model_id` n’a pas de valeur par défaut propre à un fournisseur.
- Ajout de `awa_version` au workflow.
- Introduction des niveaux de conformité et d’une suite de conformité.
- Journal d’exécution à trois niveaux de trace (section 9).
- Politique de nouvelle tentative (`retry`) des activités, lettres mortes, points de reprise, rétablissement et clés d’idempotence (section 10).
- Contrats de résultat : schéma de sortie, postconditions, budgets et escalade vers une personne (section 11).
- Références de modèle indépendantes des fournisseurs, avec niveaux de capacité (section 12).
- Division parallèle, jonction synchronisante, événements de début, de fin et de minuterie, annulation dès le premier échec et compensation (section 13).
- Plusieurs arcs inconditionnels partant d’un même nœud constituent désormais une division parallèle ; les moteurs 1.0 ne suivaient que le premier.
- Les `roles` font partie du document de workflow ; les champs d’une `output` à valeur objet sont fusionnés dans les données du jeton (5.2).
- Recette et rejeu définis comme des artefacts dérivés du journal (section 14).
- Couche de connaissances avec échange au format Open Knowledge Format (section 15).
- Routeur de modèles avec replis ordonnés par niveau ; fournisseurs OpenAI, open source et embarqués (12.4 à 12.6).
- Les nœuds de décision peuvent être tranchés par un modèle parmi des options énumérées (section 16).
- Outils exécutables avec liaisons, permissions et un enregistrement journalisé de chaque appel (section 17).
- Tables de décision entièrement spécifiées : grammaire des entrées, politiques de correspondance strictes avec conflits, `priority` des règles, sorties fusionnées dans les données du jeton afin que les décisions puissent être enchaînées (5.5.1 à 5.5.3).
- Moteurs de décision externes en tant que point d’extension (5.5.4).
- `unique` et `any` échouent désormais en cas de conflit ; les moteurs 1.0 prenaient la première règle correspondante.
- Événements métier au format CloudEvents ; les événements de message et de signal les publient ou retiennent un jeton jusqu’à l’arrivée de l’un d’eux, avec corrélation et un arc de délai d’expiration ; statut d’exécution `waiting_event` ; niveau de conformité `events` (section 18).
- Parcours : étapes, déclencheurs, objectifs et sorties sur des événements métier, liés aux exécutions par `run_id` (section 19).
- Rejeu contrefactuel d’une exécution enregistrée sous un modèle, un prompt, un contrat ou une règle modifiés (section 20).
- Les parcours déclarent des points de contact (canal, technologie, ce qui est échangé sous forme d’artefacts métier) et une estimation de l’humeur du sujet dont chaque changement est marqué comme mesuré ou inféré ; les parcours d’un même sujet sont reliés par la clé de sujet et par les événements métier (19.7 à 19.9).
- Niveaux de conformité `model_decision`, `tools`, `journeys` et `replay`, chacun avec des cas indépendants du langage.
- Un hôte de parcours conserve son état de manière durable et se rétablit après un redémarrage (19.10).
- Niveaux de conformité `routing` (section 12) et `knowledge` (section 15), chacun avec des cas indépendants du langage.
- Une étape peut nommer son responsable (`owner`), transmis par `journey.stalled` ; un hôte détient son état sauvegardé de manière exclusive (19.2, 19.10).
- Une étape et un point de contact peuvent décrire leur `scene`, et un point de contact peut être un `moment_of_truth` : des propriétés informatives pour les personnes et les visualisations ; une image qu’un modèle en tire est signalée comme générée par IA et reste hors des rapports de preuves (19.2, 19.8, AEP 0005).
- Mesures des parcours et des workflows, calculées à partir de l’enregistrement, avec le niveau de conformité `measures` (section 21).
- Les liaisons de contexte sont appliquées : une activité reçoit les contextes qu’elle est liée à lire et aucun autre, et une écriture nécessite une liaison qui l’autorise (section 22, niveau `contexts`). **Un workflow qui lie un contexte requis que rien n’a écrit échoue désormais avec `CONTEXT_MISSING`** là où il s’exécutait auparavant.
- Les niveaux de service sont comparés au temps que prend le travail, et les avertissements et les dépassements sont journalisés ; `breach_action: fail` arrête le travail encore attendu (section 23, niveau `service_levels`).
- Rapports de preuves calculés à partir des journaux et des enregistrements de parcours, chaque constat citant les enregistrements sur lesquels il repose et nommant les dispositions du règlement (UE) 2024/1689 sur l’intelligence artificielle, du NIST AI RMF et de l’ISO/IEC 42001 qu’il peut servir, sans certifier la conformité (section 32, niveau `evidence`), avec des constats sur les garde-fous (dans une douzième partie, `guardrails`, ainsi que parmi les refus et le contrôle humain), sur les décisions d’autorisation, les principaux et les approbations selon le principe des quatre yeux, et sur les exécutions enfants, conservées avec leur exécution de profondeur 0 ; jeux de données d’évaluation constitués à partir des journaux et évaluation d’un candidat par rapport à eux, et exécutions fantômes à côté de la production (section 33, niveau `evaluation`).
- Exécuteurs intégrés pour les liaisons `mcp`, sur l’entrée et la sortie standard ou en Streamable HTTP, et pour les appels `grpc` unaires, soumis aux permissions du déploiement (17.7, 17.8). Un agent joint via A2A 1.0 peut réaliser une activité, sous les mêmes contrat, vérification et enregistrement que tout acteur, et un hôte peut proposer un workflow en tant qu’agent A2A (section 28, niveau `a2a`).
- Le journal et l’enregistrement de parcours sous forme de traces OpenTelemetry, avec des identifiants dérivés de l’exécution et de l’instance de parcours, les conventions sémantiques de l’IA générative, un export OTLP qui ne retarde jamais une exécution, les variables standard `OTEL_EXPORTER_OTLP_*`, et les mesures sous forme de jauges OpenTelemetry ; niveau de conformité `telemetry` (section 26).
- Plusieurs hôtes peuvent partager un même stockage et prendre en charge n’importe quel travail, avec le résultat d’un seul hôte : un contrat de stockage fait de partitions, de détention, d’acceptation unique et de versions, satisfait par un stockage PostgreSQL, avec le niveau de conformité `shared_store` (section 29). Un répertoire d’exécution n’appartient toujours qu’à un seul hôte à la fois (19.10).
- Identité et autorisation : des principaux pour les personnes, les agents et les applications, issus de la requête authentifiée et du déploiement ; une politique d’autorisation déclarative dans le déploiement, avec primauté du refus, refus par défaut, conditions portant sur le principal et sur les données de l’exécution, séparation des fonctions et approbations selon le principe des quatre yeux ; application au démarrage d’une exécution, avant qu’un agent ne réalise une activité ou ne joigne un agent via A2A, lors des appels d’outil et lorsqu’une personne accomplit une tâche ; les refus échouent avec `FORBIDDEN` ; `principal` sur les événements d’exécution et d’activité, et l’événement de journal `authorization.decided` ; un moteur de politique externe peut être branché comme décideur ; niveau de conformité `authorization` (section 30).
- Sous-workflows : une activité dotée de `is_expandable` et de `expansion_workflow_id` est réalisée par une exécution enfant de ce workflow, avec mise en correspondance des entrées et des sorties (`subworkflow`), son résultat étant soumis au contrat et à la vérification de l’activité, des nouvelles tentatives qui lancent un nouvel enfant, des attentes qui remontent jusqu’au parent, une annulation qui atteint l’enfant, des événements de journal `subworkflow.*`, une limite de profondeur, des exécutions enfants conservées avec leur parent dans un répertoire d’exécution et dans la partition du parent d’un stockage partagé, et le niveau de conformité `subworkflows` (section 24). **Une telle activité était auparavant réalisée par son acteur ; elle exécute désormais le workflow nommé, et échoue avec `SUBWORKFLOW_NOT_FOUND` lorsque ce workflow n’est pas donné au moteur.**
- Échange avec BPMN 2.0 et DMN 1.x, import et export sans perte grâce à l’espace de noms d’extension `awa:` (`spec/xsd/awa-interchange.xsd`), ce qui n’est pas importé étant refusé et nommé ; export vers CNCF Serverless Workflow 1.0 avec la liste de ce qui n’a pas de correspondance ; niveau de conformité `interchange` (section 27).
- Les exécutions conservent la version de leur workflow sur laquelle elles ont démarré pendant que des versions plus récentes sont enregistrées, dans un répertoire d’exécution comme dans un stockage partagé (la migration 2 du stockage conserve toutes les versions) ; une exécution au repos ne passe à une autre version que par un plan de migration explicite, vérifié dans son ensemble et refusé avec des raisons nommées, appliqué en une seule modification et enregistré sous forme de `run.migrated` ; deux versions sont comparées position par position ; niveau de conformité `versioning` (section 25).
- Garde-fous sur ce qui entre dans les agents IA et les outils et sur ce qui en sort : déclarés sur le déploiement, le workflow, un rôle, une activité ou un outil, aux points de contrôle `input`, `output` (avant le contrat et la vérification), `tool_call` et `tool_result` ; vérifications déterministes portant sur les données à caractère personnel, les listes de refus, les marqueurs d’injection de prompt, la taille, le JSON Schema, les valeurs et les sujets autorisés, ainsi que classifieurs par modèle ou externes ; actions bloquer, caviarder, réessayer avec un retour, escalader et avertir ; l’enregistrement `guardrail.triggered`, avec positions et catégories et jamais le texte trouvé ; erreur d’intégrité `invalid_guardrail` ; niveau de conformité `guardrails` (section 31).
- Une exécution enfant qui a échoué pour une cause permanente met fin immédiatement à son activité d’appel : la cause, à savoir le code du premier échec au niveau le plus profond, est enregistrée comme `error.cause`, et les codes permanents sont listés dans une seule table (10.1, 24.3, AEP 0004).
