// 1. Importer input et numberAttribute, à côté de Component.
import { Component, computed, inject, input, numberAttribute, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Layout2Component } from '../../core/layout/layout-2-component';
import { OpportunityApiService } from '../../data-access/opportunities/opportunity-api-service';
import { OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { IconComponent } from '../../shared/icon-component';
import { TopSectionReturnComponent } from '../../shared/top-section-return-component';
import { CardOpportunitySummaryComponent } from './card-opportunity-summary-component';
import { FormOpportunityComponent } from './form-opportunity-component';
import { OpportunitiesStore } from './opportunities-store';
import { HasUnsavedChanges } from './unsaved-changes-guard';

// Page de modification : un composant routé, affiché par le routeur dans le <router-outlet /> du shell.
// Elle charge l'opportunité de l'adresse, affiche le formulaire prérempli, enregistre les modifications ou revient à la liste (OPP-03).
// 3. Importer TopSectionReturnComponent (shared/) et l'ajouter dans imports : l'en-tête de la page (bloc 4).
// 7. Importer Layout2Component (core/layout/) et FormOpportunityComponent, et les ajouter dans imports : les colonnes et le formulaire (bloc 8).
// 13. Importer CardOpportunitySummaryComponent, et l'ajouter dans imports : le récapitulatif (bloc 15).
// 18. Importer IconComponent (shared/), et l'ajouter dans imports : l'icône du bandeau (bloc 18 du template).
// 19. Importer l'interface HasUnsavedChanges depuis unsaved-changes-guard, et ajouter implements HasUnsavedChanges à la classe :
//     TypeScript vérifie que la page fournit hasUnsavedChanges(), la méthode qu'appelle le guard (bloc 21).
@Component({
  imports: [TopSectionReturnComponent, Layout2Component, FormOpportunityComponent, CardOpportunitySummaryComponent, IconComponent],
  selector: 'app-page-opportunity-edit',
  styleUrl: './page-opportunity-edit-component.css',
  templateUrl: './page-opportunity-edit-component.html',
})
export class PageOpportunityEditComponent implements HasUnsavedChanges {
  // 2. id : input.required() de type number, rempli par le paramètre :id de l'URL grâce à withComponentInputBinding.
  //    L'option transform avec numberAttribute convertit le texte de l'URL en nombre. Pas encore affiché dans le template.
  readonly id = input.required({ transform: numberAttribute });

  // 5. Importer inject, rxResource (@angular/core/rxjs-interop) et OpportunityApiService.
  //    Propriété privée opportunityApi, en lecture seule, avec inject(OpportunityApiService).
  //    Propriété opportunity, en lecture seule : un rxResource avec params, qui lit id(), et stream, qui appelle opportunityApi.getById() avec cet id.
  //    Il se charge à l'ouverture, et à nouveau si l'id change. Ses états isLoading(), error() et hasValue() sont lus au bloc 6.
  private readonly opportunityApi = inject(OpportunityApiService);
  readonly opportunity = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.opportunityApi.getById(id),
  });

  // 7. Importer OpportunitiesStore. Propriété store, en lecture seule, avec inject(OpportunitiesStore) :
  //    ses listes companies et contacts sont passées au formulaire (bloc 8).
  readonly store = inject(OpportunitiesStore);

  // 9. Importer Router. Propriété privée router, en lecture seule, avec inject(Router).
  //    Méthode cancelEdit : naviguer vers /opportunities, précédé de void. Appelée quand le formulaire émet cancelled (bloc 10).
  private readonly router = inject(Router);

  cancelEdit(): void {
    void this.router.navigateByUrl('/opportunities');
  }

  // 11. Importer signal et le type OpportunityInput. Propriété saveError, en lecture seule : un signal<string | null>(null).
  //     Méthode saveOpportunity, async : effacer saveError ; dans un try, attendre store.update() avec id() et la saisie,
  //     puis naviguer vers /opportunities avec await ; dans le catch, remplir saveError avec « L'enregistrement a échoué. ».
  readonly saveError = signal<string | null>(null);

  // 13. Propriété draft, en lecture seule : un signal<OpportunityInput | undefined>(undefined), la saisie en cours.
  //     Le formulaire l'écrit par [(draft)] (bloc 14), et le récapitulatif le lit (bloc 15).
  readonly draft = signal<OpportunityInput | undefined>(undefined);

  async saveOpportunity(input: OpportunityInput): Promise<void> {
    this.saveError.set(null);
    try {
      await this.store.update(this.id(), input);
      this.isSaved.set(true);
      await this.router.navigateByUrl('/opportunities');
    } catch {
      this.saveError.set("L'enregistrement a échoué.");
    }
  }

  // 16. Compléter l'import de @angular/core avec viewChild. Propriété privée form, en lecture seule, avec viewChild()
  //     et la classe FormOpportunityComponent, sans required : le formulaire n'existe qu'une fois l'opportunité chargée.
  private readonly form = viewChild(FormOpportunityComponent);

  // 17. Compléter l'import de @angular/core avec computed. Propriété isDirty, en lecture seule : un computed qui lit
  //     form()?.isDirty(), ou false tant que le formulaire n'existe pas (?? false). Affiché au bloc 18.
  readonly isDirty = computed(() => this.form()?.isDirty() ?? false);

  // 20. Propriété privée isSaved, en lecture seule : un signal(false). Dans saveOpportunity(), juste après store.update() réussi
  //     et avant la navigation, le passer à true : la saisie est enregistrée, le guard ne doit pas poser la question (OPP-05).
  //     En cas d'échec, isSaved reste false.
  private readonly isSaved = signal(false);

  // 21. Méthode hasUnsavedChanges, qui renvoie un booléen : vrai si isDirty() est vrai et isSaved() faux. Appelée par le guard.
  hasUnsavedChanges(): boolean {
    return this.isDirty() && !this.isSaved();
  }
}
