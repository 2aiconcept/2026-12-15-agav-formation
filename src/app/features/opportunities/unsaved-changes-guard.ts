import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmDialogService } from '../../shared/confirm-dialog-service';

// unsavedChangesGuard : avant de quitter la création ou la modification, demande confirmation si la saisie n'est pas enregistrée (OPP-05).
// Il est dans features/opportunities/ : il dépend des pages de la feature. authGuard, qui protège toute l'application, est dans core/.
// Le CLI génère quatre paramètres, component, currentRoute, currentState et nextState. Ils sont retirés : seul component servira (bloc 2).

// 1. Interface HasUnsavedChanges, exportée : une seule méthode, hasUnsavedChanges(), qui renvoie un booléen.
//    Le guard ne connaît que cette interface, pas les pages : il sert à la création et à la modification, et servirait au TP Contacts.
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

// 2. Remplacer unknown par HasUnsavedChanges dans le type CanDeactivateFn, et recevoir le paramètre component : la page qu'on quitte.
// 3. Importer inject et ConfirmDialogService (shared/). Renvoyer true si component.hasUnsavedChanges() est faux : on quitte sans question.
//    Sinon, renvoyer la Promise de confirm() avec les textes d'OPP-05 : titre « Quitter sans enregistrer ? »,
//    message « Vos modifications seront perdues. », confirmLabel « Quitter sans enregistrer », cancelLabel « Rester sur la page »,
//    et danger à true. Le router attend la réponse : true quitte la page, false y reste.
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() ||
  inject(ConfirmDialogService).confirm({
    title: 'Quitter sans enregistrer ?',
    message: 'Vos modifications seront perdues.',
    confirmLabel: 'Quitter sans enregistrer',
    cancelLabel: 'Rester sur la page',
    danger: true,
  });
