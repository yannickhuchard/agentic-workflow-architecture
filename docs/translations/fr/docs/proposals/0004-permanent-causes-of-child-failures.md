---
translation_of: docs/proposals/0004-permanent-causes-of-child-failures.md
source_sha256: 244018bdc5bb1081643184feab1508179538253c5b1644428f626af62338221c
---

# AEP 0004 : Une exécution enfant qui a échoué pour une cause permanente n’est pas redémarrée

| Champ | Valeur |
|---|---|
| Statut | `implemented` |
| Auteur | Yannick HUCHARD |
| Date de création | 2026-11-27 |
| Version de la spécification | 1.1 |
| Sections | 9.3, 10.1, 24.3 |
| Niveau de conformité | `subworkflows` |

## Décision

| | |
|---|---|
| **Décision** | L’échec d’une exécution enfant porte sa **cause** : le code du premier échec au niveau le plus profond. Lorsque la cause est un code permanent, ou un code que liste le `non_retryable_errors` de l’activité d’appel, l’activité d’appel échoue immédiatement et ne démarre aucune autre exécution enfant. |
| **Retenue parce que** | Un refus de la politique d’autorisation, un blocage par un garde-fou ou un workflow introuvable se reproduisent à l’identique à chaque tentative. Les retenter gaspille des exécutions et remplit le journal de copies du même refus. |
| **Coût** | Une activité d’appel dont l’exécution enfant a été refusée échoue plus tôt qu’auparavant. Les journaux gagnent le champ `error.cause`, que les lecteurs qui ignorent les champs inconnus laissent de côté. |
| **Alternatives** | Continuer à retenter chaque `SUBWORKFLOW_FAILED` ; donner à l’activité d’appel le code propre à l’exécution enfant ; laisser chaque workflow lister les causes sur lesquelles s’arrêter. |

## Problème

Jusqu’à cette proposition, une activité d’appel échouait avec `SUBWORKFLOW_FAILED` quelle que soit la raison de l’échec de son exécution enfant, et `SUBWORKFLOW_FAILED` était retenté selon la politique de nouvelles tentatives de l’activité. Une exécution enfant refusée par la politique d’autorisation (`FORBIDDEN`) ou bloquée par un garde-fou (`GUARDRAIL_BLOCKED`) était donc redémarrée, de nouveau refusée, puis redémarrée, jusqu’à épuisement des tentatives :

```mermaid
sequenceDiagram
    participant P as Call activity "Payment"
    participant C1 as Child run 1
    participant C2 as Child run 2
    participant C3 as Child run 3
    P->>C1: attempt 1
    C1-->>P: FORBIDDEN
    P->>C2: attempt 2
    C2-->>P: FORBIDDEN
    P->>C3: attempt 3
    C3-->>P: FORBIDDEN
    Note over P: Three child runs, three identical refusals,<br/>three statements in the evidence report
```

## Proposition

```mermaid
flowchart TD
    F["Child run fails"] --> R["Parent records subworkflow.failed<br/>with error.code and error.cause"]
    R --> Q{"Is the cause a permanent code (10.1),<br/>or listed in the call activity's<br/>non_retryable_errors?"}
    Q -- "Yes" --> N["activity.failed, retryable false<br/>The call activity fails at once<br/>No new child run"]
    Q -- "No" --> A{"Do attempts remain<br/>under the retry policy?"}
    A -- "Yes" --> S["activity.failed, retryable true<br/>The next attempt starts a new child run"]
    A -- "No" --> E["activity.failed, retryable false<br/>The call activity fails"]
```

1. **La cause.** La cause de l’échec d’une exécution enfant est le code de son premier échec. Lorsque cet échec est lui-même un `SUBWORKFLOW_FAILED`, la cause est celle qu’il porte. La cause est donc toujours le code du premier échec au niveau le plus profond : le `GUARDRAIL_BLOCKED` d’une exécution petite-fille parvient à la racine en tant que `GUARDRAIL_BLOCKED`.
2. **Le journal.** Le moteur enregistre la cause sous la forme `error.cause` dans `subworkflow.failed` (lorsqu’elle diffère de `error.code`), dans le `activity.failed` de l’activité d’appel et dans `token.failed`. Le code reste `SUBWORKFLOW_FAILED`, afin que chaque lecteur qui s’appuyait sur lui continue de fonctionner.
3. **La règle.** Une cause qui est un code permanent (le tableau de 10.1), ou un code que liste le `non_retryable_errors` de l’activité d’appel, exclut toute nouvelle tentative. Toute autre cause est retentée comme auparavant.
4. **Les codes permanents en un seul endroit.** La section 10.1 liste désormais chaque code que le moteur ne retente jamais, avec la section qui le définit, au lieu de laisser chaque règle dans sa propre section.

## Texte normatif

Le texte se trouve dans la spécification : le tableau des codes permanents en 10.1, le paragraphe « Failed » de 24.3 avec la figure 24-2, et le champ `error.cause` de `activity.failed` en 9.3.

## Cas de conformité

