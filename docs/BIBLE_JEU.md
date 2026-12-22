# ECHObound — La Cité des Échos · Bible du jeu

Version documentaire 1.0 · 13 décembre 2026.

> Cette bible consolide le concept et les règles décrits par les sources citées. Une fonction documentée n’est pas une nouvelle validation en jeu. Les pistes ajoutées pour la production sont signalées comme propositions ou critères.

## 1. Idée fondatrice

Le brief du 26 août 2026 s’inspire de **Digimon World sur PlayStation** : partir d’une ville vide, rencontrer et combattre des créatures, les recruter, puis les voir rejoindre la ville et la faire évoluer. ECHObound reprend ce principe dans un univers original de partenaires évolutifs et de cité interdimensionnelle. [S1–S2]

La promesse est double : tisser un lien avec un partenaire qui change selon les soins reçus, et reconstruire une communauté dont chaque nouvel habitant apporte un service concret. Le jeu est distinct d’ECHO RIFT et de son action musicale.

## 2. Piliers

- **La ville se peuple par l’aventure** : un recrutement produit une présence et une fonction.
- **Le partenaire vit avec le joueur** : soin, repos, discipline et lien orientent l’évolution.
- **L’expédition prépare le retour** : ressources, raccourcis et services rendent la prochaine sortie différente.
- **La carte se découvre** : le journal ne révèle que les territoires visités.
- **La progression reste reprenable** : combats, recrutements et dépenses persistent sans duplication. [S1–S3]

## 3. Boucle principale

À **Nox Arca**, choisir un objectif, consulter les habitants et préparer le partenaire ; acheter les provisions utiles ; partir dans une région ; traverser ses secteurs et rencontrer les créatures ; combattre, aider ou satisfaire une condition de recrutement ; ramener un résident ; utiliser son nouveau service ; évoluer puis préparer une nouvelle expédition.

Le joueur occupe la place de **Gardien du Lien** dans le concept historique. La cité est un centre vivant, pas un menu interchangeable avec n’importe quel RPG. Chaque retour doit permettre de constater ce que le recrutement précédent a changé.

## 4. Partenaires et évolution

Le contenu documenté comprend **trois partenaires de départ et onze formes**, structurées en voies d’évolution. Les règles exposent quatre orientations : **Faille**, **Rempart**, **Voile** et **Nexus**. Puissance et vitesse, garde et discipline, esprit et soin, ou lien élevé et équilibre orientent différemment la progression. [S3]

Les formes des étapes suivantes portent des identifiants propres dans les données, dont Riftclaw, Ironhide, Veilwing, Nexusfox, Dreadmaw, Cathedral, Seraph et Sovereign. Les seuils et conditions doivent provenir du module de progression ; cette bible ne crée pas de statistiques concurrentes.

La faim, la fatigue, le soin et les erreurs influencent l’évolution sans provoquer de verrouillage définitif. **Critère essentiel** : expliquer pourquoi une évolution est disponible et comment corriger une orientation insatisfaisante. L’attachement au partenaire doit rester compatible avec l’apprentissage du joueur.

## 5. Exploration, recrutement et missions

Les **quatre régions** possèdent chacune **cinq secteurs**, soit **vingt cartes** autour de la cité. Détours narratifs, patrouilles, sanctuaires, gardiens et raccourcis persistants composent leurs parcours. [S1]

Le carnet de route révèle les secteurs visités, les patrouilles neutralisées et les passages connus. Les objectifs prennent en compte des sceaux fondés sur **deux puis cinq victoires distinctes**. Répéter une même victoire ne doit pas être confondu avec la découverte d’un nouvel objectif.

Les **douze habitants et services** constituent le socle de reconstruction. Un recrutement doit préciser sa condition, sa scène de conclusion, son emplacement en ville et son service. Le Cœur permet de compléter les réserves avec rations, gels de soin et condensats d’éther contre des crédits ; il ne remplace pas les services spécialisés des habitants.

## 6. Combat, fin de campagne et rejouabilité

Le moteur documente les techniques propres aux formes, la garde, l’**Unisson** et un **boss final en deux phases**. L’efficacité doit venir de la composition, des ressources et de la connaissance des techniques autant que de la progression chiffrée. [S1]

