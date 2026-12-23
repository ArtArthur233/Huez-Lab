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
