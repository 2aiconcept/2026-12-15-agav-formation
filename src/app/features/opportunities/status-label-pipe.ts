// 3. Importer le type OpportunityStatus depuis data-access.
import { Pipe, PipeTransform } from '@angular/core';

// 3. Constante STATUS_LABELS, non exportée : un Record<OpportunityStatus, string> qui donne le texte affiché de chaque statut.
//    Seul Gagne change : il devient « Gagné » (COM-01). La valeur envoyée à l'API reste 'Gagne'.

// Pipe statusLabel : met en forme un statut pour l'affichage. Utilisé dans un template avec {{ status | statusLabel }}.
@Pipe({
  name: 'statusLabel',
})
export class StatusLabelPipe implements PipeTransform {
  // Provisoire : le CLI génère transform(value: unknown, ...args: unknown[]). Réduit à une valeur renvoyée telle quelle, pour passer le lint.
  // 3. transform reçoit un OpportunityStatus et renvoie son texte, lu dans STATUS_LABELS.
  transform(value: string): string {
    return value;
  }
}
