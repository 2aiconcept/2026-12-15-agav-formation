import { Routes } from '@angular/router';

// routes : les routes racine, transmises à provideRouter dans app.config.ts.
export const routes: Routes = [
  // Redirection de démarrage : l'URL / mène à la page de connexion. pathMatch: 'full' la limite à l'URL vide exacte.
  // Provisoire : la cible deviendra /opportunities, et authGuard renverra les visiteurs vers /login.
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // 1. Route parente de la feature Auth, avec un path vide : elle regroupe /login et /register sans rien ajouter à l'URL.
  // 2. loadChildren, dans cette même route : un import() dynamique d'auth.routes, dont l'export par défaut est AUTH_ROUTES.
  //    C'est le lazy loading : le code de la feature est téléchargé seulement quand le routeur en a besoin.
  {
    path: '',
    loadChildren: () => import('./features/auth/auth.routes'),
  },
];
