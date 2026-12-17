// 3. Importer inject depuis @angular/core, et SessionService depuis le même dossier. Compléter l'import de @angular/router avec Router.
import { CanActivateFn } from '@angular/router';

// guestGuard : réserve une route aux visiteurs (AUTH-03). Un utilisateur connecté n'a rien à faire sur la connexion ni sur l'inscription.
// Le CLI génère deux paramètres, route et state. Ils sont retirés, car ce guard n'en a pas besoin.
export const guestGuard: CanActivateFn = () => {
  // 3. La condition inverse d'authGuard : si isLoggedIn est vrai, renvoyer l'UrlTree de /opportunities, sinon renvoyer true.
  //    Les deux guards lisent la même valeur en sens inverse : un seul peut rediriger, donc jamais de boucle.
  return true;
};
