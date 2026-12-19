// 1. Importer input et numberAttribute, à côté de Component.
import { Component, input, numberAttribute } from '@angular/core';

// Page de modification : un composant routé, affiché par le routeur dans le <router-outlet /> du shell.
// Elle charge l'opportunité de l'adresse, affiche le formulaire prérempli, enregistre les modifications ou revient à la liste (OPP-03).
// 3. Importer TopSectionReturnComponent (shared/) et l'ajouter dans imports : l'en-tête de la page (bloc 4).
// 7. Importer Layout2Component (core/layout/) et FormOpportunityComponent, et les ajouter dans imports : les colonnes et le formulaire (bloc 8).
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

  // 5. Importer inject, rxResource (@angular/core/rxjs-interop) et OpportunityApiService.
  //    Propriété privée opportunityApi, en lecture seule, avec inject(OpportunityApiService).
  //    Propriété opportunity, en lecture seule : un rxResource avec params, qui lit id(), et stream, qui appelle opportunityApi.getById() avec cet id.
  //    Il se charge à l'ouverture, et à nouveau si l'id change. Ses états isLoading(), error() et hasValue() sont lus au bloc 6.

  // 7. Importer OpportunitiesStore. Propriété store, en lecture seule, avec inject(OpportunitiesStore) :
  //    ses listes companies et contacts sont passées au formulaire (bloc 8).

  // 9. Importer Router. Propriété privée router, en lecture seule, avec inject(Router).
  //    Méthode cancelEdit : naviguer vers /opportunities, précédé de void. Appelée quand le formulaire émet cancelled (bloc 10).

  // 11. Importer signal et le type OpportunityInput. Propriété saveError, en lecture seule : un signal<string | null>(null).
  //     Méthode saveOpportunity, async : effacer saveError ; dans un try, attendre store.update() avec id() et la saisie,
  //     puis naviguer vers /opportunities avec await ; dans le catch, remplir saveError avec « L'enregistrement a échoué. ».
}
