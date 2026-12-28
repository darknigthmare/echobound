# Ciel, eau et ville vivante

Ce lot répond aux priorités de la [bible du jeu](BIBLE_JEU.md) et refond le rendu. La campagne 2.0.0, le format de sauvegarde et le standalone canonique sont inchangés.

## Priorités de la bible

| Priorité | État |
| --- | --- |
| 1. Fiches des douze recrues | Condition, service et changement visible dans l’onglet Cité ; accueil par un habitant déjà présent. |
| 2. Vingt secteurs et retours | Contrôlés par les tests ; relief et eau propres à chaque secteur. |
| 3. Quatre voies d’évolution | Explication existante conservée, couverte par les tests. |
| 4. Combat final, conclusions, Nouveau Cycle+ | Boss vaincu et choix de la loi ouvert en navigateur, avec un partenaire renforcé pour l’essai ; conclusions couvertes par les tests. |
| 5. Interruptions | Transactions existantes conservées, couvertes par les tests. |
| 6. Lisibilité tactile | Image cadrée sur le joueur en portrait, combats dégagés, notifications qui ne bloquent plus les commandes. |

## Règles

- La météo change par tranches de 180 minutes de jeu, avec un fondu de 40 minutes. Elle dépend du territoire et de l’horloge, jamais de l’appareil. Les aurores sont nocturnes, sauf dans le Néant.
- Le bonus de 6 % s’applique aux seules techniques du partenaire, si sa famille correspond au temps. L’adversaire n’en profite pas.
- L’eau et le relief sont visuels : aucune collision n’a changé.
- « Veiller trois heures » fait progresser normalement la faim et la fatigue.
- Le mouvement réduit supprime les éclairs et le défilement du vent. Le contraste renforcé réduit la brume.
- En qualité automatique, la définition baisse si la cadence chute.

## Vérifications

`npm run check` ; parcours Chromium au clavier et au tactile : nouvelle partie, marche, combat, recrutement de Brakk-9, retour, menus, rechargement. Le partenaire a été renforcé et le joueur placé près de Brakk-9 pour l’essai. Contrôle visuel des météos, des portraits et paysages mobiles, du rendu classique, du mouvement réduit et du contraste renforcé.

Le test d’équilibrage de NOCTE utilise des graines fixes. Le bonus météo décale les tirages : la graine 4 échoue désormais et la graine 5 la remplace. Sur 60 graines, les campagnes interrompues passent de 14 à 12.

## Reste à vérifier

- Cadence sur de vraies cartes graphiques et de vrais téléphones : l’environnement d’essai n’a qu’un rendu logiciel.
- Mélange sonore à l’oreille.
- Campagne humaine complète, du début au Nouveau Cycle+.
- Safari et Firefox.

Hors du lot : réseau, coopération, échanges entre joueurs, et expéditions à défi proposées par l’audit de référence.

## Matières, lumière et air (pwa.14)

- **Relief** : normales à deux échelles, tirées des hauteurs et d'un bruit procédural ; occlusion ambiante et cavités gravées à l'arrivée dans un lieu.
- **Ombres** : directionnelles, avec une pénombre qui s'élargit avec la distance. Les silhouettes projettent la leur.
- **Créatures** : volume lu dans la peinture, diffusion sous la surface, parties fines translucides, liseré de Fresnel, dessous assombri.
- **Eau et sols lisses** : réflexion plane des silhouettes, Fresnel, absorption, caustiques cellulaires.
- **Air** : trois tranches de brume en volume, ombrées par le relief, traversées de rayons et éclairées par les lampes (Haute et Ultra seulement).
- **Image** : courbe ACES complète (matrices RRT/ODT), halo des surfaces émissives, netteté locale.

Coût mesuré en rendu logiciel : environ 30 % de plus par image en Haute. Le régulateur existant baisse la résolution si l'appareil peine.

## Créatures, bâtiments et Néant (pwa.15)

- **Créatures** (`src/creature-art.js`) : un grain par matière (fourrure, plumes, écailles, pierre, chitine, étoffe, métal, marbre), des mèches et des griffes, un regard avec iris, pupille et paupière.
- **Bâtiments** (`src/building-art.js`) : une entrée, une enseigne et une lanterne par service ; fumée à la Forge, au Foyer et au Bazar. Ouvrir un service montre sa pièce, avec son habitant, le Gardien et le partenaire. La fenêtre suit l'heure. Ces pièces se regardent, elles ne se parcourent pas.
- **Néant** : dalles de marbre à filets d'or sur un verre noir, abîme étoilé à trois profondeurs, vestiges de Nox Arca. Toute la surface reste praticable.

Avec douze habitants costumés, le dessin des silhouettes prend environ 14 ms par image en rendu logiciel, contre 5 avant. Sans fête : environ 7,5. Les façades détaillées demandent le rendu avancé ; l'image classique garde les anciennes. Test : `tests/building-art.test.mjs`.

## Techniques de rendu (pwa.16)

| Technique | Où | État |
|---|---|---|
| Albédo | `BAKE`, première texture gravée par carte | déjà présent |
| Diffusion sous la surface | `skin()` : créatures et décors ; crêtes des vagues au combat | déjà présent, étendu aux vagues |
| Tone mapping filmique | `POST`, courbe ACES | déjà présent |
| Shadow mapping | `SHADOWS` : hauteur d'ombre et distance de l'obstacle, recalculées quand le soleil bouge ; quatre lectures adoucies dans `SCENE` | nouveau |
| Diffusion atmosphérique | `scatter()` dans `VISTA` : Rayleigh, Mie, horizon lointain fondu dans l'air | nouveau |
| God rays | `GODRAYS` : trajet vers le soleil dans le masque du ciel (nuages, horizon, îlot, créatures) | remplace un bruit |
| GPU instancing | `PARTICLES_VERTEX` : un appel de dessin par famille (pluie, neige, poussière, spores, braises, embruns, éclats) | nouveau |
| Embruns | `findSprays` (`src/terrain-field.js`) : eau contre la pierre ou la rive, lave, coulées du Néant ; mer au pied de l'îlot de combat | nouveau |

Limites : le monde vu de dessus n'a pas de ciel, donc ni diffusion atmosphérique ni god rays d'écran ; ses rayons passent par la brume en volume, qui lit la carte d'ombres (Haute et Ultra). Les créatures projettent toujours leur ombre par leur silhouette, hors de la carte d'ombres. Décors et créatures restent peints en 2D et ne sont pas instanciés. « Mouvements réduits » coupe les embruns. L'image classique n'a aucune de ces passes. Test : `tests/render-passes.test.mjs`.
