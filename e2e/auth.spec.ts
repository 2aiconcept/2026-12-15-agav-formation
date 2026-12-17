import { test } from './fixtures';

// VISITOR : un navigateur sans session. Les tests d'un visiteur l'utilisent à la place de la session enregistrée par setup.
const VISITOR = { cookies: [], origins: [] };

test.describe('sign up', () => {
  test.use({ storageState: VISITOR });

  test('AUTH-01 creates an account and lands on the opportunities list', () => {
    // Préparer : un e-mail unique avec Date.now(), car l'API refuse un e-mail déjà utilisé et ne supprime pas les comptes. Ouvrir l'inscription.
    // Agir : créer le compte de Marie Durand.
    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities, et « Marie Durand » est dans l'en-tête.
  });
});

test.describe('log in', () => {
  test.use({ storageState: VISITOR });

  test('AUTH-02 logs in with valid credentials', () => {
    // Préparer : ouvrir la connexion.
    // Agir : se connecter avec testUser.
    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities.
  });

  test('AUTH-02 shows an error with invalid credentials', () => {
    // Préparer : ouvrir la connexion.
    // Agir : se connecter avec l'e-mail de testUser et un mauvais mot de passe.
    // Vérifier : « E-mail ou mot de passe incorrect. » s'affiche, et l'adresse est toujours /login.
  });
});

test.describe('protected pages', () => {
  test.describe('as a visitor', () => {
    test.use({ storageState: VISITOR });

    test('AUTH-03 redirects a visitor to the login page', () => {
      // Préparer : rien à faire, le navigateur n'a pas de session.
      // Agir : ouvrir la liste des opportunités.
      // Vérifier : le titre de la connexion s'affiche, à l'adresse /login.
    });
  });

  test('AUTH-03 redirects a logged-in user to the opportunities list', () => {
    // Préparer : rien à faire, le test démarre avec la session enregistrée par setup.
    // Agir : ouvrir la connexion.
    // Vérifier : le titre de la liste s'affiche, à l'adresse /opportunities.
  });
});

test.describe('session', () => {
  test('AUTH-04 keeps the session after a reload', () => {
    // Préparer : ouvrir la création d'une opportunité. Sur la liste, on ne verrait pas une erreur qui ramène toujours à la liste.
    // Agir : recharger la page avec reload().
    // Vérifier : la création est toujours affichée, à la même adresse, avec le nom de testUser dans l'en-tête.
  });
});

test.describe('log out', () => {
  test('AUTH-05 logs out and blocks the opportunities pages', () => {
    // Préparer : ouvrir la liste.
    // Agir : cliquer sur « Déconnexion ».
    // Vérifier : le titre de la connexion s'affiche, à l'adresse /login.
    // Agir : essayer d'ouvrir de nouveau la liste.
    // Vérifier : c'est encore la connexion qui s'affiche, à l'adresse /login.
  });
});
