import { Routes } from '@angular/router';

// routes : les routes racine, transmises à provideRouter dans app.config.ts.
export const routes: Routes = [
  // 1. Route parente de la feature Auth, avec un path vide : elle regroupe /login et /register sans rien ajouter à l'URL.
  // 2. loadChildren, dans cette même route : un import() dynamique d'auth.routes, puis then() pour en extraire AUTH_ROUTES.
  //    C'est le lazy loading : le code de la feature est téléchargé seulement quand le routeur en a besoin.
  {
    path: '',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
];
