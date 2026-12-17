// 8. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 9. Importer AuthPresentationComponent, et le déclarer dans imports.
// 10. Importer AuthTabsComponent, et le déclarer dans imports.
// 12. Compléter l'import de @angular/core avec inject, importer Router depuis @angular/router, et les deux services depuis core/auth.
// 13. Compléter l'import de @angular/core avec signal.
// 14. Importer firstValueFrom depuis rxjs, et le type RegisterInput depuis core/auth.
// 15. Importer HttpErrorResponse depuis @angular/common/http.
// 16. Importer FormRegisterComponent, et le déclarer dans imports.
import { Component } from '@angular/core';
import { Layout1Component } from '../../core/layout/layout-1-component';
import { AuthPresentationComponent } from './auth-presentation-component';
import { AuthTabsComponent } from './auth-tabs-component';

// Page d'inscription : un composant routé distinct de la connexion, avec sa propre URL.
@Component({
  imports: [AuthPresentationComponent, AuthTabsComponent, Layout1Component],
  selector: 'app-page-register',
  styleUrl: './page-register-component.css',
  templateUrl: './page-register-component.html',
})
// La page relie le formulaire, l'API et la session, comme PageLoginComponent.
export class PageRegisterComponent {
  // 12. Trois propriétés privées en lecture seule, obtenues avec inject() : AuthApiService, SessionService et Router.

  // 13. Signals isSubmitting (faux au départ) et errorMessage (texte ou null, null au départ).
  //     La page les modifie pendant l'envoi, et les passe au formulaire (bloc 16).

  // 14. Méthode asynchrone createAccount : reçoit le RegisterInput émis par le formulaire.
  //     Au début, isSubmitting passe à vrai et l'ancien message d'erreur est effacé.
  //     Appeler register() d'AuthApiService et attendre sa réponse avec firstValueFrom(), ouvrir la session avec start(), puis naviguer vers /opportunities.
  //     L'API renvoie un token dès l'inscription : pas besoin de repasser par la connexion.

  // 15. Dans createAccount, entourer l'appel d'un try / catch / finally.
  //     catch : une HttpErrorResponse de statut 400 donne « Cet e-mail est déjà utilisé. », toute autre erreur « Une erreur est survenue. Réessayez plus tard. »
  //     finally : isSubmitting repasse à faux, en cas de succès comme d'échec.
}
