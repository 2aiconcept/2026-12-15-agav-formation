// ConfirmDialogComponent est testé avec le vrai ConfirmDialogService : le test pose une question comme le fera une page,
// puis lit la boîte et clique. showModal() et close() sont simulés par test-setup.ts : on lit la propriété open du <dialog>.
describe('ConfirmDialogComponent', () => {
  // beforeEach : créer le composant avec TestBed.createComponent, récupérer le service avec TestBed.inject(),
  //              puis attendre le premier affichage avec whenStable().

  // Fonctions d'aide du fichier : poser une question avec confirm(), avec danger à vrai par défaut, puis attendre whenStable()
  // et renvoyer la Promise de la réponse ; retrouver le <dialog> ; retrouver un bouton par son texte.

  it('OPP-04 opens the dialog with the question', () => {
    // Préparer : rien à faire, la boîte est fermée.
    // Agir : poser la question « Supprimer l'opportunité ? », avec le message « Migration Cloud AWS ».
    // Vérifier : le <dialog> est ouvert, et affiche le titre, le message, et les boutons « Annuler » et « Supprimer ».
  });

  it.each([
    { button: 'Supprimer', answer: true },
    { button: 'Annuler', answer: false },
  ])('OPP-04 answers $answer when the user clicks "$button"', () => {
    // Préparer : poser la question, et garder sa Promise.
    // Agir : cliquer sur le bouton du cas, puis attendre whenStable().
    // Vérifier : la Promise se termine avec la réponse du cas, et le <dialog> est fermé.
  });

  it('OPP-05 answers false when the user presses Escape', () => {
    // Préparer : poser la question, et garder sa Promise.
    // Agir : envoyer au <dialog> l'événement cancel, comme le navigateur à la touche Échap.
    // Vérifier : la Promise se termine avec false.
  });

  it.each([
    { danger: true, color: 'red', expectedClass: 'btn-danger' },
    { danger: false, color: 'blue', expectedClass: 'btn-primary' },
  ])('OPP-04 shows a $color confirm button when danger is $danger', () => {
    // Préparer et agir : poser la question, avec danger à la valeur du cas.
    // Vérifier : le bouton « Supprimer » a la classe du cas. La classe est lue ici, car la couleur est le comportement demandé par OPP-04.
  });
});
