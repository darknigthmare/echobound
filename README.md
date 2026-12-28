# ECHObound — La Cité des Échos

Édition Codex Professionnelle 2.0.0. ECHObound est un RPG original de recrutement, d’évolution et de reconstruction d’une cité interdimensionnelle. La campagne conserve son identité complète : trois partenaires de départ, douze habitants et services, onze formes, Unisson, boss final en deux phases, conclusions multiples et Nouveau Cycle+.

Production : [echobound.vercel.app](https://echobound.vercel.app)

## Partenaire et coupes de la cité

Le complément inspiré de la comparaison avec [Digimon World Online — Cuemanga](https://cuemanga.com/digimon/) renforce les soins et l’arène dans l’univers original d’ECHObound. L’[audit de référence](docs/CUEMANGA_REFERENCE_AUDIT.md) distingue les annonces de ce projet, l’existant et les suites possibles ; les [règles et vérifications du lot](docs/WORLDLIKE_COMPLETION.md) détaillent le comportement livré.

- **Demandes de soins** : la faim et la fatigue apparaissent ensemble dans le HUD. Leur bouton ouvre la fiche du partenaire, avec jauges, délais, rations, stimulants et accès au repos du Cœur depuis la cité. À 80 de faim ou 82 de fatigue, 90 minutes de jeu permettent de réagir avant une erreur. Chaque besoin ne compte qu’une erreur par épisode ; un repas ou un repos suffisant réarme sa demande.
- **Repos respecté** : dormir, récupérer dans un sanctuaire et recevoir le rappel médical ne produisent pas de négligence. Les menus sans activité, les pauses et la fermeture du jeu ne font pas avancer les besoins.
- **Quatre voies lisibles** : la fiche présente les indices réels d’évolution, les facteurs qui les composent et des conseils. La tendance courante est révélée ; les autres formes restent à découvrir. Un indice est une affinité de sélection, pas un pourcentage de chance.
- **Trois coupes de Skarn** : après son recrutement, l’Arène propose les coupes des Échos, des Carapaces et de l’Unisson, chacune avec trois adversaires et une finale. Les coupes s’ouvrent aux niveaux 4, 7 et 10, après la précédente. Soins et sorties sont possibles entre les manches ; le prochain adversaire est conservé après rechargement.
- **Records et dotations** : meilleure performance personnelle en tours, dotation de première victoire unique et récompense de revanche distincte. Défaite, abandon, renaissance et Nouveau Cycle+ annulent seulement la série active. Les coupes remportées et leurs records restent acquis.

Ces ajouts sont jouables localement contre l’IA. Les services réseau, échanges entre joueurs et donjons coopératifs ne sont pas inclus dans ce lot.

## Vivre et combattre avec son partenaire

- **Autonomie** : mode INSTINCT avec trois consignes, soutien au moment de l'impact, quinze techniques apprises en observant les Échos.
- **Première heure** : dix conseils affichés un par un, validés par les gestes du joueur.
- **Promesses** : une demande par habitant, une lanterne allumée en ville pour chaque promesse tenue.
- **Quartiers** : douze secondes demandes, chacune conclue par un choix visible en ville.
- **Formes secrètes** : quatre évolutions liées à la vie menée, en plus des onze formes.
- **Gestes et musique** : le partenaire mange, dort, boude et joue ; une partition originale suit le lieu, la nuit et les combats.
- **Cité vivante** : les habitants travaillent, se rencontrent, veillent et dorment ; fête, marché ou alerte tous les trois jours.
- **Évolution mise en scène** : cocon, révélation et décor propre à chaque forme secrète.
- **Amitiés et alliés** : quatorze histoires entre habitants ; un volontaire combat à tes côtés pendant les alertes.
- **Garde-robe** : seize robes et huit tenues, ouvertes par les succès.
- **Intérieurs et fête** : treize pièces dessinées et douze habits pour la Fête des Lanternes.
- **Lumière physique** : ombres en shadow map, ciel Rayleigh et Mie, rayons masqués par l'horizon, particules instanciées et embruns.
- **Épilogues** : la fin suit la ville que tu as choisie.
- **Corps et voix** : poids, âges de la vie, et une voix synthétisée propre à chaque espèce.
- **Quotidien** : bulles d'humeur, plats préférés, féliciter ou recadrer, trop-plein, dissonance, bivouac.
- **Monde** : cueillette du jour, pêche, huit Errants liés aux heures, Faille profonde facultative, Codex illustré avec complétion.

Règles et commandes : [Vivre avec son partenaire](docs/VIE_DU_PARTENAIRE.md).

## Ciel, eau et ville vivante

- **Rendu WebGL2** : relief éclairé, ombres du soleil et des nuages, eau avec réfraction, caustiques, écume, ondes et reflets des créatures ; ciel volumétrique en combat et à l’écran titre. Sans WebGL2, après une perte de contexte ou avec l’option « Classique 2D », le jeu revient au rendu d’origine.
- **Douze temps, six territoires** : pluie, orage, brume, neige de cendre, poussière, spores, braises, aurores… Le ciel découle de l’horloge de partie, sans donnée de sauvegarde. Un temps favorable ajoute 6 % aux techniques du partenaire si elles appartiennent à la famille indiquée. Le Journal affiche les prévisions ; le Cœur permet de veiller trois heures.
- **Habitants** : fiche de condition, service et changement visible ; accueil à chaque arrivée ; réunion sur la place entre 18 h et 23 h et conversations selon l’heure, les présents et le temps.
- **Terrain vivant** : vingt secteurs recomposés, une règle de terrain par région (rafales et abris, corolles de saut, veilleuses, purges de vapeur) et un écho enfoui par secteur. Voir [le guide du terrain et de la mise en scène](docs/TERRAIN_MISE_EN_SCENE.md).
- **Mise en scène** : caméra rapprochée, plan d’arrivée, mini-carte, créatures dessinées par anatomie et combats avec élan, impact et dégâts affichés.
- **Réglages** : qualité d’image et volumes séparés pour la musique, les effets et la météo, propres à l’appareil.

La [note de livraison](docs/CIEL_EAU_CITE.md) précise les règles et les vérifications.

## Exploration longue

Les quatre régions forment désormais de véritables expéditions de cinq secteurs chacune, soit vingt cartes distinctes autour de Nox Arca. Les passages entre secteurs, détours narratifs, patrouilles, sanctuaires, gardiens et raccourcis persistants donnent à chaque territoire une progression propre. La cité reste le centre vivant de la campagne et s’enrichit grâce aux recrues ramenées des régions.

Le Journal contient un carnet de route progressif : il révèle uniquement les secteurs visités, leurs patrouilles neutralisées et leurs passages. Son prochain objectif tient compte des sceaux de deux puis cinq victoires distinctes et indique les retours utiles. Avant de repartir, le Cœur propose des rations, gels de soin et condensats d’éther contre des crédits ; les habitants conservent leurs services spécialisés.

Le jeu se contrôle au clavier, à la manette ou avec les commandes tactiles. Les options intégrées couvrent notamment le mouvement réduit, le contraste renforcé, l’agrandissement du texte et les réglages audio.

## Architecture

La version web est une PWA statique, sans dépendance d’exécution ni service distant requis pour jouer :

- `src/game.js` orchestre la campagne, les écrans et la boucle de jeu ;
- `src/world-layouts.js` décrit les quatre expéditions et leurs vingt secteurs ;
- `src/expedition-atlas.js` calcule le carnet et le guidage sans modifier la sauvegarde ni révéler les lieux inconnus ;
- `src/combat-rules.js` porte les techniques propres aux formes, la garde, l’Unisson et la seconde phase du boss final ;
- `src/progression-rules.js` porte l’évolution liée aux soins et les lois du Nouveau Cycle+ ;
- `src/partner-care.js` suit les demandes, délais de grâce, réarmements et conseils de soins ;
- `src/arena-cups.js` définit les neuf adversaires des coupes, leurs accès, dotations et records ;
- `src/save-system.js` gère validation, migrations et sauvegardes de secours ;
- `src/audio-director.js` produit les ambiances procédurales originales ;
- `src/weather-system.js` calcule soleil, météo, prévisions et bonus depuis l’horloge de partie ;
- `src/terrain-field.js` convertit chaque carte en relief, eau et lave, sans toucher aux collisions ;
- `src/render-engine.js` et `src/render-shaders.js` forment le rendu WebGL2 ;
- `src/weather-audio.js` synthétise pluie, vent, eau et tonnerre ;
- `src/creature-art.js` dessine les treize familles de créatures et le gardien ;
- `src/region-mechanics.js` décrit les règles de terrain et les vingt échos enfouis ;
- `src/scenery.js` place le décor de chaque carte et trace les sentiers ;
- `src/city-life.js` contient les fiches, accueils et conversations des habitants ;
- `src/presentation-settings.js` conserve les réglages d’image et de volume de l’appareil ;
- `src/platform.js`, `manifest.webmanifest` et `sw.js` assurent installation, mise à jour et fonctionnement hors ligne.

`ECHObound_standalone.html` reste le standalone professionnel canonique vérifié dans le dépôt. La modularisation PWA est une couche distincte : sa validation refuse toute altération du fichier canonique, tandis que le build public l’exclut de `dist/` et du cache hors ligne.

## Lancer localement

Le jeu doit être servi en HTTP pour activer correctement les modules ES et le service worker. Depuis la racine du dépôt, utilisez le serveur statique de votre choix, puis ouvrez `index.html`. La production Vercel sert directement le contenu généré dans `dist/`.

## Sauvegardes

La campagne est enregistrée localement et accepte les sauvegardes historiques 1.0 et 2.0 grâce aux migrations intégrées. Trois copies de secours rotatives protègent les états précédents.

Les combats ont un point de reprise enregistré à l’entrée : quitter pendant l’affrontement revient à cet état, avec ses PV, PE et objets. Recrutements, coûts et résultats sont enregistrés avant les dialogues de victoire, pour ne pas dépendre de leur lecture complète.

Si le navigateur refuse le stockage, un avertissement signale le fonctionnement en mémoire seulement. Le jeu et l’export restent accessibles, mais il faut télécharger le JSON avant de fermer ou recharger l’onglet. Une panne d’écriture laisse d’abord le gestionnaire restaurer les sauvegardes précédentes avant de basculer en mémoire.

Le menu permet :

- de copier un code Base64 ;
- de télécharger une sauvegarde JSON ;
- d’importer un fichier JSON ;
- de coller un JSON ou un code Base64.

Chaque import est décodé et validé avant de remplacer la partie active. Le schéma est fermé : compteurs et statistiques sont bornés, les identifiants sont comparés aux contenus connus et les récompenses de contrat sont reconstruites depuis les règles du jeu. L’état précédent reste disponible dans l’historique de secours.

## Vérifier et construire

```bash
npm test
npm run test:pwa
npm run build
```

La commande complète est :

```bash
npm run check
```

Les tests couvrent le combat, la progression, l’audio, les sauvegardes, la sécurité des imports et les vingt secteurs. La validation PWA découvre dynamiquement tous les fichiers dans `src/` et `assets/`, contrôle le graphe des imports, impose leur précache, vérifie la cohérence des versions plateforme/cache et confirme l’empreinte du standalone canonique à la source. Le build recopie uniquement la surface d’exécution modulaire dans `dist/`, puis la valide à nouveau octet par octet.

Le harnais de `tests/helpers/game-harness.mjs` exécute les vraies méthodes du moteur avec une source aléatoire reproductible et un stockage isolé. Le dessin, le son et la boucle du navigateur y sont remplacés : ces tests vérifient les transactions et la progression, mais ne remplacent pas les essais visuels, tactiles et clavier en navigateur.

## Provenance

Le détail vérifiable de la reprise figure dans `SOURCE_PROVENANCE.md`. Tous les visuels, sons procéduraux, noms et contenus ajoutés au projet sont originaux.
