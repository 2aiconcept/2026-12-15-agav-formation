// 3. Importer provideHttpClient depuis @angular/common/http.
import { provideHttpClient, withInterceptors } from '@angular/common/http';
// 5. Compléter l'import de @angular/common/http avec withInterceptors, et importer authInterceptor depuis core/auth.
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
// Importer withComponentInputBinding et withRouterConfig depuis @angular/router.
import { provideRouter, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // provideBrowserGlobalErrorListeners : transmet à Angular les erreurs non interceptées du navigateur (ajouté par ng new).
    provideBrowserGlobalErrorListeners(),
    // provideRouter : déclare le routeur et les routes de l'application ; on lui ajoute deux fonctionnalités.
    provideRouter(
      routes,
      // withComponentInputBinding : les paramètres de route (:id) arrivent directement dans les input() des pages.
      withComponentInputBinding(),

      // withRouterConfig avec canceledNavigationResolution: 'computed' : l'URL et l'historique restent cohérents quand une navigation est annulée.
      withRouterConfig({ canceledNavigationResolution: 'computed' }),
    ),
    // 4. provideHttpClient : configure HttpClient, qui enverra les requêtes à l'API avec fetch.
    // 5. Dans provideHttpClient, ajouter withInterceptors avec un tableau qui contient authInterceptor.
    //    Toutes les requêtes de HttpClient passeront alors par lui, dans l'ordre du tableau.
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
