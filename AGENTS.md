# Contribuer à Aether

Commencer par README.md et docs/PLAN.md. Le premier enjeu est de vérifier qu’un appui court est fiable et qu’une rotation justifie son risque. Conserver les résultats des essais, même lorsqu’ils contredisent l’hypothèse.

## Conventions du projet

- Garder le texte destiné aux joueurs et la documentation en français. Nommer les identifiants du code en anglais.
- Exprimer les distances en mètres, les durées en secondes et les orientations en radians. L’axe vertical du monde pointe vers le haut.
- Séparer la simulation des entrées, du son et du rendu. Les effets visuels ne modifient jamais la trajectoire.
- Conserver les imports statiques locaux sous la forme `import { ... } from './module.ts'`. Le compilateur actuel traite les fichiers à plat de src.
- Préserver l’ouverture hors connexion de la version compilée. Justifier toute dépendance supplémentaire et mettre à jour le processus de compilation si nécessaire.
- Placer les réglages partagés dans src/config.ts. Indiquer la graine et les gestes qui reproduisent tout changement physique.
- Utiliser des créations originales ou des ressources dont les droits sont établis. Garder les références d’ambiance hors des ressources distribuées.

## Contrôle avant livraison

1. Lancer `npm run verify` sous Node 24.
2. Pour une modification du rendu ou des entrées, vérifier aussi les scénarios de docs/RECETTE.md en navigateur.
3. Décrire ce qui est testé, les limites et la prochaine décision. Conserver les pistes créatives au conditionnel tant qu’un essai ne les valide pas.
4. Ne jamais corriger uniquement dist/index.html. Le fichier est régénéré depuis src.
