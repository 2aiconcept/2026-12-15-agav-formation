import { expect, test as setup, testUser } from './fixtures';

// Projet setup : se connecte une seule fois par l'interface, puis enregistre la session pour les autres tests.
// Le test est renommé setup à l'import : on voit tout de suite que c'est une préparation.

// 1. Test « logs in once and saves the session », avec les fixtures page, loginPage et listPage :
//    ouvrir la connexion, se connecter avec testUser, et attendre le titre de la liste.
setup('logs in once and saves the session', async ({ page, loginPage, listPage }) => {
  await loginPage.open();
  await loginPage.logIn(testUser.email, testUser.password);
  await expect(listPage.title).toBeVisible();

  // 2. Enregistrer le localStorage du navigateur avec storageState(), dans playwright/.auth/user.json. Ce dossier est ignoré par Git.
  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
