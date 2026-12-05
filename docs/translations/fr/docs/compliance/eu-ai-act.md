---
translation_of: docs/compliance/eu-ai-act.md
source_sha256: ba8b061e6c2936a59f6be91ff10b70b5568575d663c0dd6666067511a857efc3
---

# Utiliser les preuves d’AWA pour le règlement (UE) 2024/1689 sur l’intelligence artificielle

Ce guide montre comment une organisation qui exécute sur AWA des processus assistés par l’IA utilise le journal de ces processus comme preuve de ses obligations au titre du règlement (UE) 2024/1689 sur l’intelligence artificielle. Il met aussi les mêmes preuves en correspondance avec le NIST AI Risk Management Framework 1.0 et avec la norme ISO/IEC 42001:2023.

AWA produit des preuves. L’organisation, avec ses conseillers juridiques et ses conseillers en conformité, décide si son système entre dans le champ d’application, à quelle classe de risque il appartient, et si les preuves satisfont chaque obligation. Le rapport de preuves l’indique dès sa première ligne, et la section 32 de la spécification le définit.

## À qui s’adresse ce guide

- Aux **déployeurs** de systèmes d’IA à haut risque, qui surveillent le fonctionnement du système, confient le contrôle humain à des personnes et conservent ses journaux (article 26).
- Aux **fournisseurs** de systèmes d’IA construits sous forme de workflows AWA, qui intègrent dès la conception l’enregistrement, le contrôle humain, l’exactitude et la robustesse dans le système (articles 12 à 15) et le surveillent après sa mise sur le marché (article 72).
- Aux **auditeurs et responsables de la conformité**, qui lisent le rapport de preuves et rattachent chaque constat aux entrées du journal sur lesquelles il repose.

Les dates d’application de chaque obligation sont fixées par l’article 113 du règlement et par toute modification ultérieure. Vérifiez les dates en vigueur pour votre système.

## Comment AWA produit des preuves

AWA produit des preuves en trois étapes.

1. **Le workflow déclare les mesures.** Un document de workflow et son fichier de déploiement indiquent qui réalise chaque étape, ce que chaque étape doit accomplir, quels contrôles s’appliquent à chaque résultat, où une personne décide, quels garde-fous inspectent les entrées et les sorties, et qui peut faire quoi.
2. **Le moteur enregistre ce qui s’est passé.** Chaque exécution écrit un journal en ajout seul (section 9 de la spécification) : chaque activité, chaque contrôle et son résultat, chaque modèle et la décision qu’il a prise, chaque décision d’une personne et qui l’a prise, chaque refus, chaque garde-fou intervenu et chaque appel d’outil.
3. **Le rapport de preuves énonce ce que montre le journal.** `awa evidence` calcule un rapport à partir des journaux (section 32 de la spécification). Chaque constat cite les entrées du journal sur lesquelles il repose, et chaque partie du rapport nomme les dispositions auxquelles elle peut répondre.

Le rapport étant calculé à partir du journal, deux personnes qui le produisent à partir des mêmes entrées obtiennent le même rapport. Les deux SDK produisent des rapports identiques à partir des mêmes journaux.

## Les obligations et les preuves qui y répondent

Le tableau liste les dispositions auxquelles répond le journal d’AWA, ce qu’AWA enregistre pour chacune et la partie du rapport de preuves qui l’énonce. Cette correspondance est informative, comme l’explique la section 32.4 de la spécification.

