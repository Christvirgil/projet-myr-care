# MYR CARE 💖

Application mobile (Expo / React Native) d'accompagnement des **Mamans Guerrières** dont les enfants vivent avec la drépanocytose.

> *Une maladie, tous les continents, une seule famille.*

## Fonctionnalités

- 🏠 **Accueil** : profil de l'enfant (prénom, âge, groupe sanguin), raccourcis, rappel du jour
- 🚨 **Alerte crise** : les 3 gestes qui sauvent (eau, chaleur, médecin) + numéros d'urgence appelables (15, 112, ligne MYR CARE)
- 📔 **Journal de crise** : niveau de douleur 0–10, humeur, gestes effectués, notes — historique conservé sur le téléphone
- 💧 **Hydratation** : suivi des verres d'eau (objectif 1200 ml / 8 verres) + humeur du jour
- 📚 **Ressources** : les 10 commandements de l'enfant drépanocytaire + calendrier de vaccination
- 👧 **Profil** : informations de l'enfant modifiables (prénom, âge, groupe sanguin, médecin)

Toutes les données restent **sur le téléphone** (AsyncStorage) — aucune donnée de santé envoyée sur Internet.

## Démarrer en développement

```bash
npm install
npx expo start
```

Puis scanner le QR code avec l'application **Expo Go** (Android/iOS).

## Compiler pour les stores (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android   # produit un .aab pour Google Play
eas build --platform ios       # nécessite un compte Apple Developer
eas submit --platform android  # envoi vers Google Play Console
eas submit --platform ios      # envoi vers App Store Connect
```

Comptes requis :
- **Google Play Console** : 25 $ (paiement unique) — https://play.google.com/console
- **Apple Developer Program** : 99 $/an — https://developer.apple.com/programs

Identifiants de bundle préconfigurés : `com.christvirgil.myrcare` (à adapter si besoin dans `app.json`).

## Structure

```
App.tsx                  Navigation (5 onglets + 2 écrans)
src/theme.ts             Couleurs rose / doré / blanc
src/data/content.ts      Contenus médicaux et éducatifs
src/store.ts             Persistance locale (AsyncStorage)
src/screens/             Écrans de l'application
assets/                  Icône, splash, favicon
```

⚠️ Le numéro « Ligne MYR CARE 24/7 » (01 23 45 67 89) est un exemple : à remplacer par le vrai numéro avant publication.

---
Projet réalisé avec amour pour MYR 🌸
