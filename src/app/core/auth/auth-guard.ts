// 1. Importer inject depuis @angular/core, et SessionService depuis le même dossier.
// 2. Compléter l'import de @angular/router avec Router.
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from './session-service';

// authGuard : réserve une route aux utilisateurs connectés (AUTH-03). Le routeur l'appelle avant d'afficher la route.
// CanActivateFn : le type d'un guard écrit comme une simple fonction. Elle renvoie true pour laisser passer, ou une adresse de redirection.
// Le CLI génère deux paramètres, route et state. Ils sont retirés, car ce guard n'en a pas besoin.
export const authGuard: CanActivateFn = () => {
  // 1. Obtenir SessionService avec inject(), possible ici car le routeur appelle le guard dans un contexte d'injection.
  //    Si isLoggedIn est vrai, renvoyer true : la page s'affiche.
  if (inject(SessionService).isLoggedIn()) {
    return true;
  }

  // 2. Sinon, obtenir Router avec inject() et renvoyer l'UrlTree de /login, créé avec createUrlTree().
  //    Ne pas appeler navigate() : le routeur annule la navigation en cours et suit lui-même l'adresse renvoyée.
  return inject(Router).createUrlTree(['/login']);
};