| Disposition | Ce qu’elle demande | Ce qu’AWA enregistre et fait | Partie du rapport |
|---|---|---|---|
| **Art. 12, par. 1** Enregistrement | L’enregistrement automatique des événements tout au long de la durée de vie du système | Le journal de chaque exécution, chaque événement étant numéroté à partir de 1 et sans lacune ; les entrées de parcours pour les processus qui s’étendent sur plusieurs exécutions | `operation`, `data`, `retention` |
| **Art. 12, par. 2** Journalisation pour les risques, la surveillance après commercialisation et le fonctionnement | Des journaux qui identifient les situations de risque, facilitent la surveillance après commercialisation et soutiennent la surveillance exercée par le déployeur | Les refus, les échecs, les nouvelles tentatives, les lettres mortes, les interventions des garde-fous, les avertissements et dépassements des niveaux de service, les appels d’outils par cible | `refusals`, `failures`, `service_levels`, `tools`, `guardrails` |
| **Art. 12, par. 3, point d)** Identification des personnes qui vérifient les résultats (systèmes visés à l’annexe III, point 1 a)) | L’identité de chaque personne participant à la vérification des résultats | Le principal de chaque personne qui accomplit une tâche ou donne une approbation, avec chaque approbation d’une règle des quatre yeux | `oversight` |
| **Art. 13, par. 3, point b)** Caractéristiques et performance | Des informations sur l’exactitude et sur la performance du système | Chaque modèle utilisé, par activité, avec les décisions qu’il a prises ; chaque contrôle de contrat et chaque résultat de vérification | `models`, `outcomes` |
| **Art. 13, par. 3, point d)** Mesures de contrôle humain | Une description des mesures de contrôle humain | Les escalades vers une personne, les décisions humaines, les annulations, les règles de séparation des fonctions et des quatre yeux, les escalades déclenchées par les garde-fous | `oversight` |
| **Art. 13, par. 3, point f)** Mécanismes de journalisation | La manière dont les journaux sont collectés, conservés et interprétés | Les entrées conservées, leur période, leur mode de charge utile, et les journaux eux-mêmes | `retention`, `data` |
| **Art. 14, par. 4** Contrôle humain effectif | Des personnes capables d’interpréter la sortie, de décider de ne pas en tenir compte, de l’ignorer ou de l’inverser, et d’interrompre le système | Les contrats de résultat qui escaladent vers une personne, les tâches humaines, les garde-fous qui escaladent, l’annulation d’une exécution ; chaque décision humaine avec son principal et avec la sortie qu’elle a remplacée | `oversight`, `guardrails` |
| **Art. 14, par. 5** Vérification par deux personnes (systèmes visés à l’annexe III, point 1 a)) | Une vérification séparée par au moins deux personnes physiques | Les règles des quatre yeux qui comptent des approbateurs distincts, et la séparation des fonctions qui empêche le demandeur d’approuver | `oversight` |
| **Art. 15, par. 1** et **par. 3** Exactitude | Un niveau d’exactitude approprié, avec des indicateurs déclarés | Les contrats de résultat et la vérification de chaque résultat, avec chaque réussite et chaque violation ; des mesures telles que « du premier coup » ; des jeux de données d’évaluation et des scores (section 33) | `outcomes` |
| **Art. 15, par. 4** Robustesse | La résilience face aux erreurs et aux défaillances, avec des solutions redondantes et des plans de sécurité intégrée | Les nouvelles tentatives avec temporisation, les lettres mortes, le repli d’un modèle sur un autre entre fournisseurs, la compensation des étapes achevées, les garde-fous qui bloquent | `failures`, `compensations`, `refusals`, `guardrails` |
| **Art. 15, par. 5** Cybersécurité | La résilience face aux tentatives de modifier l’utilisation ou les sorties du système | Les marqueurs d’injection de prompt dans les entrées et les résultats d’outils, les décisions d’autorisation pour chaque action, les permissions de déploiement sur les outils et les agents | `refusals`, `guardrails` |
| **Art. 26, par. 2** Contrôle par des personnes compétentes | Un contrôle confié à des personnes disposant des compétences, de la formation et de l’autorité nécessaires | Des principaux dotés de rôles et d’attributs, et une politique d’autorisation qui ne laisse décider que ces rôles | `oversight` |
| **Art. 26, par. 5** Surveillance du fonctionnement | Une surveillance sur la base de la notice d’utilisation | Les mesures (section 21), les traces OpenTelemetry (section 26), les niveaux de service (section 23), le rapport de preuves lui-même | `operation`, `failures`, `service_levels`, `tools` |
| **Art. 26, par. 6** Conservation des journaux | Des journaux conservés pendant au moins six mois, sauf disposition contraire du droit applicable | Les journaux dans un répertoire d’exécution ou dans un stockage PostgreSQL partagé ; le rapport indique quelles entrées sont conservées et sur quelle période | `retention`, `data` |

D’autres dispositions s’appuient sur le même journal :

- L’**article 9 (système de gestion des risques)** et l’**article 72 (surveillance après commercialisation)** utilisent des jeux de données d’évaluation constitués à partir d’exécutions enregistrées, des exécutions fantômes d’une version candidate en parallèle de la production, et le rejeu contrefactuel d’exécutions enregistrées avec un modèle ou une règle modifiés (sections 20 et 33).
- L’**article 11 (documentation technique)** utilise le document de workflow lui-même, qui énonce la logique du processus, et la recette (section 14), qui explique comment le processus est construit.
- L’**article 73 (signalement d’incidents graves)** et l’obligation du déployeur d’informer le fournisseur (article 26, paragraphe 5) utilisent le journal de chaque exécution, qui montre la séquence d’événements ayant conduit à un incident, ainsi que les parties `failures` et `refusals` du rapport.

