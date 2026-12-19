import { Component } from '@angular/core';
import { Layout2Component } from '../../core/layout/layout-2-component';
import { TopSectionReturnComponent } from '../../shared/top-section-return-component';

// Page de création : un composant routé, affiché par le routeur dans le <router-outlet /> du shell.
// Pour l'instant, elle assemble la mise en page : l'en-tête, puis deux colonnes. Le formulaire arrive à l'étape 37.
// 1. Ajouter TopSectionReturnComponent (shared/) dans imports : l'en-tête de la page (bloc 2).
// 3. Ajouter Layout2Component (core/layout/) dans imports : les deux colonnes de la page (bloc 4).
@Component({
  imports: [TopSectionReturnComponent, Layout2Component],
  selector: 'app-page-opportunity-create',
  styleUrl: './page-opportunity-create-component.css',
  templateUrl: './page-opportunity-create-component.html',
})
// Classe vide : la page n'a pas encore de logique. Le texte de l'encadré « À savoir » est fixe, écrit dans le template.
export class PageOpportunityCreateComponent {}
