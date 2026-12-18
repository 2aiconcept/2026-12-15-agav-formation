// ContactApiService utilise le vrai HttpClient : seul le réseau est remplacé. Même modèle que les tests d'OpportunityApiService.
describe('ContactApiService', () => {
  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.

  describe('getAll', () => {
    it('OPP-01 reads the contacts list', () => {
      // Préparer : deux contacts créés par createContact(), avec les id 1 et 2.
      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux contacts.
      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/contacts, et la réponse contient les deux contacts.
    });
  });
});
