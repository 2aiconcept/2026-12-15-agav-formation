// 4. Compléter l'import de @angular/core avec input, et importer le type OpportunitiesStats.
// 5. Importer OPPORTUNITY_STATUS depuis data-access.
// 6. Importer StatusLabelPipe, et le déclarer dans imports.
// 7. Importer STATUS_CLASSES depuis status-classes-util.
// 8. Importer CurrencyPipe depuis @angular/common, et le déclarer dans imports.
// 9. Compléter l'import de status-classes-util avec STATUS_BAR_CLASSES.
import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { OPPORTUNITY_STATUS } from '../../data-access/opportunities/opportunity-model';
import { OpportunitiesStats } from './opportunities-view-model';
import { STATUS_BAR_CLASSES, STATUS_CLASSES } from './status-classes-util';
import { StatusLabelPipe } from './status-label-pipe';

// CardStatusStatsComponent : les quatre cartes par statut (OPP-01). Composant de présentation : il reçoit les chiffres et n'injecte rien.
@Component({
  imports: [CurrencyPipe, StatusLabelPipe],
  selector: 'app-card-status-stats',
  styleUrl: './card-status-stats-component.css',
  templateUrl: './card-status-stats-component.html',
})
export class CardStatusStatsComponent {
  // 4. Input stats, en lecture seule, avec input.required<OpportunitiesStats>() : la page fournit store.stats().
  readonly stats = input.required<OpportunitiesStats>();

  // 5. Propriété statuses, en lecture seule : les quatre valeurs de OPPORTUNITY_STATUS, lues avec Object.values().
  //    Elles donnent l'ordre des cartes : Prospect, En cours, Gagne, Perdu. Parcourues par @for (bloc 5).
  readonly statuses = Object.values(OPPORTUNITY_STATUS);

  // 7. Propriété statusClasses, en lecture seule : STATUS_CLASSES, pour que le template puisse le lire (bloc 7).
  readonly statusClasses = STATUS_CLASSES;

  // 9. Propriété barClasses, en lecture seule : STATUS_BAR_CLASSES, pour la barre (bloc 9).
  readonly barClasses = STATUS_BAR_CLASSES;
}
