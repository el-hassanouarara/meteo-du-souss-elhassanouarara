# 🌤️ Météo du Souss

Application météo responsive pour Belfaa, Agadir, Tiznit et Taroudant, avec prévisions sur 5 jours.

## Lancer le projet
1. Téléchargez ou décompressez le dossier.
2. Ouvrez `index.html` dans un navigateur (connexion Internet nécessaire pour l'API).
3. Choisissez une ville ou recherchez une autre ville.

Pour un meilleur environnement de développement, vous pouvez utiliser l'extension **Live Server** de VS Code.

## Fonctionnalités
- Données météo actuelles via l'API Open-Meteo.
- Prévisions quotidiennes sur 5 jours.
- États de chargement, succès et erreur.
- Mémorisation de la dernière ville avec `localStorage`.
- Recherche de villes avec l'API de géocodage Open-Meteo.
- Villes favorites sauvegardées localement.
- Interface responsive.

## API utilisées
- Prévisions : `https://api.open-meteo.com/v1/forecast`
- Géocodage : `https://geocoding-api.open-meteo.com/v1/search`

## Publier sur GitHub Pages
1. Créez un dépôt GitHub, par exemple `meteo-du-souss`.
2. Ajoutez `index.html`, `style.css`, `script.js` et `README.md`.
3. Dans **Settings → Pages**, choisissez **Deploy from a branch**.
4. Sélectionnez `main` et `/ (root)`, puis enregistrez.

## Exemple de commits
```bash
git init
git add index.html style.css
git commit -m "Créer la structure HTML et le style responsive"
git add script.js
git commit -m "Ajouter la récupération des données météo"
git add .
git commit -m "Ajouter prévisions, favoris et recherche de villes"
```
