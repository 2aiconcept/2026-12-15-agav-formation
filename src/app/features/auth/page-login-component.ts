// 5. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 6. Importer AuthPresentationComponent, et le déclarer dans imports.
// 7. Importer AuthTabsComponent, et le déclarer dans imports.
// 10. Compléter l'import de @angular/core avec inject, importer Router depuis @angular/router, et les deux services depuis core/auth.
// 11. Compléter l'import de @angular/core avec signal.
// 12. Importer firstValueFrom depuis rxjs, et le type LoginInput depuis core/auth.
// 13. Importer HttpErrorResponse depuis @angular/common/http.
// 14. Importer FormLoginComponent, et le déclarer dans imports.
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApiService } from '../../core/auth/auth-api-service';
import { LoginInput } from '../../core/auth/auth-model';
import { SessionService } from '../../core/auth/session-service';
import { Layout1Component } from '../../core/layout/layout-1-component';
import { AuthPresentationComponent } from './auth-presentation-component';
import { AuthTabsComponent } from './auth-tabs-component';
import { FormLoginComponent } from './form-login-component';

// Page de connexion : un composant routé (préfixe page-), affiché par le routeur dans <router-outlet />.
@Component({
  imports: [AuthPresentationComponent, AuthTabsComponent, FormLoginComponent, Layout1Component],
  selector: 'app-page-login',
  styleUrl: './page-login-component.css',
  templateUrl: './page-login-component.html',
})
// La page relie le formulaire, l'API et la session. Les deux services ne se connaissent pas.
export class PageLoginComponent {
  // 10. Trois propriétés privées en lecture seule, obtenues avec inject() : AuthApiService, SessionService et Router.
  private readonly authApi = inject(AuthApiService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  // 11. Signals isSubmitting (faux au départ) et errorMessage (texte ou null, null au départ).
  //     La page les modifie pendant l'envoi, et les passe au formulaire (bloc 14).
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // 12. Méthode asynchrone logIn : reçoit le LoginInput émis par le formulaire.
  //     Au début, isSubmitting passe à vrai et l'ancien message d'erreur est effacé.
  //     Appeler login() d'AuthApiService et attendre sa réponse avec firstValueFrom(), ouvrir la session avec start(), puis naviguer vers /opportunities.
  async logIn(credentials: LoginInput): Promise<void> {
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    // 13. Dans logIn, entourer l'appel d'un try / catch / finally.
    //     catch : une HttpErrorResponse de statut 401 donne « E-mail ou mot de passe incorrect. », toute autre erreur « Une erreur est survenue. Réessayez plus tard. »
    //     finally : isSubmitting repasse à faux, en cas de succès comme d'échec.
    try {
      const { token, user } = await firstValueFrom(this.authApi.login(credentials));
      this.session.start(token, user);
      await this.router.navigateByUrl('/opportunities');
    } catch (error) {
      const isUnauthorized = error instanceof HttpErrorResponse && error.status === 401;
      this.errorMessage.set(
        isUnauthorized
          ? 'E-mail ou mot de passe incorrect.'
          : 'Une erreur est survenue. Réessayez plus tard.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
