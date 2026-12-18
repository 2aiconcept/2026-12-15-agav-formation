// 1. Compléter l'import de @angular/core avec inject, et importer SessionService depuis le même dossier.
// 2. Importer environment depuis src/environments/environment.development : son apiUrl dit quelles requêtes vont vers l'API.
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { SessionService } from './session-service';

// authInterceptor : ajoute le token de l'utilisateur connecté aux requêtes vers l'API. Les services API n'ont ainsi rien à faire.
// HttpInterceptorFn : une simple fonction. Elle reçoit la requête et next, qui la transmet à l'intercepteur suivant, puis au réseau.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. Lire le token de SessionService, obtenu avec inject() : Angular appelle l'intercepteur dans un contexte d'injection.
  const token = inject(SessionService).token();

  // 2. Si le token existe et que l'adresse de la requête commence par environment.apiUrl, transmettre à next une copie de la requête,
  //    créée avec clone() et setHeaders, qui ajoute l'en-tête Authorization : Bearer, une espace, puis le token.
  //    Une requête est immuable : on ne la modifie pas, on en crée une copie. Vers un autre site, le token ne doit jamais partir.
  if (token && req.url.startsWith(environment.apiUrl)) {
    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }

  // 3. Sinon, transmettre la requête intacte à next : c'est le cas de la connexion et de l'inscription, faites sans token.
  return next(req);
};
