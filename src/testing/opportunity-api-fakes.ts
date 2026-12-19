import { CompanyApiService } from '../app/data-access/companies/company-api-service';
import { ContactApiService } from '../app/data-access/contacts/contact-api-service';
import { OpportunityApiService } from '../app/data-access/opportunities/opportunity-api-service';

// Fausses API de la feature Opportunités, partagées par les tests du store et des pages.
// Chaque méthode est une fausse fonction vi.fn() : le test choisit sa réponse avec mockReturnValue().

// 2. Fonction createOpportunityApiFakes, exportée : crée les trois fausses API (opportunités, clients, contacts),
//    chacune avec une fausse méthode getAll, typée avec satisfies Partial<…>.
//    Elle renvoie ces trois objets, et providers : le tableau qui les fournit au TestBed à la place des vrais services.
// 3. Ajouter à la fausse API des opportunités une fausse méthode delete, pour les tests de la suppression (OPP-04).
// 4. Ajouter à la fausse API des opportunités une fausse méthode create, pour les tests de l'enregistrement (OPP-02).
// 5. Ajouter à la fausse API des opportunités les fausses méthodes getById et update, pour les tests de la modification (OPP-03).
export function createOpportunityApiFakes() {
  const opportunityApi = {
    getAll: vi.fn<OpportunityApiService['getAll']>(),
    delete: vi.fn<OpportunityApiService['delete']>(),
    create: vi.fn<OpportunityApiService['create']>(),
    getById: vi.fn<OpportunityApiService['getById']>(),
    update: vi.fn<OpportunityApiService['update']>(),
  } satisfies Partial<OpportunityApiService>;
  const companyApi = { getAll: vi.fn<CompanyApiService['getAll']>() } satisfies Partial<CompanyApiService>;
  const contactApi = { getAll: vi.fn<ContactApiService['getAll']>() } satisfies Partial<ContactApiService>;

  return {
    opportunityApi,
    companyApi,
    contactApi,
    providers: [
      { provide: OpportunityApiService, useValue: opportunityApi },
      { provide: CompanyApiService, useValue: companyApi },
      { provide: ContactApiService, useValue: contactApi },
    ],
  };
}
