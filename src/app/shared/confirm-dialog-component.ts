// 1. Compléter l'import de @angular/core avec inject, et importer ConfirmDialogService.
// 2. Compléter l'import de @angular/core avec viewChild et ElementRef.
// 3. Compléter l'import de @angular/core avec afterRenderEffect.
import { afterRenderEffect, Component, ElementRef, inject, viewChild } from '@angular/core';
import { ConfirmDialogService } from './confirm-dialog-service';

// ConfirmDialogComponent : affiche la demande en cours de ConfirmDialogService dans un <dialog> natif.
// Placé une seule fois, dans app-component.html. Toutes les pages et les guards l'utilisent à travers le service.
@Component({
  imports: [],
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog-component.css',
  templateUrl: './confirm-dialog-component.html',
})
export class ConfirmDialogComponent {
  // 1. Propriété confirmDialog, en lecture seule : ConfirmDialogService, obtenu avec inject(). Publique : le template lit sa demande.
  readonly confirmDialog = inject(ConfirmDialogService);

  // 2. Propriété privée dialog, en lecture seule : viewChild.required<ElementRef<HTMLDialogElement>>('dialog').
  //    Elle donne l'élément <dialog> du template, marqué #dialog (bloc 4), pour appeler showModal() et close().
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  // 3. Propriété privée openOrClose, en lecture seule : un afterRenderEffect(), avec sa phase write. Quand confirmDialog.request()
  //    contient une demande et que le dialog n'est pas ouvert, appeler showModal() ; quand il n'y en a plus et qu'il est ouvert, close().
  //    afterRenderEffect() s'exécute après l'affichage : les boutons du @if existent, et showModal() donne le focus à « Annuler ».
  //    Avec effect(), showModal() passerait avant l'affichage des boutons, et le focus irait sur la boîte elle-même.
  private readonly openOrClose = afterRenderEffect({
    write: () => {
      const dialog = this.dialog().nativeElement;
      const hasRequest = this.confirmDialog.request() !== null;

      if (hasRequest && !dialog.open) {
        dialog.showModal();
      } else if (!hasRequest && dialog.open) {
        dialog.close();
      }
    },
  });
}
