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

Tout tient dans une seule clé de sauvegarde, `companion`, à schéma fermé (`src/companion-life.js`). Les parties antérieures la reçoivent vide. La mise de la Faille est recalculée depuis le palier au chargement. `tests/companion.test.mjs` couvre règles, accès, sauvegarde, interruption et dessin des menus.
