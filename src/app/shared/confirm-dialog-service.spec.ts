// ConfirmDialogService est testé seul, sans simulation : il n'a aucune dépendance. On lit son signal request et la Promise de confirm().
describe('ConfirmDialogService', () => {
  // beforeEach : récupérer le service avec TestBed.inject(). Il est recréé avant chaque test, sans question en cours.

  // Fonction d'aide du fichier : les options d'une question de suppression (« Supprimer l'opportunité ? », « Migration Cloud AWS »,
  // « Supprimer », « Annuler », danger à vrai), comme celles que la page de liste enverra.

  it('OPP-04 keeps the question until the user answers', () => {
    // Préparer : rien à faire, aucune question n'est en cours.
    // Agir : appeler confirm() avec les options de la fonction d'aide, sans attendre sa Promise.
    // Vérifier : request() contient le titre « Supprimer l'opportunité ? » et le message « Migration Cloud AWS ».
  });

  it.each([{ confirmed: true }, { confirmed: false }])('OPP-04 returns $confirmed to the caller and forgets the question', () => {
    // Préparer : appeler confirm() et garder sa Promise.
    // Agir : appeler answer() avec la réponse du cas.
    // Vérifier : la Promise se termine avec cette réponse, et request() vaut null.
  });

  it('OPP-04 ignores an answer when no question is asked', () => {
    // Préparer : rien à faire, aucune question n'est en cours.
    // Agir : appeler answer(true).
    // Vérifier : aucune erreur n'est levée, et request() vaut toujours null.
  });
});
