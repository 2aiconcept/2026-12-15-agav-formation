import { TestBed } from '@angular/core/testing';
import { ConfirmDialogService, ConfirmOptions } from './confirm-dialog-service';

// ConfirmDialogService est testé seul, sans simulation : il n'a aucune dépendance. On lit son signal request et la Promise de confirm().
describe('ConfirmDialogService', () => {
  let service: ConfirmDialogService;

  // beforeEach : récupérer le service avec TestBed.inject(). Il est recréé avant chaque test, sans question en cours.
  beforeEach(() => {
    service = TestBed.inject(ConfirmDialogService);
  });

  // Fonction d'aide du fichier : les options d'une question de suppression (« Supprimer l'opportunité ? », « Migration Cloud AWS »,
  // « Supprimer », « Annuler », danger à vrai), comme celles que la page de liste enverra.
  function createDeleteQuestion(): ConfirmOptions {
    return {
      title: "Supprimer l'opportunité ?",
      message: 'Migration Cloud AWS',
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      danger: true,
    };
  }

  it('OPP-04 keeps the question until the user answers', () => {
    // Préparer : rien à faire, aucune question n'est en cours.
    // Agir : appeler confirm() avec les options de la fonction d'aide, sans attendre sa Promise.
    void service.confirm(createDeleteQuestion());

    // Vérifier : request() contient le titre « Supprimer l'opportunité ? » et le message « Migration Cloud AWS ».
    expect(service.request()).toMatchObject({ title: "Supprimer l'opportunité ?", message: 'Migration Cloud AWS' });
  });

  it.each([{ confirmed: true }, { confirmed: false }])('OPP-04 returns $confirmed to the caller and forgets the question', async ({ confirmed }) => {
    // Préparer : appeler confirm() et garder sa Promise.
    const answer = service.confirm(createDeleteQuestion());

    // Agir : appeler answer() avec la réponse du cas.
    service.answer(confirmed);

    // Vérifier : la Promise se termine avec cette réponse, et request() vaut null.
    await expect(answer).resolves.toBe(confirmed);
    expect(service.request()).toBeNull();
  });

  it('OPP-04 ignores an answer when no question is asked', () => {
    // Préparer : rien à faire, aucune question n'est en cours.
    // Agir et vérifier : appeler answer(true) ne lève aucune erreur.
    expect(() => service.answer(true)).not.toThrow();

    // Vérifier : request() vaut toujours null.
    expect(service.request()).toBeNull();
  });
});
