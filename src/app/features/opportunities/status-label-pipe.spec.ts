// StatusLabelPipe est testé seul, sans TestBed : on le crée avec new, puis on appelle transform().
describe('COM-01 StatusLabelPipe', () => {
  it.each([
    { status: 'Prospect', label: 'Prospect' },
    { status: 'En cours', label: 'En cours' },
    { status: 'Gagne', label: 'Gagné' },
    { status: 'Perdu', label: 'Perdu' },
  ])('COM-01 shows "$label" for the status "$status"', () => {
    // Préparer : créer le pipe avec new StatusLabelPipe().
    // Agir : appeler transform avec le statut du cas, tel que l'API l'envoie.
    // Vérifier : le texte vaut le libellé du cas, écrit en dur. Seul Gagne prend un accent.
  });
});
