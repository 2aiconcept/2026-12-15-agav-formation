import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { createAuthResponse } from '../../../testing/auth-factory';
import { authInterceptor } from './auth-interceptor';
import { SessionService } from './session-service';

// Composant vide : il remplace la page de connexion dans la route du test.
@Component({ selector: 'app-empty-page', template: '' })
class EmptyPageComponent {}

// authInterceptor est testé avec un vrai HttpClient, enregistré comme dans app.config.ts. Seul le réseau est remplacé.
// Il n'a pas de règle fonctionnelle : son contrat est dans docs/specs-techniques.md, section 6.
describe('authInterceptor (specs techniques, section 6)', () => {
  let httpClient: HttpClient;
  let http: HttpTestingController;
  let session: SessionService;
  let router: Router;

  // provideRouter, avec une route login vers le composant vide, sert aux tests d'AUTH-06. Les tests de l'étape 26 n'en dépendent pas.
  // beforeEach : fournir provideHttpClient avec withInterceptors et authInterceptor, puis provideHttpClientTesting.
  //              Récupérer HttpClient, HttpTestingController et SessionService. Le stockage est vidé avant chaque test : pas de session au départ.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'login', component: EmptyPageComponent }]),
      ],
    });
    httpClient = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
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

  describe('when the API answers with an error', () => {
    // Fonction d'aide : envoyer un GET vers l'adresse reçue avec firstValueFrom(), comme un service, puis faire répondre
    //                   HttpTestingController avec flush(), sans contenu, et le statut reçu. Renvoyer la Promise de la requête.
    function sendAndAnswer(url: string, status: number, statusText = 'Error'): Promise<unknown> {
      const response = firstValueFrom(httpClient.get(url));
      http.expectOne(url).flush(null, { status, statusText });
      return response;
    }

    it.each([
      { status: 401, statusText: 'Unauthorized' },
      { status: 403, statusText: 'Forbidden' },
    ])('AUTH-06 logs out and goes to the login page when the API answers $status', async ({ status, statusText }) => {
      // Préparer : ouvrir la session, et espionner navigateByUrl du Router avec vi.spyOn().
      logIn();
      const navigateSpy = vi.spyOn(router, 'navigateByUrl');

      // Agir : envoyer une requête vers https://mini-crm-api-jwt-production.up.railway.app/api/opportunites, à laquelle l'API répond le statut du cas.
      //        Attendre que sa Promise échoue, avec rejects, pour que la réponse soit traitée.
      await expect(sendAndAnswer('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites', status, statusText)).rejects.toBeInstanceOf(HttpErrorResponse);

      // Vérifier : la session est fermée, isLoggedIn vaut faux et user vaut null.
      expect(session.isLoggedIn()).toBe(false);
      expect(session.user()).toBeNull();
      // Vérifier : navigateByUrl a été appelé avec /login.
      expect(navigateSpy).toHaveBeenCalledExactlyOnceWith('/login');
    });

    it('AUTH-06 still passes the error to the service', async () => {
      // Préparer : ouvrir la session.
      logIn();

      // Agir : envoyer une requête vers la même adresse de l'API, à laquelle l'API répond 401.
      const response = sendAndAnswer('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites', 401);

      // Vérifier : la Promise échoue avec une HttpErrorResponse de statut 401 : le service sait que sa requête a échoué.
      await expect(response).rejects.toMatchObject({ name: 'HttpErrorResponse', status: 401 });
    });

    it.each([
      { url: 'https://mini-crm-api-jwt-production.up.railway.app/api/opportunites', status: 500 },
      { url: 'https://mini-crm-api-jwt-production.up.railway.app/api/auth/login', status: 401 },
      { url: 'https://mini-crm-api-jwt-production.up.railway.app/api/auth/register', status: 401 },
      { url: 'https://example.com/data', status: 401 },
    ])('AUTH-06 keeps the session when $url answers $status', async ({ url, status }) => {
      // Préparer : ouvrir la session, et espionner navigateByUrl.
      logIn();
      const navigateSpy = vi.spyOn(router, 'navigateByUrl');

      // Agir : envoyer une requête vers l'adresse du cas, à laquelle l'API répond le statut du cas. Attendre que sa Promise échoue.
      await expect(sendAndAnswer(url, status)).rejects.toBeInstanceOf(HttpErrorResponse);

      // Vérifier : la session est toujours ouverte, et navigateByUrl n'a pas été appelé.
      //            Pour /auth/login, c'est AUTH-02 : un mauvais mot de passe laisse l'utilisateur sur la page avec son message.
      expect(session.isLoggedIn()).toBe(true);
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  });
});
