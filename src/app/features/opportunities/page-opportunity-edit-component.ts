// 1. Importer input et numberAttribute, à côté de Component.
import { Component, input, numberAttribute } from '@angular/core';

// Page de modification : un composant routé, affiché par le routeur dans le <router-outlet /> du shell.
@Component({
  imports: [],
  selector: 'app-page-opportunity-edit',
  styleUrl: './page-opportunity-edit-component.css',
  templateUrl: './page-opportunity-edit-component.html',
})
export class PageOpportunityEditComponent {
  // 2. id : input.required() de type number, rempli par le paramètre :id de l'URL grâce à withComponentInputBinding.
  //    L'option transform avec numberAttribute convertit le texte de l'URL en nombre. Pas encore affiché dans le template.
  readonly id = input.required({ transform: numberAttribute });
}
