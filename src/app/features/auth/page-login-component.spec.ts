import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { createAuthResponse } from '../../../testing/auth-factory';
import { AuthApiService } from '../../core/auth/auth-api-service';
import { AuthResponse } from '../../core/auth/auth-model';
import { SessionService } from '../../core/auth/session-service';
import { PageLoginComponent } from './page-login-component';

// Composant vide : il remplace les vraies pages dans les routes du test.
@Component({ selector: 'app-empty-page', template: '' })
class EmptyPageComponent {}

// PageLoginComponent est testée avec son vrai formulaire, la vraie session et le vrai routeur. Seule l'API est remplacée.
describe('PageLoginComponent', () => {
  let fixture: ComponentFixture<PageLoginComponent>;
  let screen: HTMLElement;
  let router: Router;
  let session: SessionService;

  // Fausse API : un objet avec une fausse méthode login créée par vi.fn(), typé avec satisfies Partial<AuthApiService>.
  const fakeAuthApi = {
    login: vi.fn<AuthApiService['login']>(),
  } satisfies Partial<AuthApiService>;

  // beforeEach : fournir la fausse API à la place d'AuthApiService, et un routeur avec les routes login et opportunities, vers un composant vide.
  //              Aller sur /login, créer la page, puis attendre le premier affichage avec whenStable().
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthApiService, useValue: fakeAuthApi },
        provideRouter([
          { path: 'login', component: EmptyPageComponent },
          { path: 'opportunities', component: EmptyPageComponent },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    session = TestBed.inject(SessionService);
    await router.navigateByUrl('/login');

    fixture = TestBed.createComponent(PageLoginComponent);
    screen = fixture.nativeElement;
    await fixture.whenStable();
  });

  // Fonction d'aide du fichier : remplir les deux champs avec une saisie valide, puis cliquer sur « Se connecter ».
  function getField(label: string): HTMLInputElement {
    const labels = Array.from(screen.querySelectorAll('label'));
    return labels.find((element) => element.textContent === label)?.control as HTMLInputElement;
  }

  function getSubmitButton(): HTMLButtonElement {
    return screen.querySelector('button') as HTMLButtonElement;
  }

  // fillField attend whenStable() après chaque saisie : l'écran se met à jour entre deux champs, comme pour un vrai utilisateur.
  // Sans cette attente, un formulaire vidé par erreur après l'envoi ne serait pas détecté.
  async function fillField(label: string, value: string): Promise<void> {
    const field = getField(label);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submitValidForm(): Promise<void> {
    await fillField('E-mail', 'user@test.com');
    await fillField('Mot de passe', 'password123');
    getSubmitButton().click();
    await fixture.whenStable();
  }

  describe('when the API accepts the credentials', () => {
    it('AUTH-02 opens the session and goes to the opportunities list', async () => {
      // Préparer : la fausse API répond avec la réponse créée par createAuthResponse().
      const response = createAuthResponse();
      fakeAuthApi.login.mockReturnValue(of(response));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : l'adresse est /opportunities.
      expect(router.url).toBe('/opportunities');
      // Vérifier : la session est ouverte, avec l'utilisateur de la réponse.
      expect(session.isLoggedIn()).toBe(true);
      expect(session.user()).toEqual(response.user);
    });
  });

  describe('when the API fails', () => {
    it('AUTH-02 shows an error and stays on the page when the credentials are wrong', async () => {
      // Préparer : la fausse API échoue avec une HttpErrorResponse de statut 401.
      fakeAuthApi.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 401 })));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : « E-mail ou mot de passe incorrect. » s'affiche.
      expect(screen.textContent).toContain('E-mail ou mot de passe incorrect.');
      // Vérifier : l'adresse est toujours /login, et la session n'est pas ouverte.
      expect(router.url).toBe('/login');
      expect(session.isLoggedIn()).toBe(false);
    });

    it.each([
      { status: 0, reason: 'unreachable' },
      { status: 500, reason: 'server error' },
    ])('AUTH-02 shows a general error and keeps the form filled when the API answers $status ($reason)', async ({ status }) => {
      // Préparer : la fausse API échoue avec une HttpErrorResponse du statut du cas. 0 signifie que l'API est injoignable.
      fakeAuthApi.login.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : « Une erreur est survenue. Réessayez plus tard. » s'affiche.
      expect(screen.textContent).toContain('Une erreur est survenue. Réessayez plus tard.');
      // Vérifier : l'e-mail et le mot de passe saisis sont toujours dans les champs.
      expect(getField('E-mail').value).toBe('user@test.com');
      expect(getField('Mot de passe').value).toBe('password123');
    });
  });

  describe('while the API is answering', () => {
    it('AUTH-02 disables the button until the API answers', async () => {
      // Préparer : la fausse API renvoie un Subject, qui ne répond que lorsque le test le décide.
      const pendingResponse = new Subject<AuthResponse>();
      fakeAuthApi.login.mockReturnValue(pendingResponse);

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : le bouton « Se connecter » est désactivé.
      expect(getSubmitButton().disabled).toBe(true);

      // Agir : faire échouer l'API avec un statut 401, pour rester sur la page.
      pendingResponse.error(new HttpErrorResponse({ status: 401 }));

      // Vérifier : le bouton est de nouveau actif.
      // vi.waitFor : réessaie jusqu'à ce que l'écran soit à jour, car whenStable() n'attend pas la Promise de logIn().
      await vi.waitFor(() => expect(getSubmitButton().disabled).toBe(false));
    });
  });
});
