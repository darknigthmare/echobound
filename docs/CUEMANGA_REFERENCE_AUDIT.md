# Référence Cuemanga et compléments pour ECHObound

**Date de l’audit : 7 décembre 2026.**  
**Projet étudié :** [Digimon World Online — Cuemanga](https://cuemanga.com/digimon/).  
**Jeu cible :** [ECHObound — La Cité des Échos](https://github.com/darknigthmare/echobound).  
**État initial du code comparé :** `5e0c2d7353749dbeb11dd28b92cc4418064ab801`.

## But et limites de la comparaison

La demande consiste à utiliser le projet fourni comme référence pour enrichir le jeu inspiré de Digimon World. Le dépôt identifié est ECHObound : un univers original où un partenaire évolutif aide à repeupler Nox Arca. L’objectif est de renforcer ses boucles de soins, d’exploration, de recrutement et de progression en conservant sa campagne.

Les règles du dépôt imposent de préserver les douze habitants et leurs services, les quatre régions et leurs Éclats, les onze formes, l’Unisson, les trois difficultés, le boss final en deux phases, les fins, le Codex, les succès, les sauvegardes et le Nouveau Cycle+. Le jeu reste une PWA jouable hors ligne, avec des noms, des récits, des graphismes et des sons originaux. Son standalone canonique doit conserver son empreinte ; les évolutions concernent le runtime modulaire.

Ce document distingue trois niveaux de preuve :

- **Annonce observée** : contenu effectivement affiché par la page publique Cuemanga. Il décrit ce que le projet présente, sans prouver le fonctionnement de ses systèmes en partie.
- **Code constaté** : données et logique trouvées dans le dépôt ECHObound à la révision indiquée. Cela ne remplace pas un essai du parcours en navigateur.
- **Complément proposé** : travail à réaliser et critères de réception. Une ligne de ce tableau n’est pas une fonctionnalité livrée.

## Ce que montre réellement la référence

La page [cuemanga.com/digimon/](https://cuemanga.com/digimon/) a été consultée dans le navigateur interactif. Les tentatives précédentes via le moteur de recherche n’en avaient pas rendu le contenu ; cette limitation n’a pas été interprétée comme une absence du projet.

| Élément | Observation du 7 décembre 2026 | Niveau de preuve |
|---|---|---|
| Présentation | Le projet se nomme **Digimon World Online** et se présente comme une recréation de Digimon World PS1 en MMORPG dans le navigateur. | Annonce de la page publique. |
| Début de progression | File Island, un jeune Digimon et Jijimon servent de repères au départ de l’aventure. | Annonce de la page publique. |
| Élevage | Nourriture, entraînement, repos et soins sont présentés comme des facteurs d’évolution, avec de nombreux chemins annoncés, dont des formes associées à Horizon. | Annonce ; ni les seuils ni l’exhaustivité du catalogue n’ont été vérifiés. |
| Monde persistant | La page présente un cycle jour/nuit partagé. | Annonce ; synchronisation entre joueurs non testée. |
| Coopération | Rejoindre un combat proche et partager ses récompenses sont présentés comme des possibilités. | Annonce ; aucune session coopérative jouée. |
| Donjons | Groupes, salles successives, miniboss, boss de raid, coffre personnel, récompenses quotidiennes, difficulté supérieure et records de temps sont annoncés. | Annonce ; aucune instance terminée. |
| Compétition et échanges | Coupes, duels, marché, échanges, amis, groupes et guildes sont présentés. | Annonce ; transactions, classements et règles non testés. |
| Galerie | Des vues identifiées comme Gear Savanna, Ogre Fortress, Ice Sanctuary et File City figurent dans la présentation. | Images et intitulés observés ; ne prouvent pas la couverture complète de File Island. |
| Accès au jeu | Le bouton de jeu mène à [digimon.cuemanga.com](https://digimon.cuemanga.com/), avec identifiant, mot de passe, choix de salle 1/2 et langues ES/EN. | Écran d’accès observé ; aucune connexion, inscription ou partie réalisée. |

Aucun dépôt de code public ni licence de réutilisation n’a été identifié dans les pages examinées. La comparaison porte sur les idées de jeu et les parcours présentés. Aucun code, fichier de créature, décor, son, carte ou texte du projet tiers n’est importé.

## État réel d’ECHObound au début de ce travail

Les sources locales principales sont [`README.md`](../README.md), [`AGENTS.md`](../AGENTS.md), [`src/game.js`](../src/game.js), [`src/progression-rules.js`](../src/progression-rules.js), [`src/world-layouts.js`](../src/world-layouts.js), [`src/expedition-atlas.js`](../src/expedition-atlas.js) et [`src/regional-chronicles.js`](../src/regional-chronicles.js).

| Boucle | Code déjà présent | Écart concret par rapport à l’intention de jeu |
|---|---|---|
| Soins | Faim, fatigue, moral, discipline, lien, rations, consommables, clinique, foyer, sommeil, entraînement et renaissance volontaire. Les besoins évoluent avec le temps de partie et les activités. | Le compteur `careMistakes` augmente lors d’une défaite ; aucune durée de négligence de la faim ou de la fatigue ne produit encore une erreur de soin. |
| Lisibilité du partenaire | Jauges dans le menu Partenaire, besoin prioritaire dans le HUD et analyse aux Archives. | La priorité de la faim peut masquer une fatigue simultanée. Le menu présente surtout la trajectoire dominante, sans comparer les quatre voies. Les soins directs sont répartis entre inventaire et services. |
| Évolution | Onze formes originales, quatre voies, deux paliers d’évolution et calcul déterministe tenant compte des aptitudes, de leur équilibre et des soins. | Il faut mieux expliquer les effets des choix du joueur ; ajouter un catalogue tiers de plusieurs centaines de formes ne constitue pas un complément compatible avec les règles du dépôt. |
| Exploration | Quatre régions de cinq secteurs, vingt cartes, patrouilles, seuils de progression, sanctuaires, gardiens, Éclats et raccourcis persistants. Le carnet masque les lieux inconnus et calcule une prochaine étape accessible. | Les longues expéditions existent déjà. Leur développement doit enrichir ces parcours, sans annoncer leur création comme une nouveauté. |
| Récits et recrutement | Douze habitants débloquent des services ; quatre chroniques régionales prolongent des choix d’expédition par des retours et des conclusions persistantes. | Consolider le lien entre besoins du partenaire, préparation et voyages est plus immédiat qu’ajouter des panneaux de contenu sans interactions. |
| Reconstruction | Forge, Archives, transit, serre, clinique, arène, dojo, pistes, foyer, bazar, expéditions et bastion ; trois projets permanents renforcent crédits, besoins ou Unisson. | Ne pas assimiler le bazar local à un marché entre joueurs ni les expéditions d’un PNJ à une fonction coopérative. |
| Combat | Affrontements à tours, ordres, obéissance, techniques propres aux formes, encouragement, garde et Unisson. Le boss final possède deux phases. | Ce système n’est pas le combat multijoueur temps réel présenté par Cuemanga. Une conversion complète aurait un impact sur toute la campagne ; elle ne découle pas de la simple demande d’inspiration. |
| Arène | Défi répétable et adversaire élite, progression de difficulté et récompense élite persistée. | Pas de coupe à plusieurs manches, tableau de tournoi ou classement compétitif repéré dans le code examiné. |
| Temps et quotidien | Horloge locale, rendu jour/nuit, contrat du Cœur, soin clinique quotidien et expédition de six heures de jeu. | Le quotidien est calculé dans le temps de la sauvegarde, pas dans un calendrier serveur. Le jour/nuit n’est pas partagé avec d’autres joueurs. |
| Conservation | Sauvegarde locale, migrations, schéma fermé, trois secours rotatifs, import/export et point de reprise d’avant combat. | Une sauvegarde locale modifiable par son propriétaire ne peut pas faire autorité sur une économie ou des récompenses multijoueurs. |
| Réseau | Aucun service distant nécessaire au jeu ; la PWA et son cache visent le fonctionnement hors ligne. | Aucun backend de comptes, présence, groupes, échanges, guildes ou combats partagés identifié. |

Les vérifications reposent notamment sur les méthodes `advanceTime`, `renderDayNight`, `renderPartnerMenu`, `showEvolutionAnalysis`, `ensureDailyContract`, `resolveDefeat` et `renderService`, ainsi que sur les exports `evaluateCare`, `evaluateEvolution` et les données de régions. Les suites `progression-rules`, `world-layouts`, `expedition-atlas`, `chronicle-runtime`, `arena-cycle`, `state-runtime` et `campaign-flow` fournissent les points d’appui existants pour les régressions. La présence d’un test dans le dépôt ne constitue pas ici une attestation de son exécution.

## Priorités de complément

Les priorités ci-dessous sont des décisions d’adaptation pour ECHObound, pas des promesses de parité avec le MMORPG. **P0** protège la progression et les sauvegardes ; **P1** apporte une amélioration directement jouable ; **P2** est une extension après stabilisation ; **P3** implique une nouvelle architecture.

| Priorité | Complément | Comportement attendu | Critère de réception |
|---|---|---|---|
| P0 | Compatibilité des soins | Toute donnée nouvelle de besoin ou de demande reçoit une valeur sûre lors du chargement d’une ancienne partie. Une importation ne crée ni récompense ni erreur rétroactive injustifiée. | Charger les anciennes sauvegardes, importer des champs manquants ou invalides, exporter puis recharger ; conserver campagne, formes et infrastructures. |
| P1 | Demandes de soin | Afficher séparément faim et fatigue, rendre leur urgence compréhensible et, si une pénalité est ajoutée, prévoir un délai de grâce mesuré en temps de partie. | Une même période de besoin ne doit pas produire une pénalité par frame ; nourrir ou reposer doit clore l’épisode selon les règles affichées. Aucun vieillissement imposé pendant la fermeture du jeu. |
| P1 | Actions pratiques | Permettre d’atteindre les soins appropriés depuis la fiche du partenaire, avec stock, coût, effet et raison d’indisponibilité. | Action valide au clavier et au tactile ; dépense unique ; refus sans dépense si stock, lieu ou état ne permet pas l’action. Le repos en cité et les services recrutés gardent leur rôle. |
| P1 | Prévision des quatre voies | Expliquer les quatre orientations de progression à partir des mêmes règles pures que l’évolution réelle. Distinguer estimation actuelle et transformation déclenchée. | Les scores affichés suivent `evaluateEvolution` ; aucun calcul divergent dans l’interface ; noms ou silhouettes suivent la politique de découverte choisie. |
| P1 | Continuité de campagne | Raccorder les soins enrichis au temps des voyages, au sommeil, à l’entraînement, aux victoires et aux sauvegardes. | Parcours complet ordinateur/mobile, partenaires de départ et difficultés existantes ; absence de blocage économique ou d’accumulation injustifiée des erreurs. |
| P1 | Coupes locales de l’arène | Ajouter une succession explicite de manches avec règles de récupération et récompense finale. Ce sont des compétitions contre l’IA dans la sauvegarde locale. | Reprise après interruption, sortie volontaire et défaite définies ; pas de double récompense ; aucune confusion avec du PvP. |
| P2 | Expéditions à défi | Développer des parcours facultatifs originaux avec préparation, étapes, adversaire intermédiaire, boss et bilan. Exploiter les régions et services déjà présents. | Fonctionnement hors ligne ; récompenses idempotentes ; difficulté lisible ; les Éclats et la campagne restent accessibles sans terminer ces défis. |
| P1 | Records personnels | Conserver localement la meilleure performance d’un défi défini. Pour les coupes, compter les tours permet de respecter le combat actuel. | Mesure reproductible, pause et reprise explicitement traitées ; mention « personnel » ; aucun faux classement mondial. |
| P2 | Vie du monde | Enrichir les variations de l’horloge locale par rencontres ou dialogues cohérents, si cela améliore les voyages. | Le journal explique l’horaire utile et permet d’attendre sans rendre une recrue définitivement inaccessible. |
| P3 | Coopération et instances | Concevoir une vraie autorité serveur pour présence, groupes, combat partagé, contribution et récompenses. | Plusieurs clients indépendants observent le même état ; reconnexion, abandon et attribution des gains vérifiés ; la campagne hors ligne garde un chemin autonome. |
| P3 | Marché, échanges, guildes et PvP | Introduire comptes, transactions atomiques, règles d’inventaire et modération adaptées. | Double dépense impossible côté serveur, conflits traités, permissions et traces de transaction vérifiables ; les données locales ne sont pas acceptées comme preuve de richesse ou de victoire. |

### Portée du premier complément

Le meilleur point d’entrée est la relation avec le partenaire : le jeu calcule déjà les conséquences des soins, mais explique insuffisamment les besoins simultanés et les voies possibles. Améliorer ces interactions complète directement la boucle qui rapproche ECHObound d’un World-like, tout en réutilisant ses formes, sa cité et ses expéditions.

Les fonctions sociales de Cuemanga constituent une piste séparée. Les annoncer à partir d’un écran local, d’un PNJ compagnon ou d’une liste fictive ne satisferait pas leur contrat. Une simulation locale peut être une mécanique de jeu intéressante, mais doit être nommée comme telle.

### Travaux engagés pour ce lot — validation finale à consigner séparément

Le périmètre retenu après cet audit comprend les éléments ci-dessous. Ils décrivent les travaux en cours au moment de la rédaction ; leur présence dans cette section n’atteste pas leur validation ou leur publication.

- **Demandes de faim et de fatigue** : suivi persistant, délai de grâce prévu de 90 minutes de jeu, une erreur au plus par besoin et par épisode ; un seuil de retour à un état confortable distinct du seuil d’alerte évite les déclenchements répétés autour d’une même valeur.
- **Soins accessibles** : affichage de plusieurs besoins dans le HUD, actions rapides pour ration et stimulant, repos de terrain réservé aux lieux sûrs définis par le jeu, en cité ou près des sanctuaires. Chaque action doit respecter les stocks, les états, les lieux et le temps de partie.
- **Guide d’évolution** : quatre voies expliquées à partir des scores réels, avec effets des soins et conditions de progression, sans introduire un second calcul d’évolution dans l’interface.
- **Trois coupes originales** : trois manches par coupe, déblocages, état persistant, records personnels en nombre de tours, récompenses de première victoire distinctes des gains de revanche. Elles enrichissent l’arène contre l’IA, sans mode en ligne.
- **Intégration et réception** : migrations, raccordement au moteur et à l’interface, validation des règles, de la persistance, des récompenses et des parcours ordinateur/mobile.

## Réception et statut de ce document

Ce fichier est un **audit de référence et un état initial**, pas un compte rendu de publication. Les modifications réellement intégrées, les commandes exécutées, leurs résultats et les essais navigateur doivent être consignés dans la description de la livraison correspondante. Une proposition du tableau ne devient livrée qu’après présence du code, raccordement au jeu et validation appropriée.

Pour une évolution de l’élevage, les preuves utiles sont : tests des règles de délai et de clôture des besoins, tests de migration et de reprise, vérification des transactions, puis un parcours visuel et interactif ordinateur/mobile. Les commandes de référence du dépôt sont `npm test`, `npm run test:pwa` et `npm run build`, regroupées dans `npm run check`. Les tests du harnais simulent dessin, audio et boucle du navigateur ; ils ne suffisent donc pas à valider seuls les contrôles tactiles, les fenêtres et la lisibilité.

## Sources

- [Digimon World Online — page de présentation Cuemanga](https://cuemanga.com/digimon/), observée le 7 décembre 2026.
- [Digimon World Online — écran d’accès](https://digimon.cuemanga.com/), observé le 7 décembre 2026, sans session de jeu.
- [ECHObound — dépôt](https://github.com/darknigthmare/echobound), révision initiale `5e0c2d7353749dbeb11dd28b92cc4418064ab801` ; chemins de code et règles indiqués ci-dessus.
- [Digimon World: Next Order — présentation officielle Bandai Namco](https://en.bandainamcoent.eu/digimon/digimon-world-next-order), source indépendante consultée pour la boucle soins, lien, entraînement, recrutement et reconstruction. Elle ne sert pas à attribuer des fonctionnalités à Cuemanga.
