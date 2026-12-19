// 1. Importer Locator et Page depuis @playwright/test.
import { Locator, Page } from '@playwright/test';

// ConfirmDialogPage : la boîte de dialogue de confirmation, commune à toute l'application.
// Elle sert à la suppression (OPP-04), et servira à la sortie d'un formulaire modifié (OPP-05).
export class ConfirmDialogPage {
  // 1. Locator dialog, initialisé dans le constructeur : rôle dialog, sans nom, car ses textes changent selon la question posée.
  //    Une boîte fermée n'est pas visible pour les lecteurs d'écran : ce locator ne trouve que la boîte ouverte.
  readonly dialog: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog');
  }

  // 2. Action choose : cliquer sur le bouton de la boîte dont le nom est exactement le libellé reçu (exact: true).
  //    On cherche dans la boîte, car la page a d'autres boutons dont le nom commence par « Supprimer ».
  async choose(label: string): Promise<void> {
    await this.dialog.getByRole('button', { name: label, exact: true }).click();
  }
}
