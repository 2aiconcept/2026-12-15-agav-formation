// PageOpportunityListComponent est testée avec le vrai store, ses vrais composants enfants et le vrai routeur. Seule l'API est remplacée.
// Le test ouvre /opportunities avec RouterTestingHarness, comme dans l'application, puis lit l'écran.
describe('PageOpportunityListComponent', () => {
  // 4. Fausses API : créées par createOpportunityApiFakes().

  // 5. beforeEach : fournir au TestBed les fausses API et le routeur, avec une route opportunities qui affiche la page
  //    et fournit OpportunitiesStore, comme opportunities.routes.ts, et une route opportunities/new vers un composant vide.
  //    Par défaut, les fausses API répondent tout de suite : quatre opportunités, le client TechVision, le contact Marie Dupont.

  // 6. Fonction d'aide : ouvrir /opportunities avec RouterTestingHarness.create() et navigateByUrl(), puis renvoyer l'élément affiché.
  //    Chaque test prépare d'abord les réponses, puis appelle cette fonction : ouvrir la page lance le chargement.

  describe('when the opportunities are loaded', () => {
    it('OPP-01 shows the title and the link to create an opportunity', () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      // Vérifier : le titre de niveau 1 vaut « Opportunités ».
      // Vérifier : le lien « Nouvelle opportunité » a l'adresse /opportunities/new.
    });

    it.each([
      { case: 'four opportunities', summary: '4 opportunités · 260 000 €' },
      { case: 'one opportunity', summary: '1 opportunité · 85 000 €' },
      { case: 'no opportunity', summary: '0 opportunité · 0 €' },
    ])('OPP-01 shows the summary "$summary"', () => {
      // Préparer : la fausse API des opportunités répond avec les opportunités du cas :
      //            quatre (85 000, 120 000, 35 000 et 20 000), une seule à 85 000, ou une liste vide.
      // Agir : ouvrir la page.
      // Vérifier : le paragraphe du résumé, lu avec normalizeSpaces(), vaut le résumé du cas.
    });
  });

  describe('while the opportunities are loading', () => {
    it('OPP-01 shows the loading indicator and hides the summary while loading', () => {
      // Préparer : la fausse API des opportunités renvoie un Subject, qui ne répond pas.
      // Agir : ouvrir la page.
      // Vérifier : l'élément de rôle status est affiché, le lien « Nouvelle opportunité » aussi, et aucun résumé.
    });
  });

  describe('when the API fails', () => {
    it('OPP-01 shows an error and hides the summary when the opportunities cannot be loaded', () => {
      // Préparer : la fausse API des opportunités échoue avec throwError().
      // Agir : ouvrir la page.
      // Vérifier : l'élément de rôle alert affiche « Impossible de charger les opportunités. ».
      // Vérifier : le lien « Nouvelle opportunité » est affiché, et aucun résumé.
    });
  });
});
