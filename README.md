# Huez-Lab
App web de progression en freestyle snowboard (tricks, animations 3D, séances, webcams de l'Alpe d'Huez).
Site : https://artarthur233.github.io/Huez-Lab/

## Risque d'avalanche

Le niveau affiché dans Conditions vient du bulletin officiel de Météo-France (massif des Grandes Rousses).
L'action « Bulletin avalanche » le lit toutes les heures et le dépose sur la branche `data`.
Elle a besoin du secret `METEOFRANCE_KEY` : une « API Key » du portail portail-api.meteofrance.fr (l'actuelle expire le 23 décembre 2029).
Le bloc en haut de Conditions affiche le niveau le plus élevé prévu, évolution dans la journée comprise, et sépare haut et bas du domaine quand le bulletin le fait.

## Mise à jour

Profil > « Mettre à jour » charge la dernière version sans toucher à la progression. À l'ouverture et au retour dans l'app, une fenêtre propose la mise à jour s'il y en a une, en comparant `document.lastModified` à la date du fichier en ligne.

## Parcours ski

Les tricks de ski (ids en `sk_`) suivent l'ordre commun à ces guides :

- PSIA-AASI, [Freestyle Specialist Performance Guide](https://thesnowpros.org/wp-content/uploads/2025/01/Frestyle-Specialist-Performance-Guide-Nov2022_2-2.pdf) et PSIA-NW, [Freestyle Guide](https://www.psia-nw.org/wp-content/uploads/FreestyleGuide_112117.pdf)
- Newschoolers, How to Ski Park, [partie 1](https://www.newschoolers.com/news/how-to-ski-park-part-1.50178/) et [partie 2](https://www.newschoolers.com/news/read/How-Ski-Park-Part-2)
- Stomp It, [The 10 First Tricks](https://stompitcamps.com/blogs/playful/the-10-first-tricks-to-learn-on-skis) et ses fiches par trick
- SkiAddiction, [180](https://skiaddiction.com/blogs/training-education/how-to-180), [nose butter 180](https://skiaddiction.com/blogs/training-education/how-to-nose-butter-180), [540](https://skiaddiction.com/blogs/training-education/how-to-540)
- Prime Skiing, [Welche Tricks zuerst](https://prime-skiing.de/freestyle-skifahren-welche-tricks-man-zuerst-lernen-sollte-pid47967/)
- ski-park.net, [box ou rail](https://www.ski-park.net/box-large-ou-rail-fin-pourquoi-debuter-sur-une-box-est-psychologiquement-plus-facile) et [structurer une session](https://www.ski-park.net/comment-structurer-une-session-de-park-pour-valider-un-nouveau-trick-sans-se-blesser/)
- Sécurité : NSAA, [Park SMART](https://nsaa.org/terrainparksafety/) ; inversions : [Lake Louise](https://www.lakelouiseallmountain.ca/airbag--inverts.html)

Ne jamais renommer un id de trick : la progression enregistrée en dépend.

## Entraînement maison, ski

La page ski a ses propres exercices et séances (`HOME_SKI`). Sources :

- Skadefri / Fit to Play (Norvège), [programme freeski](https://fittoplay.org/sports/freestyle/freeskiing/) : ciseaux, squats, squat avec rotation, main au sol, sauts avant et arrière, sauts à 90° et 270°
- ISPAInt, [programme de prévention des jeunes skieurs suisses](https://www.frontiersin.org/articles/10.3389/fphys.2022.826212/full) : nordic, pont, planche dynamique, dead bug
- Pat Sharples, [Freeskiing Strength and Form](https://coachweb.com/exercises/101/freeskiing) : montée sur une marche, squat sur une jambe, aquaman
- OnTheSnow, [exercices de l'équipe américaine](https://www.onthesnow.com/news/us-ski-teams-training-exercises/) : squat sur une jambe vers une boîte, sauts latéraux
- Löfquist et Björklund, [forces à la réception en slopestyle](https://pmc.ncbi.nlm.nih.gov/articles/PMC7745909) : environ deux fois le poids du corps sur un 180
- Hinge Health, [étirements pour le ski](https://www.hingehealth.com/gb/en/resources/articles/ski-exercises/) : mollets, avant et arrière des cuisses

Les doses qu'une source ne donne pas, les grabs sur le dos et le saut 180 viennent des exercices du parcours ski ou sont adaptés pour la maison.

## Avant la journée et fin de session

Deux séances debout au pied des pistes, en version snowboard et ski (`SLOPE_EX`). Avant : mouvements dynamiques seulement. Après : étirements tenus 30 s.

- Behm et al. 2016, [effets des étirements avant l'effort](https://pubmed.ncbi.nlm.nih.gov/26642915/) : tenus, ils font un peu baisser la performance juste après ; dynamiques, non
- PhysioExtra, [échauffement ski et snowboard](https://physioextra.ca/en/health-tips/warm-up-skiing-snowboarding/)
- Big White, [échauffement et étirements](https://bigwhite.com/explore-big-white/blog/mountain-safety/stretch-it-out-pro-ski-snowboard-warm-stretches) : dynamique avant, 20 à 45 s tenus après
- Afonso et al. 2021, [étirements après l'effort](https://pmc.ncbi.nlm.nih.gov/articles/PMC8133317/) : pas d'effet démontré sur les courbatures
