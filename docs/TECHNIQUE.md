# Architecture et réglages

## Exécution

Le jeu associe TypeScript, PixiJS 8.14.3, Canvas 2D et Web Audio. Les textures WebP, la police Cinzel et le moteur graphique sont embarqués à la compilation. Le paysage utilise WebGL quand il est disponible. La perte du contexte ou une erreur d’initialisation fait basculer le paysage sur Canvas 2D. La simulation reste indépendante du rendu.

La traversée dure 7 200 pas. La transition vers Aéria se déroule de 23 à 29 secondes. Dans les modes sans limite de temps, le ciel de Solara réapparaît entre 83 et 90 secondes, puis le cycle de 120 secondes recommence. Cette transition est visuelle. Les commandes et la gravité restent identiques.

| Fichier | Responsabilité | Point d’entrée |
| --- | --- | --- |
| src/config.ts | Réglages, bornes, angles | TUNE |
| src/world.ts | Hauteur, dérivée, graine et placement des obstacles | World.gate |
| src/run.ts | Simulation pure, score, événements et règles des modes | Run.step |
| src/render.ts | Caméra, piste, voyageur et obstacles | Scene.draw |
| src/sky.ts | Panoramas, ruines, particules, transition et repli | Sky.draw |
| src/sound.ts | Synthèse des notes et réactions aux événements | Sound.play |
| src/main.ts | Entrées, changement d’état, cadence et sauvegarde | frame |
| src/index.html et src/style.css | Interface, commandes et dialogues accessibles | body, dialog |
| tools/build.mjs et tools/server.mjs | Export autonome et serveur sur boucle locale | buildPage |

La boucle d’affichage accumule le temps réel et appelle la simulation par pas de 1/120 s. Une image longue contribue au plus 0,1 s. Ce garde-fou peut ralentir le jeu sur une machine saturée. La perte de focus met le voyage en pause.

Sur le sol, l’accélération horizontale est approchée par `0,56 × (14,5 − vx) − 11 × pente`. La vitesse reste entre 12 et 22 m/s. Le saut part avec `vy = vx × pente + impulsion`. L’altitude croît vers le haut, le rendu inverse donc l’axe vertical. En l’air la gravité vaut 18,5 m/s². Le sol est continu et il n’existe pas encore de rebords libres.

## Réglage conseillé

| Paramètre | Valeur | Effet à surveiller |
| --- | ---: | --- |
| impulse | 10,2 m/s | Fenêtre de franchissement en montée |
| wingImpulse | 12 m/s | Compréhension du saut amplifié |
| spinDelay | 0,14 s | Rotations accidentelles lors d’un appui bref |
| spinSpeed | 1 tour en 0,8 s | Moment du relâchement |
| buffer | 0,12 s | Pression juste avant la réception |
| perfectAngle | 0,26 rad | Facilité à conserver une série |
| tumbleAngle | 1,24 rad | Compréhension d’une mauvaise réception |

Trois harmoniques façonnent le relief. Chaque rocher est calculé directement à partir de la graine et de son indice. Le premier est à 54 m, les suivants à intervalles de 62 m modulés de ±7 m autour de leur position nominale. La fenêtre active conserve les éléments jusqu’à 100 m derrière et en prépare au moins 180 m devant.

Le test de collision utilise une approximation effilée autour du rocher. Au pas actuel, la progression maximale est inférieure à 19 cm par pas. Une augmentation importante de la vitesse ou une réduction de la largeur impose de réexaminer cette approximation. Les coordonnées restent absolues. Pour des voyages de plusieurs jours, tester un recentrage avant de promettre une précision illimitée.

## Export et persistance

Le script Node efface les annotations TypeScript et transforme les imports locaux en identifiants inscrits dans une table de modules embarqués. Les modules sont encodés en URL data. La sortie ne requiert ni CDN ni serveur. Le compilateur est délibérément simple. Il faut étendre sa résolution avant de déplacer les sources dans des sous-répertoires ou d’ajouter des bibliothèques. La vérification statique complète des types reste une tâche distincte.

Le navigateur peut bloquer le stockage local, notamment en mode privé ou à l’ouverture directe. Dans ce cas la partie continue en mémoire. Les clés locales sont `aether.v1.best` en mètres, `aether.v1.tourBest` en points, `aether.v1.audio` et `aether.v1.still` pour les préférences. Le son requiert un geste utilisateur. Aucun identifiant personnel, modèle distant ou secret n’est requis.
