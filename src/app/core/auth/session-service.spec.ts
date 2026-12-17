import { TestBed } from '@angular/core/testing';
import { createUserProfile } from '../../../testing/auth-factory';
import { SessionService } from './session-service';

// SessionService ne dépend de rien : on teste le vrai service, sans mock, en lisant seulement ses signals publics.
describe('SessionService', () => {
  let session: SessionService;

  // beforeEach : récupérer le service avec TestBed.inject(). Il est recréé avant chaque test, donc sans session.
  beforeEach(() => {
    session = TestBed.inject(SessionService);
  });

  describe('initial state', () => {
    it('AUTH-03 starts without a session', () => {
      // Préparer et agir : rien à faire, le service vient d'être créé.
      // Vérifier : token et user valent null, et isLoggedIn vaut faux.
      expect(session.token()).toBeNull();
      expect(session.user()).toBeNull();
      expect(session.isLoggedIn()).toBe(false);
    });
  });

  describe('start', () => {
    it('AUTH-02 keeps the token and the user once logged in', () => {
      // Préparer : un utilisateur créé par la fabrique createUserProfile.
      const user = createUserProfile();

      // Agir : appeler start() avec le token 'fake-jwt-token' et cet utilisateur.
      session.start('fake-jwt-token', user);

      // Vérifier : token vaut 'fake-jwt-token', user contient cet utilisateur, et isLoggedIn vaut vrai.
      expect(session.token()).toBe('fake-jwt-token');
      expect(session.user()).toEqual(user);
      expect(session.isLoggedIn()).toBe(true);
    });
  });

  describe('logout', () => {
    it('AUTH-05 clears the token and the user on logout', () => {
      // Préparer : une session ouverte avec start(), car fermer une session vide ne prouverait rien.
      session.start('fake-jwt-token', createUserProfile());

      // Agir : appeler logout().
      session.logout();

      // Vérifier : token et user valent de nouveau null, et isLoggedIn vaut faux.
      expect(session.token()).toBeNull();
      expect(session.user()).toBeNull();
      expect(session.isLoggedIn()).toBe(false);
    });
  });

  describe('after a restart', () => {
    // Fonction d'aide : simuler un rechargement de la page. resetTestingModule() détruit le service, puis inject() en crée un nouveau, qu'elle renvoie.
    //                   Le localStorage n'est pas vidé, comme dans un vrai navigateur : test-setup.ts ne le vide qu'entre deux tests.
    function restartApp(): SessionService {
      TestBed.resetTestingModule();
      return TestBed.inject(SessionService);
    }

    it('AUTH-04 restores the session after a restart', () => {
      // Préparer : une session ouverte avec start(), avec le token 'fake-jwt-token' et un utilisateur de createUserProfile().
      const user = createUserProfile();
      session.start('fake-jwt-token', user);

      // Agir : redémarrer l'application avec la fonction d'aide.
      const restartedSession = restartApp();

      // Vérifier : dans le nouveau service, token vaut 'fake-jwt-token', user contient cet utilisateur, et isLoggedIn vaut vrai.
      expect(restartedSession.token()).toBe('fake-jwt-token');
      expect(restartedSession.user()).toEqual(user);
      expect(restartedSession.isLoggedIn()).toBe(true);
    });

    it('AUTH-05 does not restore the session after a logout', () => {
      // Préparer : une session ouverte avec start(), puis fermée avec logout().
      session.start('fake-jwt-token', createUserProfile());
      session.logout();

      // Agir : redémarrer l'application avec la fonction d'aide.
      const restartedSession = restartApp();

      // Vérifier : dans le nouveau service, token et user valent null, et isLoggedIn vaut faux.
      expect(restartedSession.token()).toBeNull();
      expect(restartedSession.user()).toBeNull();
      expect(restartedSession.isLoggedIn()).toBe(false);
    });
  });
});
