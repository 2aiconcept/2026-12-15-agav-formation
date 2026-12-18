// 1. Compléter l'import de @angular/core avec input, et importer le type OpportunityRow.
// 2. Importer STATUS_CLASSES et StatusLabelPipe, et déclarer le pipe dans imports.
// 3. Importer CurrencyPipe depuis @angular/common, et le déclarer dans imports.
// 4. Importer RouterLink depuis @angular/router et IconComponent depuis shared, et les déclarer dans imports.
import { Component } from '@angular/core';

// TableOpportunitiesComponent : le tableau des opportunités (OPP-01). Composant de présentation : il reçoit les lignes et n'injecte rien.
// Les noms du client et du contact sont déjà trouvés par formatRows(), dans le store.
@Component({
  imports: [],
  selector: 'app-table-opportunities',
  styleUrl: './table-opportunities-component.css',
  templateUrl: './table-opportunities-component.html',
})
export class TableOpportunitiesComponent {
  // 1. Input rows, en lecture seule, avec input.required<OpportunityRow[]>() : la page fournit store.rows(). Parcouru par @for (bloc 1).

  // 2. Propriété statusClasses, en lecture seule : STATUS_CLASSES, pour la pastille de statut (bloc 2).
}
