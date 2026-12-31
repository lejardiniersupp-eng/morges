# Morges · Les rues du Léman — 0.6

## Modifier le jeu sur ce PC

Ouvre le dossier `studio` dans ton éditeur. La page `../Morges.html` est régénérée à chaque compilation de production. Mets tes modifications dans `src/` pour les conserver. Le fichier `build.mjs` définit l’ordre de chargement des modules.

Pour comparer les traversées, ouvre [l’atelier hors ligne](../checks/Passages.html#212). Recherche une rue ou un numéro du [tableau de suivi](../Passages.csv). Les flèches du clavier changent de fiche. Bascule entre les années, puis masque les contours pour examiner la peinture au sol. Le bleu indique les bandes du profil, l’orange les trottoirs dessinés à la main. Une fiche portant un cercle blanc n’a encore qu’un repère de position dans cet outil. Les hauteurs viennent de la simulation.

Les profils se trouvent dans `data/raccords-rive.json`. Pour actualiser la comparaison après une compilation de test et un contrôle strict des trottoirs, lance successivement `python tools/suivi_passages.py`, `python checks/vues_passages.py`, `python checks/profils_passages.py` et `python tools/planche.py`. Les centres de comparaison restent fixes dans `checks/centres-swissimage.json`. Les clichés de référence de swisstopo restent dans `checks`, hors du jeu. Les courbes comparent le sol du jeu au relief à 2 m et, sur cinq axes dégagés, à la surface laser à 50 cm. Une bordure doit encore être vérifiée au sol.

| Ce que tu veux changer | Fichiers |
| --- | --- |
| Carte, raccourcis et commandes | `src/index.html`, `src/ui.js` |
| Chaussées, altitude, revêtements | `src/ground.js`, `src/paving.js` |
| Trottoirs, bordures, abaissements | `tools/trottoirs.py`, `src/trottoirs.js` |
| Passages, marquages et îlots | `data/raccords-rive.json`, `src/mesures.js`, `src/rivesPlantees.js`, `src/access.js`, `src/refuges.js`, `src/traversees.js`, `src/signauxPietons.js` |
| Détails de quartier | `src/quais.js`, `src/saintDomingue.js`, `src/chateauRue.js`, `src/petitBois.js`, `src/saux.js`, `src/tolochenaz.js` |
| Déplacements et collisions | `src/engine.js`, `src/walking.js` |

Pour tester, ouvre PowerShell dans ce dossier. Les dépendances sont déjà présentes sur ce poste.

```powershell
$env:PYTHONPATH = Join-Path (Get-Location) '.deps'
node build.mjs --test
python -X utf8 checks/trottoirs.py strict
python -X utf8 checks/verges.py strict
python -X utf8 checks/play.py
```

Ouvre `checks/test.html` pour ton essai. Appuie sur **M** à pied pour aller aux points de visite. Après les vérifications, lance `node build.mjs` puis `python -X utf8 checks/sortie.py`. Recharge `../Morges.html` avec **Ctrl + F5**. Si tu as modifié la génération des trottoirs, exécute d’abord `python -X utf8 tools/trottoirs.py` avant la compilation de test.

### Reprendre les relevés

[Passages.csv](../Passages.csv) est un tableau généré. Filtre sa colonne de statut puis ouvre le lien de la ligne à examiner. Les liens des lignes en attente sont des points de recherche calculés. Street View peut afficher une autre date, une rue voisine ou un intérieur. Vérifie le nom et les repères. Enregistre tes observations dans les fichiers `releves-*.json` en conservant l’index de la source. Après le test des traversées, lance `python -X utf8 tools/suivi_passages.py` pour actualiser le tableau. Les couleurs, largeurs et hauteurs sont des estimations de jeu.

## Relevé de la gare et de la Grand-Rue

Le [journal de terrain](../Releves.md) indique les vues partielles, les sources, les incertitudes et le prochain secteur à parcourir.

À pied, **M → Accès aux voies** place le personnage face à l’entrée. Le passage dessert trois quais par des escaliers à droite. Depuis un quai, redescendre puis tourner à gauche pour retrouver le parvis. Les hauteurs de marche, la largeur du passage, la longueur des volées et les aménagements intérieurs restent des choix de jeu. Les voies ne sont pas un chemin de promenade.

Le [panorama de juin 2013](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=46.5109519,6.4944856&heading=348&pitch=-8&fov=90) et les photos de la gare ont servi à distinguer la terrasse, les portes en retrait, les deux automates et la presse. L’objectif est la gare historique, avant les [travaux de la place](https://www.morges.ch/actualites/prochaine-ouverture-de-chantier-sur-la-place-de-la-gare-214075). Le [rapport technique, page 9](https://www.morges.ch/media/document/2/03-rapport-technique-y-c-rapport-de-securite.pdf#page=9) documente les voies et le passage existant. Les cinq emplacements en biais reprennent les positions OSM et la disposition du [schéma de réseau MBC, page 4](https://www.bustpn.ch/data/dataimages/Upload/Plan/AUMi_CP_collage-et-plans.pdf#page=4). Le schéma est historique et sans échelle. Les poteaux sont déportés sur le côté des emplacements. Le jeu ne reproduit aucun horaire réel.

Le [tableau de suivi](../../Grand-Rue.csv) sépare 94 entrées du RegBL et une adresse commerciale supplémentaire au 46. Les observations visuelles partielles du 8, du 46 et du 91 datent de 2017. Le 8 et le 91 donnent sur des panoramas au seuil ou à l’intérieur. Les liens de visite sont indicatifs, une application cartographique peut ouvrir une autre vue. Un rapprochement géométrique avec une façade du même côté de la rue à moins de 4,5 m n’est pas une vérification photographique. Une seule façade dessinée peut couvrir plusieurs adresses. Le nombre de niveaux enregistrés sert d’indice pour répartir les fenêtres dans la hauteur disponible. Les chiffres du premier atlas restent ceux de la campagne précédente.

Les relevés se trouvent dans `data/observations.json`, `data/activites.json` et `data/centre.json`. Pour mettre à jour le tableau et les corrections du rendu, exécuter `python -X utf8 tools/street.py` avant de compiler. Les références restent hors du rendu, seules les activités génériques apparaissent dans les rues. Ne pas intégrer de captures panoramiques aux textures.

## Îlot Sud et quartier des Halles

Les deux ensembles en face de la gare suivent les plans des architectes publiés sur [swiss-arc.ch](https://www.swiss-arc.ch) : l’Îlot Sud (Pool Fehlmann et Magizan) pour le plan, les coupes et la trame des façades ; le quartier des Halles (Aeby Perneger & Associés) pour les étages courants. Les contours sont calés sur les bâtiments officiels, les hauteurs, les retraits et les niveaux du sol sur swissSURFACE3D, les revêtements sur SWISSIMAGE. Des photos publiées par les architectes et les entreprises ont été regardées pour les travées, les matières et les teintes ; aucune n’est reprise.

- `src/ilotSud.js` et `src/quartierHalles.js` : plans, niveaux, marches, passages couverts, collisions et anciens volumes retirés.
- `src/ilotSudDessin.js` et `src/quartierHallesDessin.js` : façades travée par travée.
- `python -X utf8 checks/ilot.py` : marches, portique, passages, cour et façades parcourus à pied, et façade détaillée de chaque commerce à sa place.

Estimé : position des stores et des rideaux, garde-corps de la trémie dans le passage des Halles, plantation de la cour. Un module qui retire des commerces passe par `garderCommerces()` (`src/gare.js`) : les façades détaillées sont rangées par numéro et doivent suivre leur commerce.

## Déplacements et espaces extérieurs

Les données © [OpenStreetMap et ses contributeurs](https://www.openstreetmap.org/copyright), sous ODbL, combinent le fond généralisé et des relevés complémentaires. Les 16 rectangles de l’API Map figurent dans `data/gardens-osm.json`. Les coordonnées couvrent aussi des secteurs hors jeu. Les jeux de données publiés ne recensent pas toutes les propriétés.

- `python -X utf8 tools/gardens.py` prépare 100 surfaces végétalisées et 483 limites relevées. Après découpe autour des axes de circulation, 479 tracés distincts conservent une géométrie visible dont 145 haies, 91 clôtures, 150 murs, 89 soutènements, deux murs de ville et deux garde-corps. Les dimensions, la densité et les couleurs sont indicatives. Des 291 points recensés, seules les bornes et les chicanes bloquent la marche. Les portails dont l’état est inconnu restent sans obstacle ajouté.
- `tools/footways.py` permet de renouveler les données piétonnes en ligne. Le jeu autonome lit les résultats compilés. Dans ses limites, il retient 144 polylignes de trottoir et 110 chemins à accès privé ou interdit. 207 traversées sont associées à un axe routier. Les bandes jaunes sont une convention visuelle du jeu. La présence du marquage, sa largeur et son orientation ne sont pas vérifiées par photo à chaque point. Les seuils privés sont représentés par une ligne bicolore. Les collisions s’appliquent le long du chemin et ne décrivent pas le périmètre cadastral.
- Les piétons suivent un graphe de cheminements dont les segments qui empiètent sur la chaussée sont écartés. Les passages peints ne déclenchent pas de traversée par les personnages. Le GPS choisit un point public proche pour les destinations devenues inaccessibles en voiture, notamment le collège et l’hôpital.
- Après `node build.mjs --test`, lancer `python -X utf8 checks/station.py` pour les trois allers-retours et `python -X utf8 checks/play.py` pour le contrôle détaillé du graphe, des trajets et des ponts. Les résultats sont dans [audit.json](../checks/audit.json). Le test `checks/walk.py` évalue séparément les segments candidats avant le filtrage final.

Lance [Morges.html](../../Morges.html) dans un navigateur avec WebGL. À pied, **M** ouvre le plan. Les nouvelles visites comprennent les quais, la terrasse, l’église, le 88 de la Grand-Rue, Marcelin, La Gottaz et l’hôpital. **B** affiche l’adresse proche dans l’axe de la caméra, l’usage principal du bâtiment, ses niveaux déclarés et le numéro de volume. En cas d’alignement de plusieurs portes, cette indication reste approximative.

## Bâtiments et adresses

[Atlas des bâtiments](../../Atlas-Morges.html) fonctionne hors ligne avec recherche par adresse, activité ou numéro de volume. Cliquer sur une emprise pour changer de fiche. Les liens vers les références demandent une connexion.

- Le relevé couvre les 2 759 volumes de la carte, avec des abris et des bâtiments des communes voisines. Un volume peut regrouper plusieurs immeubles. On a relié 1 870 des 2 111 fiches existantes de Morges à 1 329 emprises en exigeant que le point du registre soit dedans. 241 n’ont pas de correspondance établie par cette méthode.
- 2 148 entrées alimentent le repérage. Les 887 portes numérotées ajoutées ont une position projetée sur un mur à 2,35 m au plus du point d’adresse, hors vitrines et monuments traités à part. Leur couleur et leur dessin restent indicatifs. Les portes sont décoratives.
- 24 observations sur Google Maps, dont quatre issues de la version précédente, concernent 21 volumes. Elles portent sur les parties visibles. Certaines fiches renvoient à une vue du quartier ou à une galerie du lieu voisin. Ce premier relevé laissait 2 738 volumes à vérifier sur photo. Les 147 vitrines ajoutées par proximité avec les points de commerce sont des hypothèses d’implantation. Les enseignes ne reprennent aucun logo ou nom de marque.
- Les toits de 2 363 volumes ont été rééchantillonnés à l’intérieur de leur emprise ou ajustés d’après référence. Une couleur aérienne de toiture ne décrit pas la couleur du mur. Pour les murs sans observation, les matériaux dépendent du type d’usage, de l’époque et d’une palette indicative.
- Le modèle de surface fournit une comparaison sur 2 120 volumes. Pour 134, l’écart dépasse 3 m en valeur absolue. Sur les 639 autres, les mesures exploitables manquent ou sont trop peu nombreuses. Cette comparaison ne remplace pas la géométrie du relevé. 670 fiches ont permis de régler l’espacement des niveaux dans une plage compatible avec le bas de toiture. Le nombre de niveaux au registre ne donne pas une hauteur métrique exacte.
- Sources complémentaires du bâti et des adresses, [Office fédéral de la statistique, Registre fédéral des bâtiments et des logements](https://public.madd.bfs.admin.ch/), extrait du canton de Vaud du 27 décembre 2026, commune 5642. Voir [les conditions de réutilisation](../data/licence-regbl.pdf). Les photographies consultées restent chez leurs auteurs. Le jeu ne contient aucune photo de rue extraite.

## Reproduire les vérifications

Le rendu du jeu utilise directement `tiles/survey.json`. Le générateur `tools/regbl.py` prépare deux tables locales à partir de l’archive publique vaudoise. `tools/footprints.py` rapproche le registre et les emprises. `tools/survey.py` génère les matériaux, entrées, fiches de l’atlas et écarts de hauteur. Sa reconstruction géographique complète requiert les rasters originaux de terrain, de surface et d’orthophoto. Les fichiers préparés du jeu sont déjà dans l’archive. Les fichiers nord, est et ouest contiennent des pistes documentaires, parfois contradictoires. Les observations directes de `data/centre.json` prennent le dessus. Vérifier les numéros des volumes et les indices des devantures si les emprises sources changent.

`python checks/atlas.py` contrôle la recherche, la carte et les filtres. `python checks/visites.py` vérifie les nouveaux raccourcis et l’affichage des adresses dans le HTML publié.

## Autres commandes

**Parcours conseillé** — À pied, ouvrir le plan avec **M** et choisir **Passage**. Avancer avec **Z** pour traverser sous la rue des Charpentiers. Le raccourci **Rue Centrale** montre le sens inverse. Pour voir les vitrines et le clocher, choisir **Grand-Rue**. **Centre** amène près d’un guide. **G** donne un accès direct à la place de la Gare.

Les raccourcis piétons nécessitent de sortir du véhicule. Les filtres de la carte distinguent le stationnement, les arrêts, les places de jeux, les activités commerciales et les voitures disponibles. Un clic en mode filtré choisit le repère de cette catégorie le plus proche du clic puis calcule un itinéraire vers un accès routier voisin. L’itinéraire ne tient pas compte des horaires, des lignes de bus ou des règles de circulation réelles.

- **I** ouvre la poche. Elle contient un seul objet, le téléphone, également accessible avec **T**. Téléphone, Contacts, Messages et Photos sont disponibles. Applications installe les modules locaux Plans, Météo et Notes. Les prises de vue sont celles de la partie, avec un album limité aux cinq dernières images, selon l’espace local. Les contacts, les appels et les messages restent fictifs et locaux. Utiliser des prénoms imaginaires.
- **V** ouvre un échange près d’un passant. Il est possible de demander son chemin, d’ajouter un contact ou de proposer une photo. Dans le défi laser de 25 secondes, le partenaire accepte de jouer. Cliquer sur son capteur. **L** termine la partie. Les tirs lumineux sont sans blessure.
- **F** monte ou descend. Le compteur affiche la vitesse, le rapport, la vitesse limite du modèle et sa distance cumulée. Les huit profils de conduite vont d’environ 112 à 173 km/h en jeu. Les plaques portent uniquement des repères régionaux stylisés, sans immatriculation. Les deux bus de la gare sont stationnaires.

## Sources visuelles et niveau de détail

Les photos consultées sur [Google Maps autour de la gare](https://www.google.com/maps/search/Gare+de+Morges+Suisse), dans la [Grand-Rue](https://www.google.com/maps/search/Grand-Rue+Morges+Suisse) et aux [Charpentiers](https://www.google.com/maps/search/Centre+commercial+Charpentiers+Morges) servent de références visuelles. Les images des photographes ne sont pas embarquées. Les textures et le mobilier ont été redessinés. Le bâtiment historique a été retenu dans son état d’avant les [travaux de fin 2026](https://www.morges.ch/actualites/prochaine-ouverture-de-chantier-sur-la-place-de-la-gare-214075). La perspective de la Grand-Rue reprend les pavés, les façades à volets, les stores, les fanions et le dôme du temple.

Le [rapport de la Ville sur la rue Centrale, page 24](https://www.morges.ch/media/document/1/01-rapport-technique-200603-hj.pdf#page=24) situe le passage sous la rue des Charpentiers. Son axe suit la ligne piétonne OSM. La pente, les deux tabliers et la galerie commerciale sont reconstruits. Le passage est distinct de celui de la rue de la Gare. Les panneaux des commerces indiquent au plus le type de service. Il n’y a pas de marque sur les vitrines.

**Inventaire de la zone jouable** — Les points incluent les marges voisines. 84 positions d’arrêt peuvent inclure plusieurs quais d’un même arrêt. Les 354 repères de stationnement indiquent des emplacements cartographiés, sans garantie d’accès public ni de capacité. Les 55 repères de jeu comprennent 40 surfaces avec des équipements 3D. Le fond contient 311 points d’activités triés par catégorie. La préparation a découpé 101 segments de façade et a rapproché 74 d’entre eux d’une activité par proximité géométrique. Certains segments laissent leur place au revêtement spécifique du centre commercial. Les couleurs, les limites exactes entre deux boutiques, le contenu des vitrines et les implantations du mobilier restent des approximations. Aucun recensement photographique exhaustif de la ville n’a été effectué.

Les scripts `tools/places.py` et `tools/shops.py` produisent les bases dérivées `tiles/places.json` et `tiles/shops.json` sous ODbL à partir des mêmes entrées OSM. Les exécuter après la préparation de la ville. `src/paving.js` et `src/district.js` réalisent les aménagements locaux. `src/places.js`, `bus.js`, `autos.js`, `phone.js`, `rencontres.js` et `laser.js` gèrent les autres ajouts.

Le [secteur du centre](../exports/Morges-Centre.glb), de 384 m de côté, se reconstruit avec `npm run export:centre`. Il couvre les deux rues, le temple et le passage. Les scènes GLB contiennent des éléments statiques. Les personnages et les systèmes interactifs restent dans le code du jeu. `python tools/package.py` rassemble les sources, les entrées de compilation, les scènes et les captures dans une archive autonome.

## Jouer

Double-cliquer sur [Morges.html](../../Morges.html) dans le dossier parent avec Chrome ou Edge récent et WebGL activé. Le premier chargement décompresse les relevés et crée les textures. La partie est locale au navigateur. Si une ancienne version est ouverte, actualiser la page.

- **ZQSD**, **WASD** ou les flèches pour se déplacer, **Maj** pour courir. Faire glisser la souris pour viser une rue et utiliser la molette pour regarder les étages.
- **F** près d’une voiture garée pour monter, **S** pour freiner ou reculer, **Espace** pour le frein à main. Descendre à l’arrêt avec **F**. Au port, le coupé rouge est à portée dès le départ.
- **G** amène devant la gare. **M** ouvre la carte, avec des raccourcis pour le pont CFF, la gare, le port, le château et l’îlot sud. Ces sauts mettent fin au guidage en cours. Un clic ailleurs lance un trajet. **Circuit** propose onze étapes.
- **C** change de caméra, **H** masque ou réaffiche l’interface, **R** replace sur une route proche, **U** coupe les sons. **Échap** ouvre la pause. Choisir la qualité **Fluide** pour réduire la résolution, la distance d’affichage, les reflets et les ombres.

## Fidélité et sources de la ville

Le repère local a pour origine 6,49670° E, 46,50669° N, altitude 372 m. Les axes X, Y, Z sont orientés vers l’est, le haut et le sud. La conversion géographique locale utilise 76 750 m par degré de longitude et 111 170 m par degré de latitude. Les sources suisses sont échantillonnées en MN95 et les altitudes exprimées en NF02 (LN02). La grille de terrain couvre 3 920 × 3 500 m, marges comprises. La limite de déplacement est à l’intérieur de cette grille.

Les 53 fichiers de [l’inventaire](../data/inputs.json) contiennent les données suisses utilisées, **© swisstopo**. Les produits et années diffèrent. Un chantier ou une démolition survenue depuis la prise de vue peut donc manquer.

| Élément | Ce qui est utilisé | Limite |
| --- | --- | --- |
| Bâtiments | 2 385 objets issus des 4 dalles 2020 de [swissBUILDINGS3D 3.0](https://www.swisstopo.admin.ch/fr/modele-du-territoire-swissbuildings3d-3-0-beta), triangles des murs et des toits | Le chiffre comprend des annexes, abris et marges autour de la commune. Un objet ne correspond pas nécessairement à une adresse. |
| Compléments | 374 volumes supplémentaires construits sur des emprises OSM, avec estimation de l’altitude du toit par [swissSURFACE3D Raster](https://data.geo.admin.ch/api/stac/v1/collections/ch.swisstopo.swisssurface3d-raster) à 0,5 m, dalles 2023 et 2025 | Les toits complémentaires sont plats. En l’absence d’échantillons utilisables, le générateur reprend la hauteur indicative de la carte. |
| Terrain | [swissALTI3D](https://www.swisstopo.admin.ch/fr/modele-altimetrique-swissalti3d), grille de 2 m de 2021, filtrée et raccordée aux ouvrages | Les remblais, portails et talus sont corrigés localement pour la jouabilité. |
| Routes | Tracés OSM généralisés, GPS recalculé avec les obstacles, 17 tabliers routiers et ferroviaires et deux sections supplémentaires aux Charpentiers | Largeurs, voies, trottoirs, passages piétons et sens de circulation simplifiés. Le GPS sert au jeu. |
| Façades | Matériaux générés par type de bâtiment, couleurs de toiture estimées sur [SWISSIMAGE](https://data.geo.admin.ch/api/stac/v1/collections/ch.swisstopo.swissimage-dop10) à 2 m, 2026, avec réglages locaux | Les crépis, fenêtres, vitrines, volets et enseignes ne sont pas des relevés photographiques. Les intérieurs sont absents. |
| Lac et végétation | Rive OSM, eau animée avec reflets en qualité élevée si le GPU le permet, 17 924 positions végétales estimées après filtrage | Les arbres réemploient une silhouette, les bateaux et les aménagements sont interprétés. |

### Gare et passage sous les voies

Le bâtiment voyageurs suit l’enveloppe suisse. Vitrages, horloge, marquises, indications, marquages des bus et supports des quais ont été ajoutés à la main. Les altitudes de la chaussée passent sous le tablier ferroviaire. Dans le modèle, la chaussée descend à environ 375,3 m et le dessus du tablier ferroviaire est proche de 381,6 m. L’écart minimal mesuré par la simulation jusqu’à la sous-face du tablier est d’environ **4,73 m** sur la trajectoire testée. Cette valeur exclut les luminaires et les poutres décoratives. Ce n’est pas une mesure de gabarit réel.

Les données de surface récentes permettent de replacer les grands volumes de l’îlot sud. Références de contexte pour le [quartier des Halles](https://www.chantiersmagazine.ch/reportages/quartier-des-halles-ilot-sud-sereine-effervescence-2/) et le [passage inférieur à Morges](https://www.morges.ch/media/document/3/cc-pv-2025-11-12-approuve-complet-11-02-2026-id-181153.pdf#page=20).

## Développement

Le dossier contient la scène prétraitée dans `tiles/`, les ressources dans `data/` et les sources dans `src/`. Avec Node et les dépendances déjà installées, lancer `node build.mjs` depuis ce dossier. Sur une nouvelle machine, utiliser Node 22 et lancer auparavant `npm ci`. Le résultat est un seul fichier autonome dans le dossier parent. La compilation normale n’embarque aucun outil de test ou d’export.

| Commande depuis studio | Résultat |
| --- | --- |
| `npm run build` | Jeu hors ligne dans le dossier parent |
| `npm test` | Build instrumenté dans checks et tests automatiques avec Python et Playwright |
| `python -X utf8 checks/release.py` | Chargement du vrai fichier hors ligne, entrée et sortie du véhicule, raccourcis gare et pont, trois captures dans le dossier parent |
| `npm run export:station` | Génération et contrôle de la [scène du quartier de la gare](../exports/Morges-Gare.glb) |
| `npm run assets:actors` | Réduction des originaux locaux hero.glb et auto.glb. Étape facultative, les modèles prêts à jouer sont dans tiles. |

Les tests et l’export utilisent Python avec Playwright et Chromium (`python -m pip install playwright` puis `python -m playwright install chromium` sur une machine neuve). [Le rapport de parcours](../checks/audit.json) contient les deux traversées simulées du passage CFF, l’échantillonnage des routes et les étapes validées par positionnement automatique. Les lignes de routes indiquent destination, mètres, nombre et exemples d’obstacles, plus grand changement vertical échantillonné, puis emplacement de ce changement. Le même rapport enregistre le passage piéton dans les deux sens. Le test checks/features.py couvre l’inventaire, l’ajout de contacts, une photo, l’installation d’une application, une rencontre, un tir lumineux et la persistance après rechargement. La vérification n’est pas une partie intégrale ni une validation topographique.

- `src/ground.js` gère le relief, les niveaux, les chaussées et le cache de terrain. `src/architecture.js` crée les façades par famille. `src/landmarks.js` rassemble les détails locaux, les rails et le lac.
- `src/engine.js` contient déplacements, collisions, véhicules, trafic et GPS. Les passants et la circulation sont décoratifs. Les éléments fins comme le mobilier ne sont pas tous solides.
- `src/people.js`, `models.js`, `climate.js`, `sound.js` et `ui.js` séparent les personnages animés, les véhicules, l’éclairage, les sons synthétisés et les commandes.
- `tiles/ids.json` associe chaque objet de `buildings.json` à son identifiant, dans le même ordre. Une entrée contient sommets en triplets X, Z, altitude, indices, séparation murs/toit, type, teinte de toit, altitude de référence.
- Pour régénérer les données sur le poste Windows, installer si nécessaire les paquets de `requirements.txt`. Le chargement de GDAL dans `tools/gdb.py` utilise la DLL Windows de pyogrio. Depuis PowerShell, pour réutiliser les bibliothèques locales, exécuter `$env:PYTHONPATH = Join-Path (Get-Location) '.deps'`. Les originaux restent dans `data/` et `../source/`. Exécuter dans l’ordre `python tools/terrain.py`, `python tools/shells.py`, `python tools/city.py`, `python tools/network.py`, `python tools/alps.py`, puis recompiler. Le fichier intermédiaire shells.pkl est à produire localement. Les scripts catalog.py et download.py servent à renouveler les entrées du catalogue suisse. La compilation normale n’en a pas besoin.

### Réutilisation dans un moteur PC

Le fichier GLB contient la géométrie statique et les textures sur une zone de 320 m de côté autour du point local (−208, −464). Les triangles aux bords sont sélectionnés par leur centre et peuvent dépasser. Le sol conserve son altitude relative à 372 m. Les matériaux sont regroupés par catégorie. Les informations de géoréférencement sont inscrites dans les métadonnées de scène. On peut choisir un autre centre dans l’appel à `exportSector(x, z, taille)` de `checks/export.py` en ajustant les assertions propres à la gare. Le modèle sert à l’édition et au prototypage, avec éclairage, collisions, contrôles et logique de jeu à intégrer dans le moteur cible. Aucune version Steam n’est publiée.

## Crédits à conserver

- Données suisses **© swisstopo**. Voir les produits ci-dessus et [le catalogue](https://data.geo.admin.ch/api/stac/v1/collections).
- [OpenFreeMap](https://openfreemap.org/) · [© OpenMapTiles](https://openmaptiles.org/) · [© les contributeurs d’OpenStreetMap](https://www.openstreetmap.org/copyright). Les bases cartographiques dérivées, dont les données OSM dans tiles/city.json, tiles/buildings.json et tiles/roads.json, sont fournies sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Les entrées OSM de préparation sont dans ../source/ville.json et ../source/raw.json.
- Relief distant calculé depuis [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), [attributions des sources d’altitude](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Le panorama est une silhouette calculée.
- [Man in T-shirt, Grab3D](https://grab3d.com/models/characters/man-in-t-shirt/), CC0. Maillages simplifiés, marche et course adaptées au déplacement.
- [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept), Eric Chadwick, Darmstadt Graphics Group GmbH, 2024, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Version allégée avec suppression de pièces et des textures d’origine, matériaux et plaque modifiés. Les logos et marques sont exclus de la licence. Voir [la notice](../data/auto.md).
- [Asphalt 02](https://polyhaven.com/a/asphalt_02) et [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky), Poly Haven, CC0.
- Three.js r160, licence MIT incluse dans le HTML. Le code source du projet et les droits sur les données et modèles sont distincts. Avant une diffusion commerciale, vérifier les licences, les attributions et les droits sur tout ajout.

### Galerie de la gare et Pont-Neuf

Dans la carte (M), les raccourcis **Gare · Kebab**, **Pont sur la Morges**, **Passerelle du Molliau** et **Gare · Bus urbains** sont accessibles à pied. Au premier, entrer dans l’atrium et avancer tout droit : le kebab est au fond, en face, sa porte à droite du comptoir. À gauche, les portes coulissantes du centre commercial s’ouvrent à l’approche et donnent sur vingt mètres de mail. L’étage reste décoratif.

Dans le studio, reconstruire le fichier de contrôle avec `node build.mjs --test`, puis utiliser `python checks/galerie.py` pour tester le raccourci et la marche au clavier. `python checks/verges.py strict` contrôle notamment les accès, la traversée de la rivière, les garde-corps et la chaussée sous le pont du Molliau. Les relevés et hypothèses figurent dans [Releves.md](../Releves.md). Garder la version autonome existante pendant les essais. Après validation, `node build.mjs` reconstruit le jeu et `python checks/sortie.py` le lance hors connexion.
