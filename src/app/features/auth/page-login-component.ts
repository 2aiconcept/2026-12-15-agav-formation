// 5. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 6. Importer AuthPresentationComponent, et le déclarer dans imports.
// 7. Importer AuthTabsComponent, et le déclarer dans imports.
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
// Classe vide : la page assemble seulement des composants. Le formulaire viendra à l'étape 19.
export class PageLoginComponent {}
