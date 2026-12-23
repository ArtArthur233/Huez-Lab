# Huez-Lab
App web de progression en freestyle snowboard (tricks, animations 3D, séances, webcams de l'Alpe d'Huez).
Site : https://artarthur233.github.io/Huez-Lab/

## Risque d'avalanche

Le niveau affiché dans Conditions vient du bulletin officiel de Météo-France (massif des Grandes Rousses).
L'action « Bulletin avalanche » le lit toutes les heures et le dépose sur la branche `data`.
Elle a besoin du secret `METEOFRANCE_KEY` : l'identifiant d'application du portail portail-api.meteofrance.fr.
