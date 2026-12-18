import { expect, test, testUser } from './fixtures';

// VISITOR : un navigateur sans session. Les tests d'un visiteur l'utilisent à la place de la session enregistrée par setup.
const VISITOR = { cookies: [], origins: [] };

test.describe('sign up', () => {
  test.use({ storageState: VISITOR });

  test('AUTH-01 creates an account and lands on the opportunities list', async ({ page, registerPage, listPage, headerPage }) => {
    // Préparer : un e-mail unique avec Date.now(), car l'API refuse un e-mail déjà utilisé et ne supprime pas les comptes. Ouvrir l'inscription.
    const email = `e2e-${Date.now()}@test.local`;
    await registerPage.open();

    // Agir : créer le compte de Marie Durand.
    await registerPage.createAccount({ firstName: 'Marie', lastName: 'Durand', email, password: 'password123' });

    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities, et « Marie Durand » est dans l'en-tête.
    await expect(listPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/opportunities$/);
    await expect(headerPage.banner).toContainText('Marie Durand');
  });
});

test.describe('log in', () => {
  test.use({ storageState: VISITOR });

  test('AUTH-02 logs in with valid credentials', async ({ page, loginPage, listPage }) => {
    // Préparer : ouvrir la connexion.
    await loginPage.open();

    // Agir : se connecter avec testUser.
    await loginPage.logIn(testUser.email, testUser.password);

    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities.
    await expect(listPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/opportunities$/);
  });

  test('AUTH-02 shows an error with invalid credentials', async ({ page, loginPage }) => {
    // Préparer : ouvrir la connexion.
    await loginPage.open();

    // Agir : se connecter avec l'e-mail de testUser et un mauvais mot de passe.
    await loginPage.logIn(testUser.email, 'wrong-password');

    // Vérifier : « E-mail ou mot de passe incorrect. » s'affiche, et l'adresse est toujours /login.
    await expect(loginPage.errorMessage).toHaveText('E-mail ou mot de passe incorrect.');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('protected pages', () => {
  test.describe('as a visitor', () => {
    test.use({ storageState: VISITOR });

    test('AUTH-03 redirects a visitor to the login page', async ({ page, loginPage, listPage }) => {
      // Préparer : rien à faire, le navigateur n'a pas de session.
      // Agir : ouvrir la liste des opportunités.
      await listPage.open();

      // Vérifier : le titre de la connexion s'affiche, à l'adresse /login.
      await expect(loginPage.title).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
    });
  });

  test('AUTH-03 redirects a logged-in user to the opportunities list', async ({ page, loginPage, listPage }) => {
    // Préparer : rien à faire, le test démarre avec la session enregistrée par setup.
    // Agir : ouvrir la connexion.
    await loginPage.open();

    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities.
    await expect(listPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/opportunities$/);
  });
});

test.describe('session', () => {
  test('AUTH-04 keeps the session after a reload', async ({ page, formPage, headerPage }) => {
    // Préparer : ouvrir la création d'une opportunité. Sur la liste, on ne verrait pas une erreur qui ramène toujours à la liste.
    await formPage.open();
    await expect(formPage.title).toBeVisible();

    // Agir : recharger la page avec reload().
    await page.reload();

    // Vérifier : la création est toujours affichée, à la même adresse, avec le nom de testUser dans l'en-tête.
    await expect(formPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/opportunities\/new$/);
    await expect(headerPage.banner).toContainText(testUser.name);
  });
});

test.describe('log out', () => {
  test('AUTH-05 logs out and blocks the opportunities pages', async ({ page, listPage, headerPage, loginPage }) => {
    // Préparer : ouvrir la liste.
    await listPage.open();

    // Agir : cliquer sur « Déconnexion ».
    await headerPage.logOut();

    // Vérifier : le titre de la connexion s'affiche, à l'adresse /login.
    await expect(loginPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    // Agir : essayer d'ouvrir de nouveau la liste.
    await listPage.open();

    // Vérifier : c'est encore la connexion qui s'affiche, à l'adresse /login.
    await expect(loginPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('expired session', () => {
  test('AUTH-06 logs out when the API refuses the session', async ({ page, listPage, loginPage }) => {
    // Préparer : le test démarre connecté. Avec page.route(), la requête vers /api/opportunites reçoit une réponse 401,
    //            comme avec un token expiré. Les autres requêtes vont vers la vraie API.
    await page.route('**/api/opportunites', (route) => route.fulfill({ status: 401 }));

    // Agir : ouvrir la liste des opportunités.
    await listPage.open();

    // Vérifier : le titre de la connexion s'affiche, à l'adresse /login.
    await expect(loginPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    // Agir : retirer la simulation avec page.unroute(), puis rouvrir la liste.
    await page.unroute('**/api/opportunites');
    await listPage.open();

    // Vérifier : c'est encore la connexion qui s'affiche, à l'adresse /login : la session a bien été effacée.
    await expect(loginPage.title).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
