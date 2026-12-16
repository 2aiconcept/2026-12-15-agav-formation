import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { createAuthResponse } from '../../../testing/auth-factory';
import { AuthApiService } from './auth-api-service';
import { LoginInput, RegisterInput } from './auth-model';

// AuthApiService utilise le vrai HttpClient : seul le réseau est remplacé, aucune requête n'atteint l'API.
describe('AuthApiService', () => {
  let service: AuthApiService;
  let http: HttpTestingController;

  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting dans le TestBed,
  // puis récupérer le service et HttpTestingController, recréés avant chaque test.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthApiService);
    http = TestBed.inject(HttpTestingController);
  });

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.
  afterEach(() => {
    http.verify();
  });

  describe('register', () => {
    it('AUTH-01 sends the registration data and returns the session', async () => {
      // Préparer : les quatre champs de l'inscription (email, password, nom, prenom), et la réponse de l'API créée par la fabrique.
      const input: RegisterInput = {
        email: 'user@test.com',
        password: 'password123',
        nom: 'Stagiaire',
        prenom: 'Angular',
      };
      const response = createAuthResponse();

      // Agir : appeler register(), convertir l'Observable en Promise avec firstValueFrom pour envoyer la requête, puis y répondre.
      const result = firstValueFrom(service.register(input));
      const request = http.expectOne(
        'https://mini-crm-api-jwt-production.up.railway.app/api/auth/register',
      );
      request.flush(response);

      // Vérifier : la requête est un POST sur https://mini-crm-api-jwt-production.up.railway.app/api/auth/register.
      expect(request.request.method).toBe('POST');
      // Vérifier : son corps contient les quatre champs, sans modification.
      expect(request.request.body).toEqual({
        email: 'user@test.com',
        password: 'password123',
        nom: 'Stagiaire',
        prenom: 'Angular',
      });
      // Vérifier : le service renvoie le token et l'utilisateur de la réponse.
      expect(await result).toEqual({
        token: 'fake-jwt-token',
        user: {
          id: 1,
          email: 'user@test.com',
          nom: 'Stagiaire',
          prenom: 'Angular',
          role: 'user',
        },
      });
    });
  });

  describe('login', () => {
    it('AUTH-02 sends the credentials and returns the session', async () => {
      // Préparer : l'e-mail et le mot de passe, et la réponse de l'API créée par la fabrique.
      const credentials: LoginInput = {
        email: 'user@test.com',
        password: 'password123',
      };
      const response = createAuthResponse();

      // Agir : appeler login(), envoyer la requête avec firstValueFrom, puis y répondre.
      const result = firstValueFrom(service.login(credentials));
      const request = http.expectOne(
        'https://mini-crm-api-jwt-production.up.railway.app/api/auth/login',
      );
      request.flush(response);

      // Vérifier : la requête est un POST sur https://mini-crm-api-jwt-production.up.railway.app/api/auth/login.
      expect(request.request.method).toBe('POST');
      // Vérifier : son corps contient l'e-mail et le mot de passe, sans modification.
      expect(request.request.body).toEqual({
        email: 'user@test.com',
        password: 'password123',
      });
      // Vérifier : le service renvoie le token et l'utilisateur de la réponse.
      expect(await result).toEqual({
        token: 'fake-jwt-token',
        user: {
          id: 1,
          email: 'user@test.com',
          nom: 'Stagiaire',
          prenom: 'Angular',
          role: 'user',
        },
      });
    });
  });
});
