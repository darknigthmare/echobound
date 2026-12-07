# ECHObound — soins, voies d’évolution et coupes

Date : 7 décembre 2026. Base : `5e0c2d7353749dbeb11dd28b92cc4418064ab801`.

## Demande et choix

La référence fournie est [Digimon World Online — Cuemanga](https://cuemanga.com/digimon/). Sa page publique annonce une relation entre élevage et évolution, une cité alimentée par les recrutements, de l’exploration et des coupes. Son jeu demande un compte ; aucune partie authentifiée n’a été effectuée. L’[audit](CUEMANGA_REFERENCE_AUDIT.md) conserve les observations et les suites possibles.

ECHObound dispose déjà des régions, du recrutement, des services, de l’évolution et du Nouveau Cycle+. Ce lot complète les demandes du partenaire, rend les quatre voies compréhensibles et donne une progression aux compétitions de Skarn. Il conserve les trois partenaires, les douze habitants, les onze formes, la campagne, les chroniques et les contenus originaux. Le combat reste celui du projet, fondé sur les ordres ; les records des coupes mesurent donc les tours.

## Soins

| Besoin | Demande urgente | Grâce | Demande entièrement apaisée |
|---|---:|---:|---:|
| Faim | ≥ 80 | 90 minutes de jeu réellement au seuil | < 55 |
| Fatigue | ≥ 82 | 90 minutes de jeu réellement au seuil | < 58 |

Une demande n’incrémente les erreurs de soins qu’une fois jusqu’à son apaisement. Un soulagement partiel en dessous du seuil urgent suspend la grâce sans effacer le temps déjà écoulé ; revenir sous le seuil bas ouvre un nouvel épisode. Les deux besoins peuvent coexister, sans qu’un message de faim masque l’épuisement.

Les anciennes sauvegardes reçoivent une grâce entière et aucune erreur rétroactive. Le module utilise seulement les minutes que le jeu lui transmet : aucun calcul à partir de la date de fermeture, de la date de sauvegarde ou de l’horloge de l’appareil.

Les taux historiques de faim/fatigue restent employés. Les baisses de moral et de discipline sont intégrées sur le temps effectivement passé au-dessus de leurs seuils, pour obtenir le même résultat après un grand pas de temps ou de nombreux petits.

Le sommeil du Cœur, les sanctuaires, le rituel de confiance et le rappel médical suspendent les délais des demandes. La faim peut encore croître pendant le repos et peser sur le moral ; la récupération ne crée pas une faute. La défaite conserve sa sanction historique unique et ne facture plus un second trajet de 18 minutes après les 240 minutes de rappel.

La fiche du partenaire offre deux jauges, les délais, les stocks et les actions immédiates ration/stimulant. Le repos du Cœur est accessible depuis cette fiche en cité ; les sanctuaires conservent leur interaction et leur verrou par visite. Les erreurs déjà acquises influencent toujours les règles d’évolution et ne sont pas effacées par un repas.

Après un soin, le focus revient à l’action correspondante si elle reste disponible, puis au prochain soin ou contrôle actif. Le raccourci vers le Cœur transfère aussi le focus au service ouvert, pour conserver la navigation au clavier et à la manette.

## Guide d’évolution

`getEvolutionGuide` réemploie le résultat exact de `evaluateEvolution`, son ordre de départage et ses composantes. Il ne modifie ni la sélection ni la progression.

- Les quatre indices et leurs principaux facteurs sont visibles.
- La forme dominante est révélée comme dans la prévision précédente.
- Les noms des autres formes non découvertes restent cachés.
- Les repères du Nexus sont décrits comme des seuils de pénalité souple, pas comme des conditions éliminatoires.
- Le stade final conserve la renaissance volontaire ; aucune cinquième voie n’est inventée.

## Coupes

| Coupe | Accès | Adversaires de base | Première dotation finale | Dotation de revanche |
|---|---|---|---|---|
| Échos | Skarn + niveau 4 | Niveaux 4, 5, 6 | 140 crédits + 2 gels | 65 crédits |
| Carapaces | Échos remportée + niveau 7 | Niveaux 7, 8, 9 | 230 crédits + 2 éthers + 1 alliage | 100 crédits |
| Unisson | Carapaces remportée + niveau 10 | Niveaux 10, 11, 12 | 360 crédits + 1 Graine de Cœur | 150 crédits |

Chaque coupe comporte trois adversaires originaux utilisant les formes visuelles existantes. Seul le dernier est un boss. Les rôles, statistiques, conseils et profils de récompense varient ; difficulté et loi de cycle continuent de s’appliquer.

Les manches accordent de l’expérience et des crédits réduits. La dotation du tableau arrive seulement à la finale. Le moteur valide l’identité de l’adversaire et de la manche avant les gains, puis enregistre ensemble progression, record et dotation, avant les dialogues interruptibles.

Une série active désigne toujours la prochaine manche. Le checkpoint précédant le combat contient donc les ressources de départ et ce même adversaire ; recharger ne conserve pas les dépenses partielles et n’accorde aucune victoire. Entre les manches, les soins et voyages sont autorisés. La reprise se fait auprès de Skarn dans la cité.

La première dotation et les records restent acquis pendant toute la sauvegarde, y compris après un Nouveau Cycle+. Une défaite, un abandon ou une renaissance annule la série active. Les défis isolés de l’arène restent disponibles en dehors d’une série.

## Sauvegarde et PWA

- Deux champs fermés sont ajoutés : `partnerCare` et `arenaCups`.
- Les schémas reconstruisent uniquement identifiants, compteurs et booléens attendus ; les statistiques et dotations d’adversaires sont toujours lues dans les règles.
- Une série importée sans Skarn recruté est annulée, sans générer de récompense.
- Les migrations des sauvegardes historiques restent actives.
- Les protections du système de sauvegarde n’ont pas été assouplies. Le harnais Node transporte les nouveaux résultats purs dans le contexte JavaScript du moteur, comme le font les imports du navigateur.
- Les deux nouveaux modules sont précachés. La plateforme et le service worker passent à `2.0.0-pwa.6`.
- Le standalone canonique est inchangé ; le build contient 18 fichiers de runtime.

## Vérifications

`npm run check` réussit : **210 tests**, validation PWA et build. La base possédait 157 tests ; 53 scénarios de soins, coupes et intégration sont ajoutés. `git diff --check` réussit.

Les tests existants continuent de traverser les quatre régions avec les trois partenaires et les douze recrutements ; le scénario Égide atteint les deux phases du boss final et le Nouveau Cycle+. Ils exécutent les méthodes réelles du jeu avec dessin, son et boucle navigateur remplacés.

Les nouveaux scénarios vérifient notamment :

- grâce 89/90 minutes, franchissement des seuils, subdivision du temps, hystérésis, absence de mutation ;
- deux besoins simultanés, vieux fichiers, imports inattendus, repas partiels, repos de 23 heures, sanctuaire et défaite ;
- sauvegarde avant une manche, rechargement, finale persistée avant le dialogue, ancien reçu refusé ;
- unique Graine de première victoire, revanches, records, sorties, défaite, abandon et Nouveau Cycle+ ;
- victoire des trois manches de la coupe des Échos avec les commandes réelles de combat, sur une préparation de test explicitement fournie.

### Contrôle visuel

Le navigateur distant a refusé la connexion au serveur local `127.0.0.1:4173` (`ERR_CONNECTION_REFUSED`). La PR [nº 6](https://github.com/darknigthmare/echobound/pull/6) est publiée en brouillon. Vercel a créé automatiquement un aperçu de branche, observé en attente (`QUEUED`) sans journal de build ; son ouverture avec le lien temporaire fourni par le connecteur a redirigé vers la connexion Vercel.

Aucun parcours interactif ordinateur ou tactile n’est donc déclaré validé. La revue statique des nouveaux panneaux ne relève pas de débordement structurel évident ; elle a permis de corriger les deux transferts de focus après un soin et vers le Cœur. Le contrôle visuel de l’aperçu reste à effectuer. La production n’est pas promue par ce lot.

## Suites identifiées

Les expéditions facultatives à défis, des événements plus riches selon l’heure et une architecture réseau pour coopération, échanges, guildes ou PvP restent des chantiers distincts dans l’audit. Aucune de ces fonctions n’est présentée comme déjà opérationnelle.
