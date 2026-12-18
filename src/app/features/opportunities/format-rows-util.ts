// formatRows : prépare les lignes du tableau (OPP-01). Fonction pure : même entrée, même sortie, sans appel à l'API ni signal.

// 4. Importer les types Company, Contact et Opportunity depuis data-access, et OpportunityRow depuis opportunities-view-model.
import { Company } from '../../data-access/companies/company-model';
import { Contact } from '../../data-access/contacts/contact-model';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { OpportunityRow } from './opportunities-view-model';

// 5. Constante NO_NAME, non exportée : le texte '—', affiché quand le client ou le contact est absent (OPP-01).
const NO_NAME = '—';

// 6. Fonction findName, non exportée : reçoit une Map des noms par id, et un id qui peut valoir null.
//    Elle renvoie NO_NAME si l'id vaut null, sinon le nom trouvé dans la Map, ou NO_NAME s'il n'y est pas.
function findName(names: Map<number, string>, id: number | null): string {
  if (id === null) {
    return NO_NAME;
  }
  return names.get(id) ?? NO_NAME;
}

// 7. Fonction formatRows, exportée : reçoit les opportunités, les clients et les contacts, et renvoie un tableau d'OpportunityRow.
//    Construire d'abord deux Map : le nom de chaque client par id, et « Prénom Nom » de chaque contact par id.
//    Puis, avec map(), transformer chaque opportunité en ligne : titre, montant et statut recopiés, noms trouvés avec findName.
export function formatRows(opportunities: Opportunity[], companies: Company[], contacts: Contact[]): OpportunityRow[] {
  const companyNames = new Map(companies.map((company) => [company.id, company.nom]));
  const contactNames = new Map(contacts.map((contact) => [contact.id, `${contact.prenom} ${contact.nom}`]));

  return opportunities.map((opportunity) => ({
    id: opportunity.id,
    title: opportunity.titre,
    description: opportunity.description,
    amount: opportunity.montant,
    status: opportunity.statut,
    company: findName(companyNames, opportunity.entreprise_id),
    contact: findName(contactNames, opportunity.contact_id),
  }));
}
