// 1. Compléter l'import de @angular/core avec inject, et importer ConfirmDialogService.
// 2. Compléter l'import de @angular/core avec viewChild et ElementRef.
// 3. Compléter l'import de @angular/core avec effect.
import { Component } from '@angular/core';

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

  // 2. Propriété privée dialog, en lecture seule : viewChild.required<ElementRef<HTMLDialogElement>>('dialog').
  //    Elle donne l'élément <dialog> du template, marqué #dialog (bloc 4), pour appeler showModal() et close().

  // 3. Propriété privée openOrClose, en lecture seule : un effect(). Quand confirmDialog.request() contient une demande
  //    et que le dialog n'est pas ouvert, appeler showModal() ; quand il n'y en a plus et qu'il est ouvert, appeler close().
  //    effect() sert à cela : agir sur une API du navigateur qui ne connaît pas les signals.
}
