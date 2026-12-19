import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ConfirmDialogService } from '../../shared/confirm-dialog-service';
import { HasUnsavedChanges, unsavedChangesGuard } from './unsaved-changes-guard';

// unsavedChangesGuard est testé seul, sans route ni vraie page : on lui donne une fausse page et une fausse boîte de dialogue,
// on l'appelle comme le routeur, puis on lit sa réponse.
describe('unsavedChangesGuard', () => {
  // Fausse boîte de dialogue : une fausse méthode confirm(), dont chaque test choisit la réponse.
  const fakeConfirmDialog = { confirm: vi.fn<ConfirmDialogService['confirm']>() } satisfies Partial<ConfirmDialogService>;

  // beforeEach : fournir la fausse boîte de dialogue à la place de ConfirmDialogService.
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: ConfirmDialogService, useValue: fakeConfirmDialog }] });
  });

  // Fonction d'aide du fichier : runGuard, qui appelle le guard dans TestBed.runInInjectionContext(), comme le routeur,
  // avec une fausse page dont hasUnsavedChanges() renvoie la valeur reçue. Les autres arguments ne sont pas lus : des objets vides suffisent.
  function runGuard(hasUnsavedChanges: boolean) {
    const page: HasUnsavedChanges = { hasUnsavedChanges: () => hasUnsavedChanges };
    return TestBed.runInInjectionContext(() =>
      unsavedChangesGuard(page, {} as ActivatedRouteSnapshot, {} as RouterStateSnapshot, {} as RouterStateSnapshot),
    );
  }

  it('OPP-05 lets the user leave when nothing is in progress', () => {
    // Préparer et agir : appeler le guard avec une page sans saisie en cours.
    const result = runGuard(false);

    // Vérifier : il renvoie true, et aucune question n'est posée.
    expect(result).toBe(true);
    expect(fakeConfirmDialog.confirm).not.toHaveBeenCalled();
  });

  it('OPP-05 asks "Quitter sans enregistrer ?" when the input is not saved', async () => {
    // Préparer : confirm() répond true.
    fakeConfirmDialog.confirm.mockResolvedValue(true);

    // Agir : appeler le guard avec une page qui a une saisie en cours, et attendre sa réponse.
    await runGuard(true);

    // Vérifier : confirm() a reçu les textes d'OPP-05 : titre « Quitter sans enregistrer ? », message « Vos modifications seront perdues. »,
    //            confirmLabel « Quitter sans enregistrer », cancelLabel « Rester sur la page », et danger à true.
    expect(fakeConfirmDialog.confirm).toHaveBeenCalledExactlyOnceWith({
      title: 'Quitter sans enregistrer ?',
      message: 'Vos modifications seront perdues.',
      confirmLabel: 'Quitter sans enregistrer',
      cancelLabel: 'Rester sur la page',
      danger: true,
    });
  });

  it.each([
    { answer: 'Quitter sans enregistrer', confirmed: true },
    { answer: 'Rester sur la page', confirmed: false },
  ])('OPP-05 follows the answer "$answer"', async ({ confirmed }) => {
    // Préparer : confirm() répond la valeur du cas, true pour quitter, false pour rester.
    fakeConfirmDialog.confirm.mockResolvedValue(confirmed);

    // Agir : appeler le guard avec une page qui a une saisie en cours.
    const result = runGuard(true);

    // Vérifier : le guard renvoie une Promise qui se résout à cette valeur.
    await expect(result).resolves.toBe(confirmed);
  });
});
