// 8. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 9. Importer AuthPresentationComponent, et le déclarer dans imports.
// 10. Importer AuthTabsComponent, et le déclarer dans imports.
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
// Classe vide : la page assemble seulement des composants. Le formulaire viendra à l'étape 20.
export class PageRegisterComponent {}
