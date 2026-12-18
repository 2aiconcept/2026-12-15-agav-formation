// formatRows est une fonction pure : on l'appelle avec des données créées par les fabriques, puis on lit le résultat. Sans TestBed.
describe('OPP-01 formatRows', () => {
  it('OPP-01 adds the company name and the contact full name to each row', () => {
    // Préparer : une opportunité de createOpportunity(), le client TechVision (id 1) et le contact Marie Dupont (id 1, client 1).
    // Agir : appeler formatRows avec ces trois listes.
    // Vérifier : la ligne vaut, écrite en entier : id 1, title « Migration Cloud AWS », sa description, amount 120000,
    //            status « En cours », company « TechVision », contact « Marie Dupont ».
  });

  it.each([
    { case: 'the opportunity has no company', overrides: { entreprise_id: null }, field: 'company' },
    { case: 'the opportunity has no contact', overrides: { contact_id: null }, field: 'contact' },
    { case: 'the company is not in the list', overrides: { entreprise_id: 99 }, field: 'company' },
    { case: 'the contact is not in the list', overrides: { contact_id: 99 }, field: 'contact' },
  ])('OPP-01 shows "—" when $case', () => {
    // Préparer : une opportunité de createOpportunity(), modifiée avec les valeurs du cas, le client TechVision et le contact Marie Dupont.
    // Agir : appeler formatRows avec ces trois listes.
    // Vérifier : le champ du cas vaut « — ».
  });

  it('OPP-01 shows "—" for every name when companies and contacts could not be loaded', () => {
    // Préparer : une opportunité de createOpportunity(), et deux listes vides : c'est ce que le store reçoit si leur chargement échoue.
    // Agir : appeler formatRows.
    // Vérifier : la ligne existe quand même, avec company et contact à « — ».
  });

  it('OPP-01 returns no row when there is no opportunity', () => {
    // Préparer : aucune opportunité, un client et un contact.
    // Agir : appeler formatRows.
    // Vérifier : le résultat est un tableau vide.
  });
});
