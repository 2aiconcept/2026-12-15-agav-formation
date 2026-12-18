import { OpportunityStatus } from '../../data-access/opportunities/opportunity-model';
import { StatusLabelPipe } from './status-label-pipe';

// StatusLabelPipe est testé seul, sans TestBed : on le crée avec new, puis on appelle transform().
describe('COM-01 StatusLabelPipe', () => {
  it.each<{ status: OpportunityStatus; label: string }>([
    { status: 'Prospect', label: 'Prospect' },
    { status: 'En cours', label: 'En cours' },
    { status: 'Gagne', label: 'Gagné' },
    { status: 'Perdu', label: 'Perdu' },
  ])('COM-01 shows "$label" for the status "$status"', ({ status, label }) => {
    // Préparer : créer le pipe avec new StatusLabelPipe().
    const pipe = new StatusLabelPipe();

    // Agir : appeler transform avec le statut du cas, tel que l'API l'envoie.
    const text = pipe.transform(status);

    // Vérifier : le texte vaut le libellé du cas, écrit en dur. Seul Gagne prend un accent.
    expect(text).toBe(label);
  });
});
