import { APIRequestContext, test as base } from '@playwright/test';
import { ConfirmDialogPage } from './pages/confirm-dialog-page';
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

// 3. Type TestOpportunity, exporté : id et titre de l'opportunité créée par la fixture opportunity, avec les noms de champs de l'API.
export interface TestOpportunity {
  id: number;
  titre: string;
}

// 2. Étendre base avec extend() : une fixture par page object (loginPage, registerPage, headerPage, listPage, formPage).
//    Chacune crée le page object avec la page du test, puis le fournit avec use(). Un test ne reçoit que celles qu'il demande.
// 4. Ajouter les types des nouvelles fixtures dans extend<…>() : confirmDialog (ConfirmDialogPage, à importer), api (APIRequestContext)
//    et opportunity (TestOpportunity).
// 8. Ajouter le type de la fixture newOpportunityTitle dans extend<…>() : string.
export const test = base.extend<{
  loginPage: LoginPage;
  registerPage: RegisterPage;
  headerPage: HeaderPage;
  listPage: OpportunityListPage;
  formPage: OpportunityFormPage;
  confirmDialog: ConfirmDialogPage;
  api: APIRequestContext;
  opportunity: TestOpportunity;
  newOpportunityTitle: string;
}>({
  loginPage: ({ page }, use) => use(new LoginPage(page)),
  registerPage: ({ page }, use) => use(new RegisterPage(page)),
  headerPage: ({ page }, use) => use(new HeaderPage(page)),
  listPage: ({ page }, use) => use(new OpportunityListPage(page)),
  formPage: ({ page }, use) => use(new OpportunityFormPage(page)),

  // 5. Fixture confirmDialog : crée le ConfirmDialogPage avec la page du test, comme les autres page objects.
  confirmDialog: ({ page }, use) => use(new ConfirmDialogPage(page)),

  // 6. Fixture api, à partir de la fixture playwright : un contexte de requêtes vers l'API de recette, connecté avec le compte de test.
  //    - baseURL : readEnv('E2E_API_URL') suivi d'un « / », pour que le chemin « opportunites » s'ajoute après /api au lieu de le remplacer ;
  //    - POST auth/login avec l'e-mail et le mot de passe de testUser, puis lire le token dans la réponse JSON ;
  //    - un second contexte, avec la même baseURL et l'en-tête Authorization « Bearer <token> » dans extraHTTPHeaders, fourni avec use() ;
  //    - après use(), fermer les deux contextes avec dispose().
  api: async ({ playwright }, use) => {
    const baseURL = `${readEnv('E2E_API_URL')}/`;
    const loginContext = await playwright.request.newContext({ baseURL });
    const response = await loginContext.post('auth/login', {
      data: { email: testUser.email, password: testUser.password },
    });
    const { token } = (await response.json()) as { token: string };

    const api = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    await use(api);

    await api.dispose();
    await loginContext.dispose();
  },

  // 7. Fixture opportunity, qui dépend de api et reçoit testInfo : crée l'opportunité du test avant lui, et la supprime après.
  //    - titre unique : « E2E suppression », Date.now() et testInfo.workerIndex, car les tests tournent en parallèle ;
  // 10. Remplacer « E2E suppression » par « E2E opportunité » dans ce titre : la fixture sert maintenant à la suppression et à la modification.
  //    - POST opportunites avec titre, montant et statut Prospect ; l'API répond 201 avec l'opportunité créée, dont l'id ;
  //    - use() avec l'id et le titre ;
  //    - après use(), DELETE opportunites/<id>, sans vérifier le statut : si le test l'a déjà supprimée, l'API répond 404, et ce n'est pas une erreur.
  opportunity: async ({ api }, use, testInfo) => {
    const titre = `E2E suppression ${Date.now()}-${testInfo.workerIndex}`;
    const response = await api.post('opportunites', {
      data: { titre, montant: 1000, statut: 'Prospect' },
    });
    const { id } = (await response.json()) as TestOpportunity;

    await use({ id, titre });

    await api.delete(`opportunites/${id}`);
  },

  // 9. Fixture newOpportunityTitle, qui dépend de api et reçoit testInfo : pour un test qui crée une opportunité par l'interface.
  //    - use() avec un titre unique : « E2E création », Date.now() et testInfo.workerIndex ;
  //    - après use(), GET opportunites, garder les opportunités qui ont ce titre, et faire un DELETE opportunites/<id> pour chacune.
  //      Si le test a échoué avant l'enregistrement, il n'y en a aucune, et rien n'est supprimé.
  newOpportunityTitle: async ({ api }, use, testInfo) => {
    const titre = `E2E création ${Date.now()}-${testInfo.workerIndex}`;

    await use(titre);

    const response = await api.get('opportunites');
    const opportunities = (await response.json()) as TestOpportunity[];
    for (const created of opportunities.filter((opportunity) => opportunity.titre === titre)) {
      await api.delete(`opportunites/${created.id}`);
    }
  },
});
