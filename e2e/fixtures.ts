import { test as base } from '@playwright/test';
import { HeaderPage } from './pages/header-page';
import { LoginPage } from './pages/login-page';
import { OpportunityFormPage } from './pages/opportunity-form-page';
import { OpportunityListPage } from './pages/opportunity-list-page';
import { RegisterPage } from './pages/register-page';

// Les tests importent test et expect depuis ce fichier, et non depuis @playwright/test : ils reçoivent ainsi les fixtures du projet.
export { expect } from '@playwright/test';

// 1. Fonction readEnv : renvoie la variable d'environnement demandée, ou lève une erreur qui dit de copier .env.example en .env.
//    Constante testUser, exportée : l'e-mail, le mot de passe et le nom du compte de test, lus avec readEnv.
function readEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variable ${name} manquante : copier .env.example en .env.`);
  }
  return value;
}

export const testUser = {
  email: readEnv('E2E_USER_EMAIL'),
  password: readEnv('E2E_USER_PASSWORD'),
  name: readEnv('E2E_USER_NAME'),
};

// 2. Étendre base avec extend() : une fixture par page object (loginPage, registerPage, headerPage, listPage, formPage).
//    Chacune crée le page object avec la page du test, puis le fournit avec use(). Un test ne reçoit que celles qu'il demande.
export const test = base.extend<{
  loginPage: LoginPage;
  registerPage: RegisterPage;
  headerPage: HeaderPage;
  listPage: OpportunityListPage;
  formPage: OpportunityFormPage;
}>({
  loginPage: ({ page }, use) => use(new LoginPage(page)),
  registerPage: ({ page }, use) => use(new RegisterPage(page)),
  headerPage: ({ page }, use) => use(new HeaderPage(page)),
  listPage: ({ page }, use) => use(new OpportunityListPage(page)),
  formPage: ({ page }, use) => use(new OpportunityFormPage(page)),
});
