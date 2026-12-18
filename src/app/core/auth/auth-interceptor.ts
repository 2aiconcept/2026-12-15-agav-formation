// 1. Compléter l'import de @angular/core avec inject, et importer SessionService depuis le même dossier.
// 2. Importer environment depuis src/environments/environment.development : son apiUrl dit quelles requêtes vont vers l'API.
// 4. Compléter les imports : HttpErrorResponse depuis @angular/common/http, Router depuis @angular/router, catchError et throwError depuis rxjs.
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { SessionService } from './session-service';

// authInterceptor : ajoute le token de l'utilisateur connecté aux requêtes vers l'API. Les services API n'ont ainsi rien à faire.
// Il surveille aussi les réponses : si l'API refuse la session, il déconnecte l'utilisateur (AUTH-06).
// HttpInterceptorFn : une simple fonction. Elle reçoit la requête et next, qui la transmet à l'intercepteur suivant, puis au réseau.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. Lire le token de SessionService, obtenu avec inject() : Angular appelle l'intercepteur dans un contexte d'injection.
  const session = inject(SessionService);
  const token = session.token();

  // 5. Garder SessionService dans une constante session, et lire le token du bloc 1 avec session.token(). Obtenir aussi Router avec inject().
  //    Les deux inject() restent ici, au début : dans catchError, plus tard, on n'est plus dans un contexte d'injection.
  const router = inject(Router);

  // 6. Fonction locale handleError, qui reçoit l'erreur. Si c'est une HttpErrorResponse de statut 401 ou 403, sur une requête vers l'API
  //    qui n'est ni /auth/login ni /auth/register : fermer la session avec logout(), puis naviguer vers /login, précédé de void.
  //    void : on ne peut pas attendre la navigation ici, et on le dit. Dans tous les cas, renvoyer l'erreur avec throwError().
  //    Le service qui a fait la requête reçoit ainsi l'erreur, comme avant.
  const handleError = (error: unknown) => {
    const isRefused = error instanceof HttpErrorResponse && (error.status === 401 || error.status === 403);
    const isLoginOrRegister = req.url.endsWith('/auth/login') || req.url.endsWith('/auth/register');

    if (isRefused && req.url.startsWith(environment.apiUrl) && !isLoginOrRegister) {
      session.logout();
      void router.navigateByUrl('/login');
    }

    return throwError(() => error);
  };

  // 2. Si le token existe et que l'adresse de la requête commence par environment.apiUrl, transmettre à next une copie de la requête,
  //    créée avec clone() et setHeaders, qui ajoute l'en-tête Authorization : Bearer, une espace, puis le token.
  //    Une requête est immuable : on ne la modifie pas, on en crée une copie. Vers un autre site, le token ne doit jamais partir.
  if (token && req.url.startsWith(environment.apiUrl)) {
    // 7. Sur ce return et sur celui du bloc 3, ajouter pipe() avec catchError(handleError) après next(…) : chaque réponse passe par handleError.
    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(catchError(handleError));
  }

  // 3. Sinon, transmettre la requête intacte à next : c'est le cas de la connexion et de l'inscription, faites sans token.
  return next(req).pipe(catchError(handleError));
};
