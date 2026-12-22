# Terrain et mise en scène

## Lecture d'un secteur

Chaque secteur garde ses connexions, habitants, événements et sanctuaires. Seuls les obstacles et les rondes ont été recomposés : route principale lisible, détour gardé et renfoncement avec un écho enfoui. Les sentiers usés relient les passages ; un passage ouvert émet de la lumière, un passage scellé porte un cadenas.

| Région | Règle de terrain | Ce que le joueur apprend |
| --- | --- | --- |
| Friches | Rafale toutes les 10 s, annoncée 1,4 s avant | S'abriter derrière une structure pleine |
| Bio-Ruche | Corolles de saut dans les deux sens | Lire le chevron, atteindre les poches fermées |
| Cathédrale | Trois veilleuses par secteur | Explorer pour révéler l'écho |
| Fonderie | Purges de vapeur annoncées 1,3 s avant | Traverser entre deux jets |

Une purge retire 5 % des PV maximum sans jamais mettre K.-O. Avec la réduction des animations, les rafales ne déplacent plus le joueur et les sauts sont immédiats.

## Échos enfouis

Vingt échos, un par secteur. Chacun donne 20 crédits et 1 point de lien ; les cinq d'une région ajoutent 80 crédits et un stimulant. Les vingt débloquent le succès « Archiviste des échos ». Ils réapparaissent au Nouveau Cycle+ ; le succès reste acquis. La sauvegarde utilise de simples drapeaux `echo_<secteur>` ; les anciennes parties se chargent avec les vingt échos à découvrir.

## Caméra et combat

La caméra montre la carte entière à l'arrivée puis cadre à 1,5×. En portrait, elle reste à 1×. En combat, l'élan, l'arrêt sur impact et les dégâts affichés suivent la résolution : ils ne modifient ni les règles ni les tirages aléatoires.

## Vérifier

`tests/level-design.test.mjs` contrôle que tout est accessible, que les rondes ne traversent aucun mur et que chaque écho est à l'écart de la route. `tests/terrain-runtime.test.mjs` couvre les quatre règles, les échos et leur sauvegarde.
