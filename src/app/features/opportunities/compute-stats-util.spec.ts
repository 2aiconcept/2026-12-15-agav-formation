// computeStats est une fonction pure : on l'appelle avec des opportunités créées par createOpportunity(), puis on lit le résultat.
// Les valeurs attendues sont écrites en dur, jamais recalculées avec filter() ou reduce() : le test répéterait les erreurs du code.
describe('OPP-01 computeStats', () => {
  // Fonction d'aide du fichier : quatre opportunités, une Prospect à 85 000, deux En cours à 120 000 et 35 000, une Gagne à 20 000.
  //                              Aucune n'est Perdu.

  it('OPP-01 counts and adds up all opportunities', () => {
    // Préparer : les quatre opportunités de la fonction d'aide.
    // Agir : appeler computeStats.
    // Vérifier : count vaut 4 et total vaut 260000.
  });

  it('OPP-01 counts and adds up the opportunities of each status', () => {
    // Préparer : les quatre opportunités.
    // Agir : appeler computeStats.
    // Vérifier : Prospect a 1 opportunité et 85000, En cours 2 et 155000, Gagne 1 et 20000, Perdu 0 et 0.
  });

  it('OPP-01 computes the share of each status in the number of opportunities', () => {
    // Préparer : les quatre opportunités.
    // Agir : appeler computeStats.
    // Vérifier : la part vaut 25 pour Prospect, 50 pour En cours, 25 pour Gagne et 0 pour Perdu.
  });

  it('OPP-01 keeps the exact share when it is not a round number', () => {
    // Préparer : trois opportunités, une de chaque statut parmi Prospect, En cours et Gagne.
    // Agir : appeler computeStats.
    // Vérifier : la part de Prospect est proche de 33,33 à deux décimales près, avec toBeCloseTo : elle n'est pas arrondie à 33.
  });

  it('OPP-01 returns the four statuses at zero when there is no opportunity', () => {
    // Préparer : aucune opportunité.
    // Agir : appeler computeStats.
    // Vérifier : count et total valent 0, et les quatre statuts sont présents avec count, total et share à 0. Aucun NaN.
  });
});
