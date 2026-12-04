---
translation_of: docs/proposals/0003-child-run-start-authorization.md
source_sha256: 8eede848737e5ee0464f53d0dcf7b537b77b070e490a2b3739b5a4a05c986500
---

# AEP 0003 : Le démarrage d’une exécution enfant fait partie de son activité d’appel

| Champ | Valeur |
|---|---|
| Statut | `implemented` |
| Auteur | Yannick HUCHARD |
| Date de création | 2026-11-27 |
| Version de la spécification | 1.1 |
| Sections | 24.2, 30.4, 30.6 |
| Niveau de conformité | `subworkflows`, `authorization` |

## Décision

| | |
|---|---|
| **Décision** | Sous une politique d’autorisation, le démarrage d’une exécution enfant fait partie de la réalisation de son activité d’appel. L’activité d’appel est décidée en tant que `perform_activity` ; l’exécution enfant n’est pas décidée en tant que `start_run`. Chaque activité au sein de l’exécution enfant est décidée comme dans toute exécution. |
| **Retenue parce que** | Une seule décision régit une seule étape. L’auteur d’une politique d’autorisation accorde chaque workflow une seule fois, et un appel à un sous-workflow continue de fonctionner lorsque la politique accorde l’activité d’appel. |
| **Coût** | Une politique d’autorisation ne peut pas interdire qu’un workflow soit démarré au moyen d’un appel tout en autorisant l’activité d’appel. La section « Évolution » ci-dessous indique comment ajouter ce contrôle ultérieurement. |
| **Alternatives** | Décider `start_run` pour chaque exécution enfant, au nom du principal qui a démarré l’exécution racine, ou au nom de l’hôte. |

## Problème

Lorsque le workflow « Claim » appelle le workflow « Approval », le moteur démarre une exécution enfant. La section 30 décide qui peut démarrer une exécution (`start_run`) et qui peut réaliser une activité (`perform_activity`). Une exécution enfant relève des deux : c’est une exécution, et c’est la manière dont le parent réalise l’une de ses activités. La spécification doit dire quelle décision s’applique.

La revue d’intégration de la version 1.1 a mis en évidence le coût de la seconde lecture. La première implémentation décidait `start_run` pour chaque exécution enfant : une politique d’autorisation qui permettait à des personnes de démarrer « Claim » refusait chaque exécution enfant « Approval » avec `FORBIDDEN`, et chaque sinistre échouait.

## Proposition

```mermaid
flowchart LR
    subgraph Parent["Parent run: Claim"]
        S["Ana starts the run"] -->|"start_run, decided"| A1["Register claim"]
        A1 --> CA["Approve: the call activity"]
    end
    CA -->|"perform_activity, decided"| Start["Child run starts<br/>(no start_run decision)"]
    subgraph Child["Child run: Approval"]
        Start --> R["Review"]
        R -->|"complete_task and approve, decided"| Rec["Record decision"]
    end
    Rec --> Out["The outcome returns to Approve"]
```

- L’activité d’appel du parent est décidée en tant que `perform_activity`, comme toute activité.
- L’exécution enfant démarre sans décision `start_run`.
- Le `run.started` de l’exécution enfant désigne comme `principal` la personne ou l’entité qui a démarré l’exécution de profondeur 0, de sorte que le journal indique pour le compte de qui l’exécution enfant s’exécute.
- Chaque activité de l’exécution enfant est décidée comme dans toute exécution, et la réponse d’une personne à une tâche de l’exécution enfant est décidée dans l’exécution enfant, pour cette personne.
- Les règles de séparation des fonctions et des quatre yeux traitent l’exécution de profondeur 0 et toutes ses exécutions enfants comme un seul journal (30.6) : la personne qui a soumis dans le parent ne peut pas approuver dans l’exécution enfant.

La figure 24-1 de la spécification montre la même séquence.

## Pourquoi c’est sûr

Cette conception n’ajoute aucun moyen de contourner la politique d’autorisation :

1. Quelqu’un doit être autorisé à démarrer l’exécution racine (`start_run`).
2. L’activité d’appel doit être autorisée (`perform_activity`).
3. Chaque activité au sein de l’exécution enfant est décidée, avec les mêmes principaux et les mêmes règles.
4. La séparation des fonctions couvre le parent et l’exécution enfant, si bien que déplacer une décision dans un sous-workflow ne permet pas d’y échapper.

## Effet sur les documents existants

Chaque document existant conserve son sens. Une politique d’autorisation écrite pour la version 1.1 n’a besoin d’aucune règle pour les workflows qui sont uniquement appelés.

## Alternatives envisagées

- **Décider `start_run` pour chaque exécution enfant, au nom de celui qui a démarré la racine.** Chaque politique d’autorisation doit alors lister chaque workflow appelé, et une politique qui en oublie un fait échouer chaque exécution qui l’appelle. Le contrôle ainsi ajouté est rarement utile, puisque l’activité d’appel est déjà décidée.
- **Décider `start_run` pour chaque exécution enfant, au nom de l’hôte.** L’hôte se ferait passer pour la personne, ce qui masque qui a agi. La revue d’intégration a rejeté cette lecture pour cette raison.

## Évolution

Un déploiement qui doit contrôler quels workflows peuvent être appelés pourra disposer, dans une version ultérieure, d’un paramètre optionnel, par exemple `authorization.decide_child_starts: true`, sous lequel chaque exécution enfant est décidée en tant que `start_run` pour celui qui a démarré la racine. Cette modification ferait l’objet de sa propre proposition, avec ses cas de conformité, et le comportement par défaut resterait celui que fixe la présente proposition.

## Notes d’implémentation

Les deux SDK suivent cette règle (`sdk/typescript/src/runtime/workflow_engine.ts`, `sdk/python/awa/runtime/workflow_engine.py`), et `tests/seams.test.ts` et `tests/test_seams.py` contiennent les tests qui l’ont fixée.
