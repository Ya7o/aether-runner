# Plan de développement

## Décision de départ

Livrer d’abord une minute que l’on a envie de rejouer. La validation doit distinguer la satisfaction du saut et l’attrait des décors. Les seuils suivants sont des propositions de travail.

| ID | Priorité | Travail proposé | Critère de sortie |
| --- | --- | --- | --- |
| SOL-01 | P0 | Observer cinq premières parties sans expliquer le geste | Au moins quatre personnes sur cinq passent le premier rocher en trois essais au plus |
| SOL-02 | P0 | Comparer maintien court, rotation et freinage | Au moins trois personnes reproduisent volontairement deux saltos en cinq minutes |
| SOL-03 | P0 | Tester trois formats d’écran sur téléphone et ordinateur | Aucun bouton masqué et l’obstacle suivant est discernable au moins une seconde avant le saut |
| SOL-04 | P0 | Vérifier le son, la veille et les interruptions | Aucun saut fantôme après reprise, aucune piste doublée après dix pauses |
| SOL-05 | P1 | Comparer le saut amplifié à une impulsion constante | Les participants peuvent expliquer le déclenchement et anticiper la réception |
| SOL-06 | P1 | Étudier le gain par répétition du même geste | Les sauts répétés sur terrain vide ne dominent pas systématiquement les traversées techniques de même longueur |
| SOL-07 | P1 | Profiler 15 minutes en Zen sur deux appareils | Relever médiane et 95e centile du temps d’image, mémoire et saccades. Cible initiale de 60 images/s sur appareil de référence |
| DEV-01 | P1 | Ajouter la vérification des types et un test avec navigateur en CI | Une régression sur la commande Voyage ou un import invalide fait échouer la vérification |
| AER-01 | P2 | Concevoir une seule jonction jouable avec Aeria | Deux routes lisibles se rejoignent et l’élan d’entrée reste perceptible, sans commande supplémentaire |
| SYL-01 | P2 | Prototyper un rebond végétal | La majorité des testeurs prédit le sens du rebond sans texte |

## Comment trancher

Si SOL-01 échoue, modifier en priorité le contraste, le premier repère ou l’impulsion. Rejouer les tests avant tout changement de contenu. Si SOL-02 échoue, comparer un freinage plus rapide avec une vitesse de rotation plus faible. Ne changer qu’une variable à la fois.

Une fois la prise en main validée, tester AER-01 avec un parcours témoin à graine fixe. Conserver la jonction si elle motive un choix de trajectoire compréhensible et si sa sortie reste équitable. Sinon, garder Solara seule et explorer SYL-01.

## Hors du prochain cycle

Le sanctuaire, les comptes, les classements, les achats, les événements temporaires et la musique générée à distance attendent une preuve de valeur. Le projet peut se développer sans serveur. Les choix de distribution, de licence et de nom commercial restent à décider.
