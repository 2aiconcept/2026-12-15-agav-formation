// 1. Importer NavComponent, placé dans le même dossier, et le déclarer dans imports : utilisé dans le template (bloc 1).
// 2. Compléter l'import de @angular/core avec inject, importer SessionService depuis core/auth et UserConnectedComponent, à déclarer dans imports.
// 3. Importer Router depuis @angular/router.
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../auth/session-service';
import { NavComponent } from './nav-component';
import { UserConnectedComponent } from './user-connected-component';

// HeaderComponent : l'en-tête de la zone connectée. Il assemble le nom de l'application, le menu et l'utilisateur connecté.
@Component({
  imports: [NavComponent, UserConnectedComponent],
  selector: 'app-header',
  styleUrl: './header-component.css',
  templateUrl: './header-component.html',
})
// L'en-tête relie l'affichage de l'utilisateur à la session et au routeur.
export class HeaderComponent {
  // 2. Propriété privée session, en lecture seule, obtenue avec inject(), puis propriété publique user : le signal user de la session.
  //    Le template lit seulement user (bloc 2), sans accès au reste de la session.
  private readonly session = inject(SessionService);
  readonly user = this.session.user;

  // 3. Propriété privée router, en lecture seule, obtenue avec inject().
  //    Méthode asynchrone logOut : fermer la session avec logout(), puis attendre la navigation vers /login avec navigateByUrl().
  //    Cet ordre est important : session encore ouverte, guestGuard renverrait vers /opportunities.
  private readonly router = inject(Router);

  async logOut(): Promise<void> {
    this.session.logout();
    await this.router.navigateByUrl('/login');
  }
}
