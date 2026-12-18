// OpportunityApiService utilise le vrai HttpClient : seul le réseau est remplacé, aucune requête n'atteint l'API.
// Chaque test vérifie l'adresse, le verbe, les données envoyées et la réponse renvoyée.
describe('OpportunityApiService', () => {
  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.

  describe('getAll', () => {
    it('OPP-01 reads the opportunities list', () => {
      // Préparer : deux opportunités créées par createOpportunity(), avec les id 1 et 2.
      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux opportunités.
      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites, et la réponse contient les deux opportunités.
    });
  });

  describe('getById', () => {
    it('OPP-03 reads one opportunity', () => {
      // Préparer : une opportunité de createOpportunity(), avec l'id 7.
      // Agir : appeler getById(7), puis faire répondre la requête avec cette opportunité.
      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, et la réponse est cette opportunité.
    });
  });

  describe('create', () => {
    it('OPP-02 sends the new opportunity', () => {
      // Préparer : un OpportunityInput de createOpportunityInput(), et l'opportunité que l'API renverra, avec l'id 9.
      // Agir : appeler create() avec cet input, puis faire répondre la requête avec l'opportunité créée.
      // Vérifier : la requête est un POST sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites, son corps est l'input, et la réponse a l'id 9.
    });
  });

  describe('update', () => {
    it('OPP-03 sends the new values', () => {
      // Préparer : un OpportunityInput avec le titre « Titre modifié », et l'opportunité que l'API renverra, avec l'id 7.
      // Agir : appeler update(7, input), puis faire répondre la requête avec l'opportunité modifiée.
      // Vérifier : la requête est un PUT sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, son corps est l'input, et la réponse a le nouveau titre.
    });
  });

  describe('delete', () => {
    it('OPP-04 deletes the opportunity', () => {
      // Préparer : rien à préparer.
      // Agir : appeler delete(7), puis faire répondre la requête sans contenu.
      // Vérifier : la requête est un DELETE sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, et la Promise se termine sans erreur.
    });
  });
});
