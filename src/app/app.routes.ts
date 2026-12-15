import { Routes } from '@angular/router';
// 3. Importer ShellComponent, le cadre de la zone connectée, et PageNotFoundComponent, la page des URL inconnues.
import { PageNotFoundComponent } from './core/layout/page-not-found-component';
import { ShellComponent } from './core/layout/shell-component';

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

  // 4. Route parente de la zone connectée : path vide, et ShellComponent affiché dans le router-outlet d'AppComponent.
  // 5. children, dans cette même route : elles s'affichent dans le router-outlet du shell.
  //    Y déclarer le segment opportunities, avec loadChildren pour charger la feature en lazy, comme pour Auth.
  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: 'opportunities',
        loadChildren: () => import('./features/opportunities/opportunities.routes'),
      },
    ],
  },

  // 6. Route ** : affiche PageNotFoundComponent pour toute URL inconnue, avec component et non redirectTo, pour garder l'URL saisie.
  //    Toujours en dernier, car le routeur retient la première route qui correspond.
  { path: '**', component: PageNotFoundComponent },
];
