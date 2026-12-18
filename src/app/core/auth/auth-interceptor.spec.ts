import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { createAuthResponse } from '../../../testing/auth-factory';
import { authInterceptor } from './auth-interceptor';
import { SessionService } from './session-service';

// authInterceptor est testé avec un vrai HttpClient, enregistré comme dans app.config.ts. Seul le réseau est remplacé.
// Il n'a pas de règle fonctionnelle : son contrat est dans docs/specs-techniques.md, section 6.
describe('authInterceptor (specs techniques, section 6)', () => {
  let httpClient: HttpClient;
  let http: HttpTestingController;
  let session: SessionService;

  // beforeEach : fournir provideHttpClient avec withInterceptors et authInterceptor, puis provideHttpClientTesting.
  //              Récupérer HttpClient, HttpTestingController et SessionService. Le stockage est vidé avant chaque test : pas de session au départ.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    httpClient = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
  });

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.
  afterEach(() => {
    http.verify();
  });

  // Fonction d'aide du fichier : ouvrir la session avec start(), avec le token et l'utilisateur de createAuthResponse().
  function logIn(): void {
    const { token, user } = createAuthResponse();
    session.start(token, user);
  }

  it('adds the token to requests sent to the API', () => {
    // Préparer : ouvrir la session. Son token vaut 'fake-jwt-token'.
    logIn();

    // Agir : envoyer un GET vers https://mini-crm-api-jwt-production.up.railway.app/api/opportunites.
    httpClient.get('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites').subscribe();

    // Vérifier : la requête reçue par HttpTestingController a l'en-tête Authorization qui vaut « Bearer fake-jwt-token ».
    const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites');
    expect(request.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
  });

  it('sends requests without a token when nobody is logged in', () => {
    // Préparer : rien à faire, il n'y a pas de session.
    // Agir : envoyer un GET vers la même adresse de l'API.
    httpClient.get('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites').subscribe();

    // Vérifier : la requête reçue n'a pas d'en-tête Authorization.
    const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites');
    expect(request.request.headers.has('Authorization')).toBe(false);
  });

  it('never sends the token to another website', () => {
    // Préparer : ouvrir la session.
    logIn();

    // Agir : envoyer un GET vers https://example.com/data, une adresse qui n'est pas celle de l'API.
    httpClient.get('https://example.com/data').subscribe();

    // Vérifier : la requête reçue n'a pas d'en-tête Authorization, alors qu'un token existe.
    const request = http.expectOne('https://example.com/data');
    expect(request.request.headers.has('Authorization')).toBe(false);
  });
});
