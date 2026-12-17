import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { createAuthResponse } from '../../../testing/auth-factory';
import { authGuard } from './auth-guard';
import { SessionService } from './session-service';

// authGuard est testé seul, sans route ni page : on prépare la session, on appelle le guard, puis on lit sa réponse.
describe('authGuard', () => {
  // Fonction d'aide du fichier : appeler authGuard dans TestBed.runInInjectionContext(), comme le fait le routeur, et renvoyer sa réponse.
  //                              Le guard ne lit ni la route ni l'état : deux objets vides suffisent comme arguments.
  function runAuthGuard() {
    return TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  }

  it('AUTH-03 lets a logged-in user open the page', () => {
    // Préparer : ouvrir la vraie session avec start(), avec le token et l'utilisateur de createAuthResponse().
    const { token, user } = createAuthResponse();
    TestBed.inject(SessionService).start(token, user);

    // Agir : appeler le guard.
    const result = runAuthGuard();

    // Vérifier : il renvoie true.
    expect(result).toBe(true);
  });

  it('AUTH-03 redirects a visitor to the login page', () => {
    // Préparer : rien à faire, la session est vide au départ.
    // Agir : appeler le guard.
    const result = runAuthGuard();

    // Vérifier : il renvoie un UrlTree, et non false. Converti en texte, il vaut /login.
    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/login');
  });
});
