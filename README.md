<div align="center">

<img src="icon-180.png" width="96" alt="Icône de Huez Lab">

# Huez Lab

Progresser en freestyle à l'Alpe d'Huez, en snowboard ou à ski.

**[Ouvrir l'app](https://artarthur233.github.io/Huez-Lab/)**

<img src="anim/indy.jpg" width="24%" alt="Indy en snowboard"> <img src="anim/box5050.jpg" width="24%" alt="50-50 sur une box en snowboard"> <img src="anim/sk_safety.jpg" width="24%" alt="Safety grab à ski"> <img src="anim/sk_boxslide.jpg" width="24%" alt="Slide sur une box à ski">

</div>

Huez Lab est une app web pour téléphone, gratuite et sans compte. Elle réunit un parcours de tricks à débloquer, des séances d'entraînement, les webcams de la station, la météo par altitude et le risque d'avalanche.

## Ce qu'il y a dedans

| Onglet | Contenu |
| --- | --- |
| **Progression** | La journée neige, le parcours de tricks et les séances à la maison |
| **Huez** | Le compte forfait, la réservation du téléphérique du Pic Blanc, les remontées et pistes ouvertes |
| **Webcams** | Sept panoramas de la station, au jour et à l'heure de ton choix, avec zoom et plein écran |
| **Conditions** | Le risque d'avalanche, puis la neige et la météo de six endroits, de 1860 à 3330 m : 7 jours passés, aujourd'hui et 8 jours à venir |
| **Profil** | Snowboard regular, snowboard goofy ou ski, le thème, la sauvegarde et les mises à jour |

Le parcours compte 35 tricks en snowboard et 38 à ski, répartis en cinq niveaux : Fondations, Rookie, Rider, Shredder et Pro. Chaque fiche donne les étapes, des exercices et les erreurs fréquentes. Tous les tricks de Fondations et Rookie ont une animation 3D, ainsi que le frontside 180 sur kicker.

## Installer l'app

1. Ouvre [Huez Lab](https://artarthur233.github.io/Huez-Lab/) dans Safari (iPhone) ou Chrome (Android).
2. iPhone : Partager, puis « Sur l'écran d'accueil ». Android : menu ⋮, puis « Ajouter à l'écran d'accueil ».

La progression reste sur le téléphone. **Avant de supprimer l'app, copie ton code dans Profil > Sauvegarde**, sinon elle est perdue.

## Mises à jour

L'app propose la nouvelle version à l'ouverture. On peut aussi la demander dans Profil > « Mettre à jour ». La progression n'est jamais touchée.

Pour repérer une nouvelle version, l'app compare `document.lastModified` à la date du fichier en ligne : chaque mise en ligne sur `main` compte donc comme une nouvelle version, même sans changement dans l'app.

## Développer

Pas de dépendance ni d'étape de compilation : toute l'app tient dans `index.html`. GitHub Pages publie la branche `main`.

```sh
git clone https://github.com/ArtArthur233/Huez-Lab.git
cd Huez-Lab
python3 -m http.server 8000   # puis http://localhost:8000
```

| Chemin | Rôle |
| --- | --- |
| `index.html` | Toute l'app : styles, tricks, séances et code |
| `anim/` | Vidéo et affiche de chaque trick animé, nommées par son id |
| `scripts/anim/` | Rendu 3D des animations |
| `scripts/bra.py`, `scripts/lifts.py` | Lecture du bulletin avalanche et du relevé des remontées |
| `.github/workflows/` | Lancement automatique de ces deux scripts |

### À ne pas casser

- **Ne jamais renommer un id de trick** (ceux du ski commencent par `sk_`) : la progression enregistrée en dépend.
- Ne pas renommer la clé `parklab.v1`, qui date de l'ancien nom de l'app : la progression y est stockée.
- Les étapes d'une fiche et de son animation doivent rester identiques. Pour le vérifier : `node scripts/anim/check.mjs`.

### Refaire une animation

Il faut Node, Playwright avec Chromium, three.js 0.170 et un dossier contenant les polices `Big.woff2` et `Sch.woff2`, qui ne sont pas dans le dépôt.

```sh
# planche de contrôle à trois instants, en secondes (0 = décollage)
FONTS=<dossier des polices> node scripts/anim/render.js <three/build> <sortie> ollie 0,0.3,0.6
```

Sans les temps, le script rend toutes les images de la vidéo, à assembler avec ffmpeg. Avec `poster` à la place des temps, il rend l'affiche.

## Données

| Donnée | Source | Mise à jour |
| --- | --- | --- |
| Risque d'avalanche | Bulletin officiel de Météo-France, massif des Grandes Rousses | Toutes les heures, plus souvent l'après-midi, sur la branche `data` |
| Remontées et pistes | Relevé de la station, via [skiradar.fr](https://skiradar.fr/stations/alpe-d-huez) | Deux fois par heure en journée, sur la branche `lifts` |
| Neige et météo | Modèle [Open-Meteo](https://open-meteo.com/), estimé à l'altitude de chaque endroit | À l'ouverture de l'app |
| Webcams | Images de la station, par Skaping | À l'affichage de chaque webcam |

Le risque affiché est le niveau le plus élevé prévu, évolution dans la journée comprise. Le haut et le bas du domaine sont séparés quand le bulletin le fait. Un bulletin périmé ou un relevé de la veille n'est jamais affiché.

L'action « Bulletin avalanche » a besoin du secret `METEOFRANCE_KEY`, une « API Key » du portail portail-api.meteofrance.fr. L'actuelle expire le 23 décembre 2029.

**Huez Lab n'est pas une app officielle de la station.** Avant de sortir des pistes, lis le bulletin complet de Météo-France.

## Sources des entraînements

<details>
<summary>Parcours ski</summary>

Les tricks de ski (ids en `sk_`) suivent l'ordre commun à ces guides :

- PSIA-AASI, [Freestyle Specialist Performance Guide](https://thesnowpros.org/wp-content/uploads/2025/01/Frestyle-Specialist-Performance-Guide-Nov2022_2-2.pdf) et PSIA-NW, [Freestyle Guide](https://www.psia-nw.org/wp-content/uploads/FreestyleGuide_112117.pdf)
- Newschoolers, How to Ski Park, [partie 1](https://www.newschoolers.com/news/how-to-ski-park-part-1.50178/) et [partie 2](https://www.newschoolers.com/news/read/How-Ski-Park-Part-2)
- Stomp It, [The 10 First Tricks](https://stompitcamps.com/blogs/playful/the-10-first-tricks-to-learn-on-skis) et ses fiches par trick
- SkiAddiction, [180](https://skiaddiction.com/blogs/training-education/how-to-180), [nose butter 180](https://skiaddiction.com/blogs/training-education/how-to-nose-butter-180), [540](https://skiaddiction.com/blogs/training-education/how-to-540)
- Prime Skiing, [Welche Tricks zuerst](https://prime-skiing.de/freestyle-skifahren-welche-tricks-man-zuerst-lernen-sollte-pid47967/)
- ski-park.net, [box ou rail](https://www.ski-park.net/box-large-ou-rail-fin-pourquoi-debuter-sur-une-box-est-psychologiquement-plus-facile) et [structurer une session](https://www.ski-park.net/comment-structurer-une-session-de-park-pour-valider-un-nouveau-trick-sans-se-blesser/)
- Sécurité : NSAA, [Park SMART](https://nsaa.org/terrainparksafety/) ; inversions : [Lake Louise](https://www.lakelouiseallmountain.ca/airbag--inverts.html)

</details>

<details>
<summary>Entraînement maison, ski</summary>

La page ski a ses propres exercices et séances (`HOME_SKI`). Sources :

- Skadefri / Fit to Play (Norvège), [programme freeski](https://fittoplay.org/sports/freestyle/freeskiing/) : ciseaux, squats, squat avec rotation, main au sol, sauts avant et arrière, sauts à 90° et 270°
- ISPAInt, [programme de prévention des jeunes skieurs suisses](https://www.frontiersin.org/articles/10.3389/fphys.2022.826212/full) : nordic, pont, planche dynamique, dead bug
- Pat Sharples, [Freeskiing Strength and Form](https://coachweb.com/exercises/101/freeskiing) : montée sur une marche, squat sur une jambe, aquaman
- OnTheSnow, [exercices de l'équipe américaine](https://www.onthesnow.com/news/us-ski-teams-training-exercises/) : squat sur une jambe vers une boîte, sauts latéraux
- Löfquist et Björklund, [forces à la réception en slopestyle](https://pmc.ncbi.nlm.nih.gov/articles/PMC7745909) : environ deux fois le poids du corps sur un 180
- Hinge Health, [étirements pour le ski](https://www.hingehealth.com/gb/en/resources/articles/ski-exercises/) : mollets, avant et arrière des cuisses

Les doses qu'une source ne donne pas, les grabs sur le dos et le saut 180 viennent des exercices du parcours ski ou sont adaptés pour la maison.

</details>

<details>
<summary>Avant la journée et fin de session</summary>

Deux séances debout au pied des pistes, en version snowboard et ski (`SLOPE_EX`). Avant : mouvements dynamiques seulement. Après : étirements tenus 30 s.

- Behm et al. 2016, [effets des étirements avant l'effort](https://pubmed.ncbi.nlm.nih.gov/26642915/) : tenus, ils font un peu baisser la performance juste après ; dynamiques, non
- PhysioExtra, [échauffement ski et snowboard](https://physioextra.ca/en/health-tips/warm-up-skiing-snowboarding/)
- Big White, [échauffement et étirements](https://bigwhite.com/explore-big-white/blog/mountain-safety/stretch-it-out-pro-ski-snowboard-warm-stretches) : dynamique avant, 20 à 45 s tenus après
- Afonso et al. 2021, [étirements après l'effort](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/) : pas d'effet démontré sur les courbatures

</details>
