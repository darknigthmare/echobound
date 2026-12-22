# Vivre avec son partenaire

ECHObound reprend le rythme des jeux d'élevage et d'exploration de la fin des années 1990 : un compagnon qui mange, se fatigue, désobéit, apprend et combat de lui-même. L'univers, les créatures, les noms et les dessins restent entièrement originaux.

## Au quotidien

- **Bulles d'humeur** : faim, fatigue, dissonance, trop-plein, fierté, culpabilité, sommeil ou joie s'affichent au-dessus du partenaire.
- **Touche C**, bouton X de la manette ou bouton « soins » du HUD : ouvre les soins.
- **Plats préférés** : prédateurs → Poisson-verre ; carapaces → Racine-lueur ; ailés → Baie de Verdance ; mystiques → Morille pâle. Un plat aimé donne +8 moral et +2 lien. Sous 8 de faim, il refuse de manger.
- **Féliciter / Recadrer** : une parole juste après l'événement renforce lien ou discipline ; une parole déplacée trouble. Une heure de jeu sépare deux paroles sans motif.
- **Trop-plein d'écho** : monte avec le temps et les repas. Le vider en cité ou dans un secteur à sanctuaire donne +1 discipline ; ailleurs, −2. À 100, c'est l'accident (−5 moral).
- **Dissonance** : suit un besoin longtemps négligé et retire 8 % aux dégâts des attaques et techniques. Sommeil au Cœur, clinique ou gel la soignent.
- **Sommeil** : dormir au Cœur entre 22 h et 5 h donne +1 discipline. La Tente d'écho (Coiljack, 65 crédits) permet une nuit par jour hors de la cité.

- **Poids** : repas l'alourdissent (ration et racine 2, autres 1), combats (−0,5) et entraînement (−1,5) l'affinent. Repères : 16, 26 et 40 selon le stade. Svelte, il penche vers la Faille ou le Voile et a plus faim après un combat ; massif, vers le Rempart et se fatigue davantage. Aucun effet près du repère, aucune forme bloquée.
- **Âges** : jeunesse, vigueur (4 jours), maturité (10), crépuscule (20). La renaissance reste volontaire et transmet 28 % des aptitudes gagnées à 10 jours, jusqu'à 40 % à 22 jours. Au crépuscule, sa robe pâlit et chaque combat le fatigue un peu plus.

## Premiers pas

Dix conseils, un seul à la fois, sous l'objectif. Chacun se valide par le geste réel, dans n'importe quel ordre, et le dernier offre une Tente d'écho. Les consignes de combat n'apparaissent qu'après la première victoire. L'onglet Système permet de masquer ou de reprendre le guide. Une partie déjà commencée ne l'affiche pas.

## Promesses aux habitants

Chaque habitant recruté a une demande : « ! » au-dessus de son service pour l'écouter, coche verte pour la rendre. Le Journal en tient la liste. Une promesse tenue verse sa récompense une fois et allume une lanterne devant le service, y compris au Nouveau Cycle+.

## Voix

Quinze timbres, un par famille, déclinés par le nom de chaque espèce : appel, joie, douleur, tristesse et chute. Tout est synthétisé par `src/creature-voice.js`, sans fichier sonore, et suit le volume des effets. Le Codex permet de réécouter les espèces vaincues.

## Combat

- **Répertoire** : 15 techniques, une par famille d'Échos. Trois observations suffisent : une technique subie compte 1, une victoire 1, un grand adversaire 2. Deux techniques s'équipent en plus de celle de la forme (touches 7 et 8). La renaissance et le Nouveau Cycle+ les conservent.
- **Instinct** (R, ou B à la manette) : le partenaire choisit seul selon la consigne Équilibre, Assaut ou Prudence (T, ou Y). Il n'hésite jamais mais frappe 8 % moins fort. Un ordre reste possible à tout moment.
- **Soutien à l'impact** (Espace, A, ou toucher l'arène) : un essai par coup. Sur une frappe alliée, +6 synchronisation ; sur un coup reçu, 15 % des dégâts rendus.
- **Intention adverse** : « SE CONCENTRE » annonce la technique du tour en cours.

## Monde

- **Cueillette** : deux pousses par carte et par jour, parfois un matériau. Recharger ne les fait pas repousser.
- **Pêche** : cinq berges, dix espèces, trois réservées à la nuit. L'épreuve de rythme peut toujours être passée ; elle donne alors le résultat de base.
- **Errants** : huit présences rares liées à une plage horaire. Le Codex indique où et quand les chercher.
- **Entraînement** : trois frappes justes donnent +3 au lieu de +2.
- **Faille profonde** (Rook-Ø) : paliers sans fin, une règle par palier, mise perdue en cas de chute. Un trophée tous les cinq paliers reste acquis.
- **Codex** : cartes illustrées de 43 espèces, rangs bronze, argent et or, carnet de pêche et pourcentage de complétion.

## Données

Tout tient dans une seule clé de sauvegarde, `companion`, à schéma fermé (`src/companion-life.js`). Les parties antérieures la reçoivent vide. La mise de la Faille est recalculée depuis le palier au chargement. `tests/companion.test.mjs` et `tests/partner-growth.test.mjs` couvrent règles, accès, sauvegarde, interruption et dessin des menus.
