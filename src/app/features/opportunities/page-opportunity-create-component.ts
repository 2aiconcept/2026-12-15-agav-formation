import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Layout2Component } from '../../core/layout/layout-2-component';
import { OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { IconComponent } from '../../shared/icon-component';
import { TopSectionReturnComponent } from '../../shared/top-section-return-component';
import { FormOpportunityComponent } from './form-opportunity-component';
import { OpportunitiesStore } from './opportunities-store';
import { HasUnsavedChanges } from './unsaved-changes-guard';

// Page de création : un composant routé, affiché par le routeur dans le <router-outlet /> du shell.
// Elle assemble l'en-tête, le formulaire et l'encadré « À savoir ». L'enregistrement arrive à l'étape 39.
// 1. Ajouter TopSectionReturnComponent (shared/) dans imports : l'en-tête de la page (bloc 2).
// 3. Ajouter Layout2Component (core/layout/) dans imports : les deux colonnes de la page (bloc 4).
// 5. Ajouter FormOpportunityComponent dans imports : le formulaire de la page (bloc 6).
// 18. Importer IconComponent (shared/), et l'ajouter dans imports : l'icône du bandeau (bloc 18 du template).
// 19. Importer l'interface HasUnsavedChanges depuis unsaved-changes-guard, et ajouter implements HasUnsavedChanges à la classe :
//     TypeScript vérifie que la page fournit hasUnsavedChanges(), la méthode qu'appelle le guard (bloc 21).
@Component({
  imports: [TopSectionReturnComponent, Layout2Component, FormOpportunityComponent, IconComponent],
  selector: 'app-page-opportunity-create',
  styleUrl: './page-opportunity-create-component.css',
  templateUrl: './page-opportunity-create-component.html',
})
export class PageOpportunityCreateComponent implements HasUnsavedChanges {
  // 7. Importer inject depuis @angular/core et Router depuis @angular/router.
  //    Propriété privée router, en lecture seule, avec inject(Router) : la page décide où aller.
  private readonly router = inject(Router);

  // 10. Importer OpportunitiesStore.
  //     Propriété store, en lecture seule, avec inject(OpportunitiesStore) : le store de la feature, fourni par la route.
  //     Ses listes companies et contacts sont passées au formulaire (bloc 11). Publique : le template la lit.
  readonly store = inject(OpportunitiesStore);

  // 12. Compléter l'import de @angular/core avec signal.
  //     Propriété saveError, en lecture seule : un signal<string | null>(null), le message d'un enregistrement raté. Affiché au bloc 15.
  readonly saveError = signal<string | null>(null);

  // 13. Importer le type OpportunityInput depuis data-access.
  //     Méthode saveOpportunity, async, qui reçoit l'OpportunityInput émis par le formulaire :
  //     effacer saveError, puis dans un try, attendre store.add(input) et naviguer vers /opportunities avec await navigateByUrl() ;
  //     dans le catch, remplir saveError avec « L'enregistrement a échoué. ». La page ne navigue pas : la saisie reste dans le formulaire.
  async saveOpportunity(input: OpportunityInput): Promise<void> {
    this.saveError.set(null);
    try {
      await this.store.add(input);
      this.isSaved.set(true);
      await this.router.navigateByUrl('/opportunities');
    } catch {
      this.saveError.set("L'enregistrement a échoué.");
    }
  }

  // 8. Méthode cancelCreation : naviguer vers /opportunities avec navigateByUrl(), précédé de void, car la Promise n'est pas attendue.
  //    Appelée quand le formulaire émet cancelled (bloc 9).
  cancelCreation(): void {
    void this.router.navigateByUrl('/opportunities');
  }

  // 16. Compléter l'import de @angular/core avec viewChild. Propriété privée form, en lecture seule, avec viewChild()
  //     et la classe FormOpportunityComponent, sans required : le formulaire n'apparaît qu'une fois les listes du store chargées.
  private readonly form = viewChild(FormOpportunityComponent);

  // 17. Compléter l'import de @angular/core avec computed. Propriété isDirty, en lecture seule : un computed qui lit
  //     form()?.isDirty(), ou false tant que le formulaire n'existe pas (?? false). Affiché au bloc 18, lu par le guard.
  readonly isDirty = computed(() => this.form()?.isDirty() ?? false);

  // 20. Propriété privée isSaved, en lecture seule : un signal(false). Dans saveOpportunity(), juste après store.add() réussi
  //     et avant la navigation, le passer à true : la saisie est enregistrée, le guard ne doit pas poser la question (OPP-05).
  //     En cas d'échec, isSaved reste false.
  private readonly isSaved = signal(false);

  // 21. Méthode hasUnsavedChanges, qui renvoie un booléen : vrai si isDirty() est vrai et isSaved() faux. Appelée par le guard.
  hasUnsavedChanges(): boolean {
    return this.isDirty() && !this.isSaved();
  }
}
