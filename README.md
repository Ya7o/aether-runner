# Aether · Solara

Un runner contemplatif à un doigt. Prends de la vitesse dans les dunes, saute au-dessus des rochers et utilise les éclats pour déclencher un envol solaire.

**Version 0.1.0 · Prototype de mouvement.** Aether est un nom de travail. Solara est la première région jouable. L’hypothèse à vérifier est simple. Après quelques tentatives, le joueur doit pouvoir choisir entre un saut prudent et un salto mieux récompensé.

## Démarrer en deux minutes

Si tu as reçu le kit, ouvre directement `Aether-Solara.html` dans un navigateur moderne compatible avec les import maps. Le fichier contient le jeu complet de cette version.

Pour travailler depuis les sources, installe Node.js 24 ou ultérieur avec npm. Ouvre un terminal à la racine du projet.

```sh
npm run verify
npm run dev
```

Ouvre [le jeu local](http://127.0.0.1:5173/). Recharge la page après une modification. Arrête le serveur avec Ctrl+C. Aucune dépendance npm à télécharger, aucune clé API à renseigner.

| Commande | Effet |
| --- | --- |
| `npm start` ou `npm run dev` | Servir le jeu en local, avec compilation à chaque rechargement |
| `npm test` | Exécuter les tests du moteur, du contrôleur et du paquet |
| `npm run build` | Produire la version autonome dans `dist/index.html` |
| `npm run verify` | Tester puis produire cette version |

Node peut signaler que `stripTypeScriptTypes` est expérimental. Vérifie la version avec `node -v` en cas d’erreur. Le processus efface les types sans les vérifier. Un éditeur doté de TypeScript peut utiliser `tsconfig.json`.

## Jouer

| Action | Geste |
| --- | --- |
| Démarrer | Voyager ou Espace à l’accueil |
| Sauter | Toucher le paysage, cliquer ou presser Espace ou ↑ |
| Tourner | Maintenir en l’air. Relâcher avant le contact pour se redresser |
| Envol solaire | Remplir la barre dorée. L’impulsion suivante est amplifiée |
| Pause et reprise | P, Échap ou bouton à l’écran |
| Son | M ou haut-parleur. Muet au premier lancement |
| Réduire les mouvements | Ouvrir le carnet à l’accueil puis cocher l’option |

**Premier essai.** Sur le parcours initial, le premier rocher est à 54 m. À environ 48 m, fais un appui bref juste avant le premier éclat. Essaie ensuite une rotation sur une portion dégagée. Les réceptions précises alimentent une série qui multiplie les bonus jusqu’à cinq.

En **Voyage**, un impact ou une réception très inclinée termine la partie. Le meilleur trajet est enregistré localement. En **Zen**, tu repars immédiatement après les erreurs. Le jeu masque le score et préserve le record du mode Voyage.

## Reproduire un parcours

La graine par défaut est 728194. Utilise [le parcours 42](http://127.0.0.1:5173/?seed=42) ou remplace le nombre par un entier de 0 à 4294967295. La pause indique la graine en cours. À version identique, la géographie et les obstacles restent identiques. Le score dépend des gestes. Un changement de version peut modifier le relief.

## Travailler sur le projet

- [Vision, règles et hypothèses ouvertes](docs/CONCEPTION.md)
- [Architecture, unités et paramètres](docs/TECHNIQUE.md)
- [Tickets ordonnés et critères de décision](docs/PLAN.md)
- [Recette, essais joueurs et limites des preuves](docs/RECETTE.md)
- [Consignes de contribution pour les développeurs et les agents](AGENTS.md)

Le dépôt inclut un workflow de vérification GitHub Actions et des modèles pour signaler une anomalie ou présenter une modification. Le workflow produit un artefact HTML sans déploiement public.

Le décor, le voyageur, les symboles et les sons sont produits par le code du projet. Aucune ressource externe n’est chargée. La version actuelle ne contient ni télémétrie, ni service distant, ni intégration d’un modèle OpenAI. Le choix du nom commercial, des plateformes de publication et d’une licence de distribution reste ouvert.
