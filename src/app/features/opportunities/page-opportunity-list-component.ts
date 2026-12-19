// 1. Compléter l'import de @angular/core avec inject, et importer OpportunitiesStore.
// 2. Compléter l'import de @angular/core avec computed.
// 3. Importer TopSectionTitleComponent depuis shared, et le déclarer dans imports.
// 4. Importer CurrencyPipe depuis @angular/common, et le déclarer dans imports.
// 5. Importer RouterLink depuis @angular/router et IconComponent depuis shared, et les déclarer dans imports.
// 7. Importer CardStatusStatsComponent, et le déclarer dans imports.
// 8. Importer TableOpportunitiesComponent, et le déclarer dans imports.
// 9. Importer ConfirmDialogService depuis shared.
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmDialogService } from '../../shared/confirm-dialog-service';
import { IconComponent } from '../../shared/icon-component';
import { TopSectionTitleComponent } from '../../shared/top-section-title-component';
import { CardStatusStatsComponent } from './card-status-stats-component';
import { OpportunityRow } from './opportunities-view-model';
import { TableOpportunitiesComponent } from './table-opportunities-component';
import { OpportunitiesStore } from './opportunities-store';

// Page liste : une page intelligente. Elle lit le store et passe les données à l'affichage (OPP-01).
@Component({
  imports: [CardStatusStatsComponent, CurrencyPipe, IconComponent, RouterLink, TableOpportunitiesComponent, TopSectionTitleComponent],
  selector: 'app-page-opportunity-list',
  styleUrl: './page-opportunity-list-component.css',
  templateUrl: './page-opportunity-list-component.html',
})
export class PageOpportunityListComponent {
  // 1. Propriété store, en lecture seule, obtenue avec inject(OpportunitiesStore). Publique : le template lit ses signals.
  //    L'injecter crée le store, fourni par la route de la feature, et lance le chargement.
  readonly store = inject(OpportunitiesStore);

  // 2. Propriété countLabel, en lecture seule : un computed qui renvoie le nombre d'opportunités suivi du mot,
  //    au singulier pour 0 et 1, au pluriel au-delà : « 1 opportunité », « 4 opportunités ». Affiché dans le résumé (bloc 4).
  readonly countLabel = computed(() => {
    const count = this.store.stats().count;
    return `${count} ${count <= 1 ? 'opportunité' : 'opportunités'}`;
  });

  // 9. Propriété privée confirmDialog, en lecture seule : ConfirmDialogService, obtenu avec inject().
  private readonly confirmDialog = inject(ConfirmDialogService);

  // 10. Méthode asynchrone confirmDelete : reçoit une OpportunityRow. Attendre la réponse de confirmDialog.confirm(), avec le titre
  //     « Supprimer l'opportunité ? », le titre de la ligne en message, « Supprimer », « Annuler » et danger à vrai (OPP-04).
  //     Si l'utilisateur confirme, appeler store.remove() avec l'id de la ligne. Sinon, rien ne change.
  async confirmDelete(row: OpportunityRow): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: "Supprimer l'opportunité ?",
      message: row.title,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      danger: true,
    });

    if (confirmed) {
      this.store.remove(row.id);
    }
  }
}
