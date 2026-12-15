import { Routes } from '@angular/router';
// 1. Importer les deux pages de la feature : PageLoginComponent et PageRegisterComponent.
import { PageLoginComponent } from './page-login-component';
import { PageRegisterComponent } from './page-register-component';

// AUTH_ROUTES : les routes de la feature Auth. La feature déclare elle-même ses pages, app.routes.ts ne connaît que ce tableau.
const AUTH_ROUTES: Routes = [
  // 2. Route login : associe l'URL /login à la page de connexion, avec path (sans barre oblique) et component.
  { path: 'login', component: PageLoginComponent },

  // 3. Route register : associe l'URL /register à la page d'inscription, de la même façon.
  { path: 'register', component: PageRegisterComponent },
];

// export default : loadChildren reçoit directement ce tableau depuis l'import() dynamique, sans then().
export default AUTH_ROUTES;
