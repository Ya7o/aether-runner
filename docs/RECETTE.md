# Recette de la version 0.2.0

## Contrôles automatisés

Lancer `npm run verify`. La suite couvre la graine, les surfaces, la pente, les sauts, les réceptions, les séries, les erreurs, le mode Zen, l’envol, la compilation autonome et le contrôleur d’interface avec des entrées simulées.

Le test de franchissement exécute 32 graines, chacune sur 5 km, avec cinq anticipations différentes. Le robot déclenche un appui bref quand la distance restante est inférieure à la vitesse courante multipliée par 0,24, 0,32, 0,38, 0,43 ou 0,48 s. Il connaît la position du rocher. Résultat de référence sur la version initiale, 12 800 franchissements pour 12 800 obstacles. Cette simulation ne démontre ni la lisibilité à l’œil nu, ni la qualité des sensations, ni l’absence de problème sur les autres graines.

Le test du contrôleur emploie des doublures du DOM et du canevas. Le contrôle de l’export vérifie les imports embarqués puis exécute le module de simulation extrait du HTML. Une vérification en navigateur reste indispensable.

## Essai manuel à réaliser

| Situation | Geste | Résultat attendu |
| --- | --- | --- |
| Ordinateur, 1360 × 768 | Lancer Jouer, appuyer vers 48 m | Franchir le premier rocher, voir la barre dorée progresser |
| Traversée | Jouer 60 secondes, même avec des chutes | Passage à Aéria vers 26 s, score final et bouton Rejouer |
| Portrait, 390 × 844 | Toucher brièvement, puis maintenir et relâcher | Un saut, puis une rotation visible, aucun défilement de page |
| Paysage, 844 × 390 | Ouvrir puis refermer le carnet | Texte accessible et boutons utilisables, y compris si la boîte défile |
| Erreur | Ne rien faire en Défi | Collision à environ 53 m et relance immédiate possible |
| Reprise | Appuyer sur P au milieu d’un saut, attendre, reprendre | Position figée pendant la pause, réception cohérente |
| Zen | Laisser passer trois rochers sans intervenir | La traversée continue et le record reste inchangé |
| Son | Activer le haut-parleur puis changer d’onglet | Son après le geste, pause en arrière-plan, reprise volontaire |
| Accessibilité | Cocher la réduction des mouvements dans le carnet | Décor plus stable, particules du voyageur supprimées |
| Hors ligne | Ouvrir le fichier compilé sans réseau | Jeu disponible sans téléchargement |
| Même graine | Relancer deux fois avec la même URL | Relief et ordre des rochers identiques |

## Fiche d’observation

- Appareil, système, navigateur, orientation, version, graine et mode
- Nombre d’essais avant le premier franchissement et distance habituelle de déclenchement
- Nombre de rotations intentionnelles et compréhension de la chute
- Réaction lors du premier envol solaire
- Moment où la personne décide de recommencer ou de quitter
- Un défaut prioritaire, une modification isolée et le résultat après correction

Ne pas présenter un test de simulation comme une mesure de fluidité sur téléphone. Ne conserver aucune donnée personnelle inutile.
