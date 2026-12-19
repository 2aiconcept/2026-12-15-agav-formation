// 1. Compléter l'import de @angular/core avec signal.
import { Service, signal } from '@angular/core';

// 1. Interface ConfirmOptions, exportée : ce que la page fournit pour poser sa question.
//    title, message, confirmLabel et cancelLabel (textes), et danger (booléen facultatif) : vrai pour un bouton de confirmation rouge.
export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
}

// 2. Interface ConfirmRequest, non exportée : une demande en cours. Les champs de ConfirmOptions,
//    plus resolve, une fonction qui reçoit la réponse (booléen) et ne renvoie rien. C'est elle qui terminera la Promise.
interface ConfirmRequest extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

// ConfirmDialogService : pose une question à l'utilisateur et renvoie sa réponse. Il ne connaît rien des opportunités.
// @Service() : une seule instance, partagée par les pages, les guards et la boîte de dialogue.
@Service()
export class ConfirmDialogService {
  // 3. Propriété privée requestState, en lecture seule : un signal qui contient la demande en cours, ou null quand il n'y en a pas.
  //    Propriété publique request : le même signal avec asReadonly(). La boîte de dialogue le lit pour s'ouvrir et s'afficher.
  private readonly requestState = signal<ConfirmRequest | null>(null);
  readonly request = this.requestState.asReadonly();

  // 4. Méthode confirm : reçoit des ConfirmOptions et renvoie une Promise<boolean>.
  //    new Promise reçoit resolve : ranger les options et ce resolve dans requestState. La Promise reste en attente jusqu'à la réponse.
  confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => this.requestState.set({ ...options, resolve }));
  }

  // 5. Méthode answer : reçoit la réponse (booléen). Appeler le resolve de la demande en cours, puis remettre requestState à null.
  //    Appelée par la boîte de dialogue, au clic sur un bouton ou à la touche Échap.
  answer(confirmed: boolean): void {
    this.requestState()?.resolve(confirmed);
    this.requestState.set(null);
  }
}