## Configurer un déploiement pour produire des preuves

Un déploiement produit des preuves utiles lorsqu’il déclare les mesures que demandent les obligations. L’exemple détaillé de [`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) utilise chacune des mesures suivantes.

**1. Nommer les personnes et les agents.** Le `authorization.principals` du déploiement attribue une identité à chaque agent et à chaque application, et la requête authentifiée fournit l’identité de chaque personne. Chaque décision du journal nomme alors qui l’a prise.

```json
{ "id": "agent:assessor", "kind": "ai_agent", "name": "Damage assessment agent", "acts_for": { "roles": ["Damage assessor"] } }
```

**2. Indiquer qui peut décider.** La politique d’autorisation accorde à chaque rôle les actions dont il a besoin. La séparation des fonctions empêche la personne qui a ouvert un dossier de sinistre de l’approuver, et une règle des quatre yeux exige deux approbateurs distincts.

```json
"separation_of_duties": [{ "id": "opener-does-not-approve", "activities": ["Adjuster review"], "includes_starter": true }],
"four_eyes": [{ "id": "two-adjusters-approve", "activities": ["Adjuster review"], "approvals": 2 }]
```

Mettez `record_allows` à `true` pour enregistrer chaque décision d’autorisation accordée en plus de chaque refus.

**3. Ajouter des garde-fous.** Un garde-fou au point de contrôle `input`, avec le contrôle `prompt_injection` et l’action `escalate`, confie une entrée manipulée à une personne avant qu’un agent ne la voie. Un garde-fou au point de contrôle `output`, avec le contrôle `personal_data` et l’action `redact`, retire les données personnelles de ce qu’écrivent les agents. Le journal enregistre où un garde-fou est intervenu et quel type d’élément il a trouvé, et tient le texte détecté hors du journal.

**4. Doter chaque activité d’IA d’un contrat de résultat.** Un schéma de sortie, des postconditions et une escalade vers une personne rendent chaque résultat d’IA vérifiable, et chaque contrôle apparaît dans la partie `outcomes`.

**5. Conserver les journaux.** Démarrez le serveur avec `AWA_DATA_DIR` pour un répertoire d’exécution, ou avec `AWA_RUNTIME_STORE` pour un stockage PostgreSQL partagé, et conservez les journaux pendant la durée qu’exigent vos obligations. `awa run --journal <file>` écrit le journal d’une seule exécution.

**6. Surveiller le fonctionnement.** `awa measures` et `GET /api/v1/measures?format=openmetrics` fournissent les mesures des parcours et des workflows, et les variables `OTEL_EXPORTER_OTLP_*` envoient chaque exécution à un collecteur OpenTelemetry.

## Produire le rapport

Le rapport est calculé à partir d’un répertoire d’exécution ou de fichiers de journal.

```bash
awa evidence .awa --from 2026-09-01 --to 2026-10-01 --format html -o evidence.html
```

```bash
awa evidence examples/claims-settlement/evidence/journals --as-of 2026-11-26T09:00:00.000Z --format md -o evidence-report.md
```

| Option | Effet |
|---|---|
| `--from`, `--to` | Retient les exécutions et les parcours qui ont démarré pendant la période. Une exécution enfant est retenue avec son exécution de premier niveau. |
| `--workflow` | Retient les exécutions des workflows nommés, avec leurs exécutions enfants. |
| `--format json\|md\|html` | Du JSON conforme à `spec/json-schema/evidence-report.schema.json`, du Markdown, ou une page HTML unique. |
| `--as-of` | Fixe l’instant auquel le rapport est établi, afin que les mêmes entrées donnent toujours le même rapport. |

Un serveur démarré avec `awa serve` propose le même rapport sur `GET /api/v1/evidence`. Le `awa evidence` du SDK Python produit le même rapport à partir des mêmes journaux.

## L’exemple détaillé

[`examples/claims-settlement/evidence`](../../examples/claims-settlement/evidence) fait passer trois sinistres automobiles par le workflow de règlement des sinistres, sous un déploiement doté de principaux, d’une politique d’autorisation, d’une séparation des fonctions, d’une règle des quatre yeux et de deux garde-fous. Il produit ensuite le rapport en JSON, en Markdown et en HTML. Le script fixe l’horloge et les identifiants, si bien que les fichiers sont identiques à chaque exécution.

| Sinistre | Ce qui se passe | Où le rapport l’énonce |
|---|---|---|
| Courant | Le sinistre est réglé sans intervention humaine. Un contrôle de contrat en échec et un dépassement de délai donnent chacun lieu à une nouvelle tentative, et le garde-fou masque un numéro de téléphone et une adresse e-mail de la lettre adressée au déclarant. | `outcomes`, `failures`, `guardrails` |
| Examiné | La table de décision envoie un sinistre coûteux en examen. Le gestionnaire qui l’a ouvert se voit opposer un refus par la séparation des fonctions, Alice approuve, une seconde approbation par Alice est refusée par la règle des quatre yeux, et Bob approuve. | `models`, `oversight`, `refusals`, `operation` |
| Injection | La description du sinistre contient des instructions destinées aux agents. Le garde-fou d’entrée confie l’évaluation et le contrôle anti-fraude à un gestionnaire de sinistres expérimenté avant qu’aucun agent ne soit appelé. | `guardrails`, `oversight` |

Chaque constat cite ses entrées sous la forme `run 0000003f #37` : l’entrée de numéro de séquence 37 dans le journal de l’exécution dont l’identifiant commence par `0000003f`. Un auditeur ouvre ce journal et lit l’entrée.

## Lire le rapport

Le rapport comporte douze parties, toujours dans le même ordre : `operation`, `models`, `oversight`, `outcomes`, `refusals`, `failures`, `compensations`, `service_levels`, `tools`, `data`, `retention` et `guardrails`. Chaque partie répond à une question, nomme les dispositions auxquelles elle peut répondre, donne un résumé chiffré, et liste ses constats avec leurs citations.

Le rapport énonce ce que montrent les entrées du journal. Trois appréciations restent du ressort de l’organisation :

- si une mesure était adaptée au risque du système, par exemple si une politique d’autorisation a confié le contrôle aux bonnes personnes ;
- ce que les garde-fous ont examiné sans rien y trouver, puisque le journal enregistre les moments où un garde-fou est intervenu ;
- si la période de conservation des entrées satisfait à l’article 26, paragraphe 6, et au droit relatif aux données à caractère personnel.

## Liste de contrôle pour un déployeur

1. Déterminez, avec vos conseillers, si votre système entre dans le champ d’application et dans quelle classe de risque.
2. Attribuez une identité à chaque agent, application et personne dans le déploiement.
3. Rédigez une politique d’autorisation qui ne laisse décider que des rôles compétents, avec des règles de séparation des fonctions et des quatre yeux là où une décision les exige.
4. Dotez chaque activité d’IA d’un contrat de résultat, et d’une escalade vers une personne là où les enjeux le justifient.
5. Ajoutez des garde-fous d’entrée et de sortie contre l’injection de prompt et pour les données personnelles.
6. Conservez les journaux dans un répertoire d’exécution ou dans un stockage partagé pendant la durée qu’exigent vos obligations.
7. Produisez le rapport de preuves pour chaque période de surveillance avec un `--as-of` fixe, et archivez-le avec les journaux qu’il cite.
8. Examinez les parties `oversight`, `refusals`, `failures` et `guardrails` à chaque période, et agissez en fonction de ce qu’elles montrent.

## Les mêmes preuves pour le NIST AI RMF et la norme ISO/IEC 42001

Chaque partie du rapport nomme aussi les fonctions du NIST AI RMF et les articles de la norme ISO/IEC 42001 auxquels elle répond.

| Partie du rapport | NIST AI RMF | ISO/IEC 42001 |
|---|---|---|
| `operation` | MEASURE | 9.1, annexe A.6 |
| `models` | MAP, MEASURE | Annexe A.6 |
| `oversight` | GOVERN, MANAGE | Annexe A.3, annexe A.9 |
| `outcomes` | MEASURE | 9.1 |
| `refusals` | GOVERN, MANAGE | Annexe A.6 |
| `failures` | MANAGE | Annexe A.6 |
| `compensations` | MANAGE | |
| `service_levels` | MEASURE, MANAGE | |
| `tools` | MAP | Annexe A.10 |
| `data` | GOVERN | Annexe A.7 |
| `retention` | GOVERN | Annexe A.6 |
| `guardrails` | MEASURE, MANAGE | Annexe A.6, annexe A.7 |

## Références

- Section 32 de la spécification, Preuves : [`docs/specification.md`](../specification.md#32-evidence)
- Sections 30 (identité et autorisation) et 31 (garde-fous) de la spécification
- Le schéma du rapport : [`spec/json-schema/evidence-report.schema.json`](../../spec/json-schema/evidence-report.schema.json)
- La commande : [`awa evidence`](../../sdk/typescript/docs/cli-guide.md#awa-evidence)
