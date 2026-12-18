import { createOpportunity } from '../../../testing/opportunity-factory';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { computeStats } from './compute-stats-util';

// computeStats est une fonction pure : on l'appelle avec des opportunités créées par createOpportunity(), puis on lit le résultat.
// Les valeurs attendues sont écrites en dur, jamais recalculées avec filter() ou reduce() : le test répéterait les erreurs du code.
describe('OPP-01 computeStats', () => {
  // Fonction d'aide du fichier : quatre opportunités, une Prospect à 85 000, deux En cours à 120 000 et 35 000, une Gagne à 20 000.
  //                              Aucune n'est Perdu.
  function createFourOpportunities(): Opportunity[] {
    return [
      createOpportunity({ id: 1, statut: 'Prospect', montant: 85000 }),
      createOpportunity({ id: 2, statut: 'En cours', montant: 120000 }),
      createOpportunity({ id: 3, statut: 'En cours', montant: 35000 }),
      createOpportunity({ id: 4, statut: 'Gagne', montant: 20000 }),
    ];
  }

  it('OPP-01 counts and adds up all opportunities', () => {
    // Préparer : les quatre opportunités de la fonction d'aide.
    // Agir : appeler computeStats.
    const stats = computeStats(createFourOpportunities());

    // Vérifier : count vaut 4 et total vaut 260000.
    expect(stats.count).toBe(4);
    expect(stats.total).toBe(260000);
  });

  it('OPP-01 counts and adds up the opportunities of each status', () => {
    // Préparer : les quatre opportunités.
    // Agir : appeler computeStats.
    const stats = computeStats(createFourOpportunities());

    // Vérifier : Prospect a 1 opportunité et 85000, En cours 2 et 155000, Gagne 1 et 20000, Perdu 0 et 0.
    expect(stats.byStatus.Prospect).toMatchObject({ count: 1, total: 85000 });
    expect(stats.byStatus['En cours']).toMatchObject({ count: 2, total: 155000 });
    expect(stats.byStatus.Gagne).toMatchObject({ count: 1, total: 20000 });
    expect(stats.byStatus.Perdu).toMatchObject({ count: 0, total: 0 });
  });

  it('OPP-01 computes the share of each status in the number of opportunities', () => {
    // Préparer : les quatre opportunités.
    // Agir : appeler computeStats.
    const stats = computeStats(createFourOpportunities());

    // Vérifier : la part vaut 25 pour Prospect, 50 pour En cours, 25 pour Gagne et 0 pour Perdu.
    expect(stats.byStatus.Prospect.share).toBe(25);
    expect(stats.byStatus['En cours'].share).toBe(50);
    expect(stats.byStatus.Gagne.share).toBe(25);
    expect(stats.byStatus.Perdu.share).toBe(0);
  });

  it('OPP-01 keeps the exact share when it is not a round number', () => {
    // Préparer : trois opportunités, une de chaque statut parmi Prospect, En cours et Gagne.
    const opportunities = [
      createOpportunity({ id: 1, statut: 'Prospect' }),
      createOpportunity({ id: 2, statut: 'En cours' }),
      createOpportunity({ id: 3, statut: 'Gagne' }),
    ];

    // Agir : appeler computeStats.
    const stats = computeStats(opportunities);

    // Vérifier : la part de Prospect est proche de 33,33 à deux décimales près, avec toBeCloseTo : elle n'est pas arrondie à 33.
    expect(stats.byStatus.Prospect.share).toBeCloseTo(33.33, 2);
  });

  it('OPP-01 returns the four statuses at zero when there is no opportunity', () => {
    // Préparer : aucune opportunité.
    // Agir : appeler computeStats.
    const stats = computeStats([]);

    // Vérifier : count et total valent 0, et les quatre statuts sont présents avec count, total et share à 0. Aucun NaN.
    const empty = { count: 0, total: 0, share: 0 };
    expect(stats).toEqual({
      count: 0,
      total: 0,
      byStatus: { Prospect: empty, 'En cours': empty, Gagne: empty, Perdu: empty },
    });
  });
});