Plusieurs conclusions et le **Nouveau Cycle+** prolongent la campagne. Les lois du Nouveau Cycle+ doivent être affichées avant engagement ; conserver ou réinitialiser un élément de progression est une règle de produit, pas une conséquence implicite d’un changement de sauvegarde.

La présence d’une arène et de coupes a été évoquée dans une PR historique. Son état sur la branche publiée doit être vérifié avant de l’ajouter au périmètre courant ; une conversation annonçant un test réussi ne prouve pas sa fusion.

## 7. Univers et présentation

Le monde est original et interdimensionnel. La cité raconte le passage de l’isolement à la communauté. **Proposition éditoriale** : utiliser les dialogues d’arrivée, les changements de service et les réactions entre habitants pour rendre cette transformation tangible.

Les personnages et leurs évolutions doivent conserver une identité reconnaissable ; une évolution peut changer la fonction sans effacer le lien visuel. La cité et les quatre régions doivent se distinguer par silhouette, palette, composition et ambiance.

L’audio procédural original accompagne exploration, combat et retour. **Critère** : ne pas masquer les informations de combat par la musique ; préserver les réglages de volume et une lecture sans son.

## 8. Interface, accessibilité et persistance

Clavier, manette et tactile sont documentés, ainsi que mouvement réduit, contraste renforcé, texte agrandi et réglages audio. Le journal doit servir la préparation du trajet et éviter de révéler les lieux inconnus. [S1]

Le jeu conserve des sauvegardes locales avec migrations historiques et **trois copies de secours rotatives**. Le point de reprise d’un combat est pris à son entrée, avec PV, PE et objets. Recrutements, coûts et résultats sont enregistrés **avant** les dialogues de victoire.

L’import JSON ou Base64 est validé avant remplacement. Si le stockage échoue, le mode mémoire et l’export restent accessibles avec avertissement. **Critère** : aucune dépense doublée, aucune recrue perdue et aucune récompense répétée après fermeture.

## 9. Priorités de production et validation

1. Établir la fiche des douze recrues : condition, service, changement visible et sauvegarde.
2. Vérifier les vingt secteurs, leurs objectifs et leurs retours vers Nox Arca.
3. Jouer les quatre voies d’évolution et vérifier leur explication.
4. Terminer le combat final, chaque conclusion et une entrée en Nouveau Cycle+.
5. Interrompre un recrutement et un combat pour vérifier les transactions.
6. Examiner au tactile la lisibilité des besoins, techniques et objectifs.

### État au 22 décembre 2026

| Priorité | État | Preuve |
| --- | --- | --- |
| 1. Douze recrues | Fait | `src/city-life.js`, bestiaire et menus testés |
| 2. Vingt secteurs et retours | Fait | `tests/level-design.test.mjs`, `tests/world-layouts.test.mjs` |
| 3. Quatre voies d'évolution | Règles et explications testées ; pas encore jouées à la main | `tests/progression-rules.test.mjs` |
| 4. Combat final, conclusions, Nouveau Cycle+ | Parcours automatisé boss → fin → cycle ; variantes de conclusion à relire en jeu | `tests/campaign-flow.test.mjs` |
| 5. Interruption d'un recrutement et d'un combat | Fait | `tests/companion.test.mjs` |
| 6. Lisibilité tactile | Vérifiée en émulation portrait et paysage ; appareil réel à faire | — |

La vie quotidienne, le combat autonome et les défis facultatifs sont décrits dans [Vivre avec son partenaire](VIE_DU_PARTENAIRE.md).

Les contrôles logiques annoncés dans le dépôt ne remplacent pas le parcours humain complet. Cette bible préserve la campagne et ne modifie pas le standalone canonique.

## Sources

- [S1 — État documentaire du jeu](https://github.com/darknigthmare/echobound/blob/main/README.md).
- [S2 — Provenance](https://github.com/darknigthmare/echobound/blob/main/SOURCE_PROVENANCE.md).
- [S3 — Règles d’évolution et Nouveau Cycle+](https://github.com/darknigthmare/echobound/blob/main/src/progression-rules.js).
- Brief de ville à reconstruire et de créatures recrutées retrouvé dans les échanges du 26 août 2026.

