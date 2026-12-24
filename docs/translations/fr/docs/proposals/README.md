---
translation_of: docs/proposals/README.md
source_sha256: 10fa0f7b3796bc1533ba116119d83f923573a1e8c2e3a438e96607da6eeb6dba
---

# Propositions d’amélioration d’AWA (AWA Enhancement Proposals)

Une AWA Enhancement Proposal (AEP), ou proposition d’amélioration d’AWA, décrit une modification de la spécification, des JSON Schemas ou de la suite de conformité. Elle consigne le problème, la décision et ses raisons, afin que les implémenteurs et les relecteurs comprennent chaque règle longtemps après sa rédaction. Les décisions suivent [`GOVERNANCE.md`](../../GOVERNANCE.md).

## Quand rédiger une proposition

Rédigez une proposition pour toute modification d’un artefact normatif :

- une nouvelle section, une nouvelle règle ou une règle modifiée dans `docs/specification.md` ;
- une propriété nouvelle ou modifiée dans `spec/json-schema` ;
- un nouveau niveau de conformité, ou une modification du résultat attendu d’un cas.

Les corrections de formulation qui conservent le sens d’une règle, les fonctionnalités de SDK que la spécification couvre déjà, la documentation et les exemples passent directement par une pull request.

## Cycle de vie

| Statut | Signification |
|---|---|
| `draft` | L’auteur rédige la proposition et accueille volontiers les premiers commentaires. |
| `review` | La proposition est complète, et la période d’examen de [`GOVERNANCE.md`](../../GOVERNANCE.md#decision-making) est en cours. |
| `accepted` | Le responsable du projet a approuvé la proposition. La modification peut être implémentée. |
| `implemented` | Le texte normatif, les schémas, les cas de conformité et l’implémentation de référence sont fusionnés. |
| `final` | Une seconde implémentation réussit les cas, et la modification fait partie d’une version publiée de la spécification. |
| `withdrawn` | L’auteur a retiré la proposition. Le fichier est conservé pour mémoire. |
| `superseded` | Une proposition ultérieure a remplacé celle-ci, et le fichier renvoie vers elle. |

## Rédiger une proposition

1. Copiez [`0000-template.md`](0000-template.md) vers `NNNN-short-title.md`, avec le prochain numéro libre.
2. Remplissez chaque section du modèle. Le texte normatif est rédigé tel qu’il figurera dans la spécification.
3. Ouvrez une pull request intitulée `AEP NNNN: Short title`, avec le statut `review`.
4. Répondez aux commentaires de relecture dans la pull request. L’éditeur de la spécification fusionne la proposition une fois qu’elle est acceptée.

## Index

| Numéro | Titre | Statut | Spécification |
|---|---|---|---|
| 0001 | [Le processus des AEP](0001-aep-process.md) | `final` | Gouvernance |
| 0002 | [Le point de contrôle du garde-fou `tool_result`](0002-guardrail-stage-tool-result.md) | `implemented` | 31.3, 31.5, 17.3 |
| 0003 | [Le démarrage d’une exécution enfant fait partie de son activité d’appel](0003-child-run-start-authorization.md) | `implemented` | 24.2, 30.4 |
| 0004 | [Une exécution enfant qui a échoué pour une cause permanente n’est pas redémarrée](0004-permanent-causes-of-child-failures.md) | `implemented` | 9.3, 10.1, 24.3 |
| 0005 | [Moments de vérité et scènes](0005-moments-of-truth-and-scenes.md) | `implemented` | 19.2, 19.8 |
