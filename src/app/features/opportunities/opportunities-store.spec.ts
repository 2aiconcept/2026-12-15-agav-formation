// OpportunitiesStore est testé tel quel, avec de fausses API fournies au TestBed. On lit seulement ses signals publics.
// Créer le store lance le chargement (onInit) : les réponses des fausses API sont donc préparées avant de l'injecter.
describe('OpportunitiesStore', () => {
  // Fausses API : trois objets avec une fausse méthode getAll créée par vi.fn(), typés avec satisfies Partial<…>.

  // beforeEach : fournir OpportunitiesStore et les trois fausses API à la place des vrais services.
  //              Par défaut, chaque fausse API répond tout de suite avec of() : deux opportunités, le client TechVision, le contact Marie Dupont.
  //              Ne pas injecter le store ici : chaque test peut changer une réponse avant.

  describe('load', () => {
    it('OPP-01 loads the three lists and builds the rows and the stats', () => {
      // Préparer : rien à changer, les réponses par défaut suffisent.
      // Agir : injecter le store, ce qui lance le chargement.
      // Vérifier : rows a deux lignes, la première avec « TechVision » et « Marie Dupont » ; stats.count vaut 2.
      // Vérifier : isLoading vaut faux et error vaut null.
    });

    it('OPP-01 shows the loading state until the API answers', () => {
      // Préparer : la fausse API des opportunités renvoie un Subject, qui ne répond que lorsque le test le décide.
      // Agir : injecter le store.
      // Vérifier : isLoading vaut vrai.
      // Agir : faire répondre le Subject avec une liste, puis le terminer.
      // Vérifier : isLoading vaut faux.
    });

    it('OPP-01 shows an error when the opportunities cannot be loaded', () => {
      // Préparer : la fausse API des opportunités échoue avec throwError().
      // Agir : injecter le store.
      // Vérifier : error vaut « Impossible de charger les opportunités. », isLoading vaut faux, et rows est vide.
    });

    it.each(['companies', 'contacts'])('OPP-01 still builds the rows when the $0 cannot be loaded', () => {
      // Préparer : la fausse API du cas, clients ou contacts, échoue avec throwError().
      // Agir : injecter le store.
      // Vérifier : rows a toujours deux lignes, error vaut null, et le nom manquant vaut « — » dans chaque ligne.
    });

    it('OPP-01 loads again after an error', () => {
      // Préparer : la fausse API des opportunités échoue au premier appel, puis répond avec une opportunité au second.
      // Agir : injecter le store, ce qui produit l'erreur, puis appeler load() une seconde fois.
      // Vérifier : error vaut de nouveau null, et rows a une ligne : load() fonctionne toujours après une erreur.
    });
  });
});
