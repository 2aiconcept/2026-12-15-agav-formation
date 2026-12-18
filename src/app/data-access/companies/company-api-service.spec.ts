// CompanyApiService utilise le vrai HttpClient : seul le réseau est remplacé. Même modèle que les tests d'OpportunityApiService.
describe('CompanyApiService', () => {
  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.

  describe('getAll', () => {
    it('OPP-01 reads the companies list', () => {
      // Préparer : deux clients créés par createCompany(), avec les id 1 et 2.
      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux clients.
      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/entreprises, et la réponse contient les deux clients.
    });
  });
});
