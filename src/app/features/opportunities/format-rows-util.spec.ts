import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunity } from '../../../testing/opportunity-factory';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { formatRows } from './format-rows-util';

// formatRows est une fonction pure : on l'appelle avec des données créées par les fabriques, puis on lit le résultat. Sans TestBed.
describe('OPP-01 formatRows', () => {
  it('OPP-01 adds the company name and the contact full name to each row', () => {
    // Préparer : une opportunité de createOpportunity(), le client TechVision (id 1) et le contact Marie Dupont (id 1, client 1).
    const opportunity = createOpportunity();

    // Agir : appeler formatRows avec ces trois listes.
    const rows = formatRows([opportunity], [createCompany()], [createContact()]);

    // Vérifier : la ligne vaut, écrite en entier : id 1, title « Migration Cloud AWS », sa description, amount 120000,
    //            status « En cours », company « TechVision », contact « Marie Dupont ».
    expect(rows).toEqual([
      {
        id: 1,
        title: 'Migration Cloud AWS',
        description: "Migration de l'infrastructure on-premise vers AWS",
        amount: 120000,
        status: 'En cours',
        company: 'TechVision',
        contact: 'Marie Dupont',
      },
    ]);
  });

  it.each([
    { case: 'the opportunity has no company', overrides: { entreprise_id: null }, field: 'company' as const },
    { case: 'the opportunity has no contact', overrides: { contact_id: null }, field: 'contact' as const },
    { case: 'the company is not in the list', overrides: { entreprise_id: 99 }, field: 'company' as const },
    { case: 'the contact is not in the list', overrides: { contact_id: 99 }, field: 'contact' as const },
  ])('OPP-01 shows "—" when $case', ({ overrides, field }: { overrides: Partial<Opportunity>; field: 'company' | 'contact' }) => {
    // Préparer : une opportunité de createOpportunity(), modifiée avec les valeurs du cas, le client TechVision et le contact Marie Dupont.
    const opportunity = createOpportunity(overrides);

    // Agir : appeler formatRows avec ces trois listes.
    const [row] = formatRows([opportunity], [createCompany()], [createContact()]);

    // Vérifier : le champ du cas vaut « — ».
    expect(row[field]).toBe('—');
  });

  it('OPP-01 shows "—" for every name when companies and contacts could not be loaded', () => {
    // Préparer : une opportunité de createOpportunity(), et deux listes vides : c'est ce que le store reçoit si leur chargement échoue.
    const opportunity = createOpportunity();

    // Agir : appeler formatRows.
    const rows = formatRows([opportunity], [], []);

    // Vérifier : la ligne existe quand même, avec company et contact à « — ».
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ company: '—', contact: '—' });
  });

  it('OPP-01 returns no row when there is no opportunity', () => {
    // Préparer : aucune opportunité, un client et un contact.
    // Agir : appeler formatRows.
    const rows = formatRows([], [createCompany()], [createContact()]);

    // Vérifier : le résultat est un tableau vide.
    expect(rows).toEqual([]);
  });
});
