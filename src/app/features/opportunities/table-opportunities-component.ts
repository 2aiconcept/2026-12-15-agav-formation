// 1. Compléter l'import de @angular/core avec input, et importer le type OpportunityRow.
// 2. Importer STATUS_CLASSES et StatusLabelPipe, et déclarer le pipe dans imports.
// 3. Importer CurrencyPipe depuis @angular/common, et le déclarer dans imports.
// 4. Importer RouterLink depuis @angular/router et IconComponent depuis shared, et les déclarer dans imports.
// 5. Compléter l'import de @angular/core avec output.
import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon-component';
import { OpportunityRow } from './opportunities-view-model';
import { STATUS_CLASSES } from './status-classes-util';
import { StatusLabelPipe } from './status-label-pipe';

// TableOpportunitiesComponent : le tableau des opportunités (OPP-01). Composant de présentation : il reçoit les lignes et n'injecte rien.
// Les noms du client et du contact sont déjà trouvés par formatRows(), dans le store.
@Component({
  imports: [CurrencyPipe, IconComponent, RouterLink, StatusLabelPipe],
  selector: 'app-table-opportunities',
  styleUrl: './table-opportunities-component.css',
  templateUrl: './table-opportunities-component.html',
})
export class TableOpportunitiesComponent {
  // 1. Input rows, en lecture seule, avec input.required<OpportunityRow[]>() : la page fournit store.rows(). Parcouru par @for (bloc 1).
  readonly rows = input.required<OpportunityRow[]>();

  // 2. Propriété statusClasses, en lecture seule : STATUS_CLASSES, pour la pastille de statut (bloc 2).
  readonly statusClasses = STATUS_CLASSES;

  // 5. Output remove, en lecture seule, de type OpportunityRow : il signale le clic sur « Supprimer », avec la ligne concernée.
  //    Le tableau ne supprime rien : c'est la page qui demande confirmation, puis appelle le store (OPP-04).
  readonly remove = output<OpportunityRow>();
}
