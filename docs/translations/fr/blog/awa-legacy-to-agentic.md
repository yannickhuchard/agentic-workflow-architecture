---
translation_of: blog/awa-legacy-to-agentic.md
source_sha256: 2eb87cb565f57d0f93e4579c452c291758012adc1d53a578a0dba3de68d07c79
title: "Agentic Workflow Architecture (AWA) : relier les systèmes historiques et l’automatisation des processus par l’IA"
---

# Agentic Workflow Architecture (AWA) : relier les systèmes historiques et l’automatisation des processus par l’IA

À mesure que les organisations étendent leurs initiatives d’IA, l’obstacle à la création d’une réelle valeur métier réside souvent dans l’intégration d’agents intelligents à des systèmes historiques rigides. L’**Agentic Workflow Architecture (AWA)** s’impose comme un cadre puissant pour résoudre précisément ce problème : représenter des workflows de bout en bout, exécuter des simulations statistiques, recueillir des indicateurs lean détaillés et, en définitive, faire migrer des points de contact manuels lents vers des processus agentiques autonomes.

Voici une analyse approfondie de la manière dont AWA accompagne l’ensemble du cycle de vie de l’amélioration des processus métier (Business Process Improvement, BPI).

## 1. Représenter des workflows complexes de bout en bout

La plupart des processus historiques existent en silos. AWA fournit une interface déclarative unificatrice (accessible au moyen de JSON et des SDK TypeScript et Python) qui normalise le routage des processus, quel que soit celui — ou ce — qui exécute la tâche.

Le moteur repose sur une capacité **multi-acteurs** normalisée, avec quatre types natifs :
- `application` : pour les appels aux mainframes historiques et aux API REST/SOAP.
- `human` : pour la validation et les approbations manuelles.
- `robot` : pour les exécutions robotiques physiques (RPA/matériel).
- `ai_agent` : pour les tâches pilotées par de grands modèles de langage (par exemple avec Gemini 2.5).

En construisant un graphe AWA au moyen de contextes `shared_state` ou `message_passing`, les équipes peuvent définir un routage complexe des arcs, avec une logique de décision **DMN (Decision Model and Notation)** intégrée nativement grâce à de puissantes expressions FEEL. Vos systèmes historiques continuent de fonctionner en tant qu’acteurs `application`, tandis que des surcouches d’IA modernes consomment sans difficulté des contextes normalisés.

## 2. Visualiser et piloter les flux d’exécution

Cartographier un processus métier ne représente que la moitié du travail ; les parties prenantes doivent le voir pour comprendre où se trouvent les goulets d’étranglement.

AWA offre une prise en charge riche de la visualisation multidimensionnelle :
- **Graphes orientés en 2D :** grâce à des algorithmes de disposition automatique comme `dagre`, les workflows sont représentés dynamiquement sous forme de diagrammes à couloirs, dans lesquels les chemins actifs sont mis en évidence pendant l’exécution.
- **Dispositions spatiales en 3D :** des capacités intégrées reposant sur Babylon.js permettent une cartographie visuelle conceptuelle à plusieurs niveaux (en plaçant vos workflows dans un espace de planification immersif).
- **Le client web Kanban :** pour les tâches avec intervention humaine, AWA fournit un tableau réactif en temps réel. Chaque tâche porte la couleur de l’acteur qui l’exécute (🟣 Agent IA, 🔵 Application, 🟢 Humain), ce qui permet aux responsables de repérer visuellement, au fil du temps, les goulets d’étranglement systémiques depuis un plan de contrôle unifié.

## 3. Une optimisation de la chaîne de valeur fondée sur les données

Pour savoir si un agent IA fait réellement gagner du temps, il faut des indicateurs. AWA intègre une **cartographie de la chaîne de valeur (Value Stream Mapping, VSM)** directement liée à ses jetons d’exécution.

À mesure qu’un jeton parcourt le graphe, AWA recueille et journalise automatiquement :
- `process_time` (le temps d’exécution active)
- `wait_time` (le temps passé en sommeil, par exemple dans une file d’attente humaine)
- `lead_time` (le délai total de livraison de bout en bout)

Surtout, AWA classe nativement les **catégories de gaspillage DOWNTIME**. Si un nœud `application` échoue et impose une nouvelle tentative, le moteur le journalise en tant que `defect`. Si un jeton est mis en pause dans l’attente d’une intervention humaine, il est marqué `waiting`. L’architecture produit ces journaux JSON riches, qui permettent aux praticiens du lean de voir exactement quelles étapes ne produisent aucune `value_added`.

## 4. La stratégie de transformation : de l’existant à l’agentique

La dernière capacité d’AWA, et la plus décisive, est de permettre le passage d’une logique applicative rigide ou de workflows humains lents à des chemins agentiques.

La démarche est simple :
1. **Établir la référence de l’existant :** cartographiez les points d’accès historiques en tâches `application` et les points de contact manuels en tâches `human`. Exécutez le processus, recueillez des données réelles et identifiez les nœuds qui présentent le gaspillage `waiting` le plus élevé et les surcoûts de `lead_time` les plus importants.
2. **Introduire l’agent IA :** pour le bloc goulet d’étranglement, remplacez le type d’acteur par `ai_agent`.
3. **Doter l’agent de compétences :** une IA ne vaut que par ses capacités. Avec AWA, associez-lui une compétence `ai_context` (pour les règles métier et les modes opératoires normalisés) et une compétence `tool_proficiency` (qui lui permet d’exécuter en toute sécurité les points d’accès de validation historiques existants).
4. **Simuler et valider :** testez le nouveau flux agentique dans l’environnement de simulation d’AWA. Comparez les nouvelles analyses VSM simulées à la référence historique, afin de prouver la réduction du gaspillage avant de migrer entièrement.

### Conclusion

L’Agentic Workflow Architecture élimine les approximations du déploiement de l’IA en entreprise. Elle ne se contente pas d’exécuter des prompts de LLM ; elle comble l’écart en faisant de l’agent IA un acteur à part entière, aux côtés de votre personnel et de vos systèmes mainframe historiques existants.

Avec son suivi lean natif, ses règles DMN approfondies et sa gestion robuste des files d’attente d’interaction humaine, AWA se positionne comme l’architecture de référence pour les organisations qui prennent au sérieux l’automatisation moderne des processus.
