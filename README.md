# Aether · La traversée

**[Jouer à la démo](https://ya7o.github.io/aether-runner/)**

Version 0.2.0. Glisse au-dessus des nuages de Solara et découvre la mer des étoiles d’Aéria. Le bouton Jouer lance une traversée de 60 secondes. Les chutes te ralentissent et tu repars immédiatement. Essaie de battre ton record de points en combinant éclats et saltos.

- **Défi** mesure la distance parcourue avant la première chute.
- **Zen** permet de glisser sans chronomètre ni score.

## Démarrer en deux minutes

Si tu as reçu le kit, ouvre directement `dist/index.html` dans un navigateur moderne compatible avec les import maps. Le fichier contient le jeu complet de cette version.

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
| Démarrer | Jouer ou Espace à l’accueil |
| Sauter | Toucher le paysage, cliquer ou presser Espace ou ↑ |
| Tourner | Maintenir en l’air. Relâcher avant le contact pour se redresser |
| Envol solaire | Remplir la barre dorée. L’impulsion suivante est amplifiée |
| Pause et reprise | P, Échap ou bouton à l’écran |
| Son | M ou haut-parleur. Muet au premier lancement |
| Réduire les mouvements | Ouvrir le carnet à l’accueil puis cocher l’option |

**Premier essai.** Sur le parcours initial, le premier rocher est à 54 m. À environ 48 m, fais un appui bref juste avant le premier éclat. Essaie ensuite une rotation sur une portion dégagée. Les réceptions précises alimentent une série qui multiplie les bonus jusqu’à cinq.

Les records de points en Traversée et de distance en Défi restent sur cet appareil.

## Reproduire un parcours

La graine par défaut est 728194. Utilise [le parcours 42](http://127.0.0.1:5173/?seed=42) ou remplace le nombre par un entier de 0 à 4294967295. La pause indique la graine en cours. À version identique, la géographie et les obstacles restent identiques. Le score dépend des gestes. Un changement de version peut modifier le relief.

## Travailler sur le projet

- [Vision, règles et hypothèses ouvertes](docs/CONCEPTION.md)
- [Architecture, unités et paramètres](docs/TECHNIQUE.md)
- [Tickets ordonnés et critères de décision](docs/PLAN.md)
- [Recette, essais joueurs et limites des preuves](docs/RECETTE.md)
- [Consignes de contribution pour les développeurs et les agents](AGENTS.md)

Le dépôt inclut un workflow de vérification GitHub Actions et des modèles pour signaler une anomalie ou présenter une modification. Le workflow produit un artefact HTML sans déploiement public.

Les trois illustrations originales de la démo sont intégrées dans art/. PixiJS 8.14.3 anime les plans du paysage sous WebGL avec un rendu de secours Canvas 2D. La piste, le personnage et les obstacles restent dessinés sur un canevas transparent superposé. La musique est synthétisée localement. Les licences de PixiJS et de la police Cinzel se trouvent dans vendor/ et dans la page compilée.

GitHub Pages sert la racine de la branche gh-pages. Pour publier une nouvelle version, vérifier le projet sur main puis copier le fichier dist/index.html à la racine de gh-pages en conservant .nojekyll.