| Cas | Ce qu’il montre |
|---|---|
| `subworkflow-permanent-cause-is-not-retried` | Une exécution enfant refusée avec `FORBIDDEN` : une seule exécution enfant, l’activité d’appel échoue avec la cause `FORBIDDEN`, aucune nouvelle tentative |
| `subworkflow-cause-named-by-the-retry-policy-is-not-retried` | Une exécution enfant qui échoue avec un code métier que l’activité d’appel liste dans `non_retryable_errors` : aucune nouvelle tentative |
| `subworkflow-transient-cause-is-retried-with-its-cause` | Une exécution enfant qui dépasse son délai : retentée comme auparavant, avec la cause `TIMEOUT` consignée au journal |
| `subworkflow-cause-comes-from-the-deepest-run` | Une exécution petite-fille bloquée par un garde-fou : ni l’activité d’appel de l’exécution enfant ni celle de la racine ne sont retentées, et toutes deux indiquent `GUARDRAIL_BLOCKED` |

Les deux SDK réussissent les quatre cas. Lorsque la règle est retirée, les trois cas de causes permanentes échouent dans les deux SDK.

## Effet sur les documents existants

Chaque document reste valide. Un comportement change : une activité d’appel dont l’exécution enfant a échoué pour une cause permanente échoue dès sa première tentative au lieu de sa dernière. La spécification étant à l’état de brouillon et le SDK 2.0.0 n’étant pas encore publié, la modification entre directement dans la version 1.1, et elle est mentionnée dans l’annexe B et dans les notes de version.

## Alternatives envisagées

- **Continuer à retenter chaque `SUBWORKFLOW_FAILED`.** C’est le problème que résout la proposition.
- **Donner à l’activité d’appel le code propre à l’exécution enfant.** Le parent échouerait avec `FORBIDDEN` au lieu de `SUBWORKFLOW_FAILED`. Les lecteurs ne pourraient alors plus distinguer un refus du parent d’un refus au sein de son exécution enfant, et chaque lecteur qui s’appuyait sur `SUBWORKFLOW_FAILED` devrait changer. La cause apporte la même information tout en conservant le code.
- **Laisser chaque workflow lister les causes sur lesquelles s’arrêter.** Les codes permanents sont permanents par nature, si bien que chaque workflow répéterait la même liste. La proposition les fixe une fois pour toutes et réserve `non_retryable_errors` aux codes qu’un workflow ajoute.

## Stratégie d’évolution

La proposition est la première étape d’un plan qui rend les nouvelles tentatives prévisibles pour tous les types d’acteurs.

| Étape | Version | Ce qui change | Compatibilité |
|---|---|---|---|
| **1. Causes permanentes** (la présente proposition) | 1.1 | La cause remonte depuis les exécutions enfants ; les codes permanents sont listés une seule fois en 10.1 ; une cause permanente n’est pas retentée | Documents inchangés ; une activité d’appel refusée de manière permanente échoue plus tôt ; les journaux gagnent `error.cause` |
| **2. Classes d’erreurs** | 1.2 | Chaque code de la spécification appartient à une classe : `transient` (un dépassement de délai, un service indisponible), `permanent` (le tableau de 10.1) ou `judged` (un résultat rejeté). Les outils, les agents A2A et les exécuteurs MCP et gRPC indiquent la classe de leurs échecs, et une politique de nouvelles tentatives peut nommer les classes qu’elle retente | Une version mineure : les classes décrivent les règles actuelles, et une politique qui ne nomme aucune classe se comporte comme aujourd’hui |
| **3. Un budget de tentatives commun à tous les niveaux** | 1.2 ou 1.3 | Une exécution de profondeur 0 peut porter un budget total de tentatives pour elle-même et ses exécutions enfants, afin que les politiques de nouvelles tentatives imbriquées ne se multiplient pas (trois tentatives à chacun de trois niveaux font aujourd’hui 27 tentatives) | Un nouveau champ optionnel ; en son absence, chaque niveau conserve sa propre politique |
| **4. Coupe-circuit** | Plus tard | Un hôte cesse, pendant une durée déclarée, d’appeler un outil ou un agent qui échoue de façon répétée pour une cause transitoire, et consigne qu’il l’a fait | Un nouveau paramètre de déploiement optionnel |

Chaque étape ultérieure fait l’objet de sa propre proposition, avec ses cas de conformité et deux implémentations, selon [`GOVERNANCE.md`](../../GOVERNANCE.md).

## Notes d’implémentation

- TypeScript : `sdk/typescript/src/runtime/subworkflow.ts` calcule la cause, et `sdk/typescript/src/runtime/workflow_engine.ts` exporte `PERMANENT_ERRORS` et applique la règle.
- Python : `sdk/python/awa/runtime/subworkflow.py` et `sdk/python/awa/runtime/workflow_engine.py`, avec le même ensemble.
- La cause est conservée dans les données du jeton en échec sous la forme `_error_cause`, afin qu’une exécution grand-parent la lise dans le jeton en échec de son exécution enfant.
