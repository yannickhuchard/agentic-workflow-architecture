---
translation_of: docs/proposals/0001-aep-process.md
source_sha256: 0c73531433852fd3d6e540f3b1e73574d6d0d268378e2c5aadaad8a3423ac4b2
---

# AEP 0001 : Le processus des AEP

| Champ | Valeur |
|---|---|
| Statut | `final` |
| Auteur | Yannick HUCHARD |
| Date de création | 2026-11-26 |
| Version de la spécification | Toutes les versions à partir de la 1.1 |
| Sections | Gouvernance |
| Niveau de conformité | Aucun |

## Problème

AWA 1.1 est née de la version 1.0 par l’ajout de dix nouvelles sections (24 à 33). Chaque section a été conçue avec ses cas de conformité et implémentée dans deux SDK. Une organisation qui évalue AWA en tant que norme demande comment de telles modifications sont proposées, examinées et acceptées, et où sont consignées les raisons de chaque règle.

## Proposition

Toute modification normative découle d’une proposition écrite, conservée dans `docs/proposals`, examinée dans une pull request et tranchée selon [`GOVERNANCE.md`](../../GOVERNANCE.md). La proposition passe par les statuts `draft`, `review`, `accepted`, `implemented` et `final`. Une modification devient définitive lorsque deux implémentations indépendantes réussissent ses cas de conformité.

## Texte normatif

Cette proposition modifie la gouvernance du projet et laisse inchangé le texte de la spécification.

## Effet sur les documents existants

Chaque document existant conserve son sens. Les sections 1 à 33 de la spécification 1.1 constituent la base à partir de laquelle partent les propositions ultérieures.

## Alternatives envisagées

- **Des décisions consignées uniquement dans les tickets.** Les tickets consignent bien les discussions, mais sont plus difficiles à retrouver par la suite. Un fichier par proposition conserve la décision et ses raisons à côté de la spécification.
- **Un dépôt distinct pour les propositions.** Un dépôt distinct sépare chaque proposition des cas de conformité et du code qui l’implémentent. Un dépôt unique les réunit dans la même pull request.

## Hors du champ

Le transfert du projet vers une fondation, que décrit [`ROADMAP.md`](../../ROADMAP.md).
