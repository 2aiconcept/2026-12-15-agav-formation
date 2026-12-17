import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { createAuthResponse } from '../../../testing/auth-factory';
import { guestGuard } from './guest-guard';
import { SessionService } from './session-service';

// guestGuard est testé seul, comme authGuard : on prépare la session, on appelle le guard, puis on lit sa réponse.
describe('guestGuard', () => {
  // Fonction d'aide du fichier : appeler guestGuard dans TestBed.runInInjectionContext(), comme le fait le routeur, et renvoyer sa réponse.
  //                              Le guard ne lit ni la route ni l'état : deux objets vides suffisent comme arguments.
  function runGuestGuard() {
    return TestBed.runInInjectionContext(() => guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('AUTH-03 lets a visitor open the page', () => {
    // Préparer : rien à faire, la session est vide au départ.
    // Agir : appeler le guard.
    const result = runGuestGuard();

    // Vérifier : il renvoie true.
    expect(result).toBe(true);
  });

  it('AUTH-03 redirects a logged-in user to the opportunities list', () => {
    // Préparer : ouvrir la vraie session avec start(), avec le token et l'utilisateur de createAuthResponse().
    const { token, user } = createAuthResponse();
    TestBed.inject(SessionService).start(token, user);

    // Agir : appeler le guard.
    const result = runGuestGuard();

    // Vérifier : il renvoie un UrlTree, et non false. Converti en texte, il vaut /opportunities.
    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/opportunities');
  });
});
