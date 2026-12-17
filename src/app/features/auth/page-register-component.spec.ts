import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { createAuthResponse } from '../../../testing/auth-factory';
import { AuthApiService } from '../../core/auth/auth-api-service';
import { AuthResponse } from '../../core/auth/auth-model';
import { SessionService } from '../../core/auth/session-service';
import { PageRegisterComponent } from './page-register-component';

// Composant vide : il remplace les vraies pages dans les routes du test.
@Component({ selector: 'app-empty-page', template: '' })
class EmptyPageComponent {}

// PageRegisterComponent est testée avec son vrai formulaire, la vraie session et le vrai routeur. Seule l'API est remplacée : aucun compte n'est créé.
describe('PageRegisterComponent', () => {
  let fixture: ComponentFixture<PageRegisterComponent>;
  let screen: HTMLElement;
  let router: Router;
  let session: SessionService;

  // Fausse API : un objet avec une fausse méthode register créée par vi.fn(), typé avec satisfies Partial<AuthApiService>.
  const fakeAuthApi = {
    register: vi.fn<AuthApiService['register']>(),
  } satisfies Partial<AuthApiService>;

  // beforeEach : fournir la fausse API à la place d'AuthApiService, et un routeur avec les routes register et opportunities, vers un composant vide.
  //              Aller sur /register, créer la page, puis attendre le premier affichage avec whenStable().
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthApiService, useValue: fakeAuthApi },
        provideRouter([
          { path: 'register', component: EmptyPageComponent },
          { path: 'opportunities', component: EmptyPageComponent },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    session = TestBed.inject(SessionService);
    await router.navigateByUrl('/register');

    fixture = TestBed.createComponent(PageRegisterComponent);
    screen = fixture.nativeElement;
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier : retrouver un champ par son libellé, retrouver le bouton, remplir un champ,
  // et remplir les quatre champs avec une saisie valide avant de cliquer sur « Créer mon compte ».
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
    await fillField('Prénom', 'Marie');
    await fillField('Nom', 'Durand');
    await fillField('E-mail', 'marie.durand@test.com');
    await fillField('Mot de passe', 'password123');
    getSubmitButton().click();
    await fixture.whenStable();
  }

  describe('when the API creates the account', () => {
    it('AUTH-01 opens the session and goes to the opportunities list', async () => {
      // Préparer : la fausse API répond avec la réponse créée par createAuthResponse().
      const response = createAuthResponse();
      fakeAuthApi.register.mockReturnValue(of(response));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : l'adresse est /opportunities, sans passer par la page de connexion.
      expect(router.url).toBe('/opportunities');
      // Vérifier : la session est ouverte, avec l'utilisateur de la réponse.
      expect(session.isLoggedIn()).toBe(true);
      expect(session.user()).toEqual(response.user);
    });
  });

  describe('when the API fails', () => {
    it('AUTH-01 shows an error and keeps the form filled when the email is already used', async () => {
      // Préparer : la fausse API échoue avec une HttpErrorResponse de statut 400.
      fakeAuthApi.register.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : « Cet e-mail est déjà utilisé. » s'affiche.
      expect(screen.textContent).toContain('Cet e-mail est déjà utilisé.');
      // Vérifier : les quatre valeurs saisies sont toujours dans les champs.
      expect(getField('Prénom').value).toBe('Marie');
      expect(getField('Nom').value).toBe('Durand');
      expect(getField('E-mail').value).toBe('marie.durand@test.com');
      expect(getField('Mot de passe').value).toBe('password123');
      // Vérifier : l'adresse est toujours /register, et la session n'est pas ouverte.
      expect(router.url).toBe('/register');
      expect(session.isLoggedIn()).toBe(false);
    });

    it.each([
      { status: 0, reason: 'unreachable' },
      { status: 500, reason: 'server error' },
    ])('AUTH-01 shows a general error and keeps the form filled when the API answers $status ($reason)', async ({ status }) => {
      // Préparer : la fausse API échoue avec une HttpErrorResponse du statut du cas. 0 signifie que l'API est injoignable.
      fakeAuthApi.register.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : « Une erreur est survenue. Réessayez plus tard. » s'affiche.
      expect(screen.textContent).toContain('Une erreur est survenue. Réessayez plus tard.');
      // Vérifier : les quatre valeurs saisies sont toujours dans les champs.
      expect(getField('Prénom').value).toBe('Marie');
      expect(getField('Nom').value).toBe('Durand');
      expect(getField('E-mail').value).toBe('marie.durand@test.com');
      expect(getField('Mot de passe').value).toBe('password123');
    });
  });

  describe('while the API is answering', () => {
    it('AUTH-01 disables the button until the API answers', async () => {
      // Préparer : la fausse API renvoie un Subject, qui ne répond que lorsque le test le décide.
      const pendingResponse = new Subject<AuthResponse>();
      fakeAuthApi.register.mockReturnValue(pendingResponse);

      // Agir : remplir le formulaire et l'envoyer.
      await submitValidForm();

      // Vérifier : le bouton « Créer mon compte » est désactivé.
      expect(getSubmitButton().disabled).toBe(true);

      // Agir : faire échouer l'API avec un statut 400, pour rester sur la page.
      pendingResponse.error(new HttpErrorResponse({ status: 400 }));

      // Vérifier : le bouton est de nouveau actif. Attendre avec vi.waitFor(), car whenStable() n'attend pas la Promise de createAccount().
      await vi.waitFor(() => expect(getSubmitButton().disabled).toBe(false));
    });
  });
});
