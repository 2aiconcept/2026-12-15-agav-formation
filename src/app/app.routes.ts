import { Routes } from '@angular/router';
// 7. Importer authGuard depuis core/auth.
import { authGuard } from './core/auth/auth-guard';
// 8. Importer guestGuard depuis core/auth.
import { guestGuard } from './core/auth/guest-guard';
// 3. Importer ShellComponent, le cadre de la zone connectée.
import { ShellComponent } from './core/layout/shell-component';

// routes : les routes racine, transmises à provideRouter dans app.config.ts.
export const routes: Routes = [
  // Redirection de démarrage : l'URL / mène à la liste des opportunités. pathMatch: 'full' la limite à l'URL vide exacte.
  // 9. Changer la cible de redirectTo : opportunities à la place de login. Un visiteur sera ensuite renvoyé vers /login par authGuard.
  { path: '', pathMatch: 'full', redirectTo: 'opportunities' },

  // 1. Route parente de la feature Auth, avec un path vide : elle regroupe /login et /register sans rien ajouter à l'URL.
  // 2. loadChildren, dans cette même route : un import() dynamique d'auth.routes, dont l'export par défaut est AUTH_ROUTES.
  //    C'est le lazy loading : le code de la feature est téléchargé seulement quand le routeur en a besoin.
  // 8. canActivate, dans cette même route : un tableau avec guestGuard. Posé une seule fois, il protège /login et /register.
  {
    path: '',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes'),
  },

  // 4. Route parente de la zone connectée : path vide, et ShellComponent affiché dans le router-outlet d'AppComponent.
  // 5. children, dans cette même route : elles s'affichent dans le router-outlet du shell.
  //    Y déclarer le segment opportunities, avec loadChildren pour charger la feature en lazy, comme pour Auth.
  // 7. canActivate, dans cette même route : un tableau avec authGuard. Posé une seule fois, il protège toutes les pages du shell,
  //    y compris celles des features qu'on ajoutera plus tard.
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'opportunities',
        loadChildren: () => import('./features/opportunities/opportunities.routes'),
      },
    ],
  },

  // 6. Route ** : affiche PageNotFoundComponent pour toute URL inconnue, sans redirectTo, pour garder l'URL saisie.
  //    loadComponent charge ce seul composant en lazy, grâce à son export default.
  //    Toujours en dernier, car le routeur retient la première route qui correspond.
  {
    path: '**',
    loadComponent: () => import('./core/layout/page-not-found-component'),
  },
];
