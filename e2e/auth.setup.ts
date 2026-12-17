// Projet setup : se connecte une seule fois par l'interface, puis enregistre la session pour les autres tests.

// 1. Test « logs in once and saves the session », avec les fixtures page, loginPage et listPage :
//    ouvrir la connexion, se connecter avec testUser, et attendre le titre de la liste.

// 2. Enregistrer le localStorage du navigateur avec storageState(), dans playwright/.auth/user.json. Ce dossier est ignoré par Git.
