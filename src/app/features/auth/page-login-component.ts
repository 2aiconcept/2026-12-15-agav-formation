// 5. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 6. Importer AuthPresentationComponent, et le déclarer dans imports.
// 7. Importer AuthTabsComponent, et le déclarer dans imports.
// 10. Compléter l'import de @angular/core avec inject, importer Router depuis @angular/router, et les deux services depuis core/auth.
// 11. Compléter l'import de @angular/core avec signal.
// 12. Importer firstValueFrom depuis rxjs, et le type LoginInput depuis core/auth.
// 13. Importer HttpErrorResponse depuis @angular/common/http.
// 14. Importer FormLoginComponent, et le déclarer dans imports.
import { Component } from '@angular/core';
import { Layout1Component } from '../../core/layout/layout-1-component';
import { AuthPresentationComponent } from './auth-presentation-component';
import { AuthTabsComponent } from './auth-tabs-component';

// Page de connexion : un composant routé (préfixe page-), affiché par le routeur dans <router-outlet />.
@Component({
  imports: [AuthPresentationComponent, AuthTabsComponent, Layout1Component],
  selector: 'app-page-login',
  styleUrl: './page-login-component.css',
  templateUrl: './page-login-component.html',
})
// La page relie le formulaire, l'API et la session. Les deux services ne se connaissent pas.
export class PageLoginComponent {
  // 10. Trois propriétés privées en lecture seule, obtenues avec inject() : AuthApiService, SessionService et Router.

  // 11. Signals isSubmitting (faux au départ) et errorMessage (texte ou null, null au départ).
  //     La page les modifie pendant l'envoi, et les passe au formulaire (bloc 14).

  // 12. Méthode asynchrone logIn : reçoit le LoginInput émis par le formulaire.
  //     Au début, isSubmitting passe à vrai et l'ancien message d'erreur est effacé.
  //     Appeler login() d'AuthApiService et attendre sa réponse avec firstValueFrom(), ouvrir la session avec start(), puis naviguer vers /opportunities.

  // 13. Dans logIn, entourer l'appel d'un try / catch / finally.
  //     catch : une HttpErrorResponse de statut 401 donne « E-mail ou mot de passe incorrect. », toute autre erreur « Une erreur est survenue. Réessayez plus tard. »
  //     finally : isSubmitting repasse à faux, en cas de succès comme d'échec.
}
