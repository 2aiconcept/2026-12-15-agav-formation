// 3. Importer le type OpportunityStatus depuis data-access.
import { Pipe, PipeTransform } from '@angular/core';
import { OpportunityStatus } from '../../data-access/opportunities/opportunity-model';

// 3. Constante STATUS_LABELS, non exportée : un Record<OpportunityStatus, string> qui donne le texte affiché de chaque statut.
//    Seul Gagne change : il devient « Gagné » (COM-01). La valeur envoyée à l'API reste 'Gagne'.
const STATUS_LABELS: Record<OpportunityStatus, string> = {
  Prospect: 'Prospect',
  'En cours': 'En cours',
  Gagne: 'Gagné',
  Perdu: 'Perdu',
};

// Pipe statusLabel : met en forme un statut pour l'affichage. Utilisé dans un template avec {{ status | statusLabel }}.
@Pipe({
  name: 'statusLabel',
})
export class StatusLabelPipe implements PipeTransform {
  // 3. transform reçoit un OpportunityStatus et renvoie son texte, lu dans STATUS_LABELS.
  transform(value: OpportunityStatus): string {
    return STATUS_LABELS[value];
  }
}
