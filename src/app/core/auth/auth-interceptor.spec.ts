// authInterceptor est testé avec un vrai HttpClient, enregistré comme dans app.config.ts. Seul le réseau est remplacé.
// Il n'a pas de règle fonctionnelle : son contrat est dans docs/specs-techniques.md, section 6.
describe('authInterceptor (specs techniques, section 6)', () => {
  // beforeEach : fournir provideHttpClient avec withInterceptors et authInterceptor, puis provideHttpClientTesting.
  //              Récupérer HttpClient, HttpTestingController et SessionService. Le stockage est vidé avant chaque test : pas de session au départ.

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.

  // Fonction d'aide du fichier : ouvrir la session avec start(), avec le token et l'utilisateur de createAuthResponse().

  it('adds the token to requests sent to the API', () => {
    // Préparer : ouvrir la session. Son token vaut 'fake-jwt-token'.
    // Agir : envoyer un GET vers https://mini-crm-api-jwt-production.up.railway.app/api/opportunites.
    // Vérifier : la requête reçue par HttpTestingController a l'en-tête Authorization qui vaut « Bearer fake-jwt-token ».
  });

  it('sends requests without a token when nobody is logged in', () => {
    // Préparer : rien à faire, il n'y a pas de session.
    // Agir : envoyer un GET vers la même adresse de l'API.
    // Vérifier : la requête reçue n'a pas d'en-tête Authorization.
  });

  it('never sends the token to another website', () => {
    // Préparer : ouvrir la session.
    // Agir : envoyer un GET vers https://example.com/data, une adresse qui n'est pas celle de l'API.
    // Vérifier : la requête reçue n'a pas d'en-tête Authorization, alors qu'un token existe.
  });
});
