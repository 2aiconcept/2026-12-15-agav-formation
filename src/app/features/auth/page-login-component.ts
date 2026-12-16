// 5. Importer Layout1Component depuis core/layout, et le déclarer dans imports.
// 6. Importer AuthPresentationComponent, et le déclarer dans imports.
// 7. Importer AuthTabsComponent, et le déclarer dans imports.
import { Component } from '@angular/core';

// Page de connexion : un composant routé (préfixe page-), affiché par le routeur dans <router-outlet />.
@Component({
  imports: [],
  selector: 'app-page-login',
  styleUrl: './page-login-component.css',
  templateUrl: './page-login-component.html',
})
// Classe vide : la page assemble seulement des composants. Le formulaire viendra à l'étape 19.
export class PageLoginComponent {}
