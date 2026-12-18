import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunity } from '../../../testing/opportunity-factory';
import { CompanyApiService } from '../../data-access/companies/company-api-service';
import { ContactApiService } from '../../data-access/contacts/contact-api-service';
import { OpportunityApiService } from '../../data-access/opportunities/opportunity-api-service';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { OpportunitiesStore } from './opportunities-store';

// OpportunitiesStore est testé tel quel, avec de fausses API fournies au TestBed. On lit seulement ses signals publics.
// Créer le store lance le chargement (onInit) : les réponses des fausses API sont donc préparées avant de l'injecter.
describe('OpportunitiesStore', () => {
  // Fausses API : trois objets avec une fausse méthode getAll créée par vi.fn(), typés avec satisfies Partial<…>.
  // 3. Remplacer ces trois constantes par createOpportunityApiFakes(), de src/testing, et utiliser ses providers dans beforeEach.
  //    Seule la préparation change : aucune assertion ni aucune valeur attendue.
  const fakeOpportunityApi = { getAll: vi.fn<OpportunityApiService['getAll']>() } satisfies Partial<OpportunityApiService>;
  const fakeCompanyApi = { getAll: vi.fn<CompanyApiService['getAll']>() } satisfies Partial<CompanyApiService>;
  const fakeContactApi = { getAll: vi.fn<ContactApiService['getAll']>() } satisfies Partial<ContactApiService>;

  // beforeEach : fournir OpportunitiesStore et les trois fausses API à la place des vrais services.
  //              Par défaut, chaque fausse API répond tout de suite avec of() : deux opportunités, le client TechVision, le contact Marie Dupont.
  //              Ne pas injecter le store ici : chaque test peut changer une réponse avant.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        OpportunitiesStore,
        { provide: OpportunityApiService, useValue: fakeOpportunityApi },
        { provide: CompanyApiService, useValue: fakeCompanyApi },
        { provide: ContactApiService, useValue: fakeContactApi },
      ],
    });
    fakeOpportunityApi.getAll.mockReturnValue(of([createOpportunity({ id: 1 }), createOpportunity({ id: 2 })]));
    fakeCompanyApi.getAll.mockReturnValue(of([createCompany()]));
    fakeContactApi.getAll.mockReturnValue(of([createContact()]));
  });

  describe('load', () => {
    it('OPP-01 loads the three lists and builds the rows and the stats', () => {
      // Préparer : rien à changer, les réponses par défaut suffisent.
      // Agir : injecter le store, ce qui lance le chargement.
      const store = TestBed.inject(OpportunitiesStore);

      // Vérifier : rows a deux lignes, la première avec « TechVision » et « Marie Dupont » ; stats.count vaut 2.
      expect(store.rows()).toHaveLength(2);
      expect(store.rows()[0]).toMatchObject({ company: 'TechVision', contact: 'Marie Dupont' });
      expect(store.stats().count).toBe(2);
      // Vérifier : isLoading vaut faux et error vaut null.
      expect(store.isLoading()).toBe(false);
      expect(store.error()).toBeNull();
    });

    it('OPP-01 shows the loading state until the API answers', () => {
      // Préparer : la fausse API des opportunités renvoie un Subject, qui ne répond que lorsque le test le décide.
      const pendingOpportunities = new Subject<Opportunity[]>();
      fakeOpportunityApi.getAll.mockReturnValue(pendingOpportunities);

      // Agir : injecter le store.
      const store = TestBed.inject(OpportunitiesStore);

      // Vérifier : isLoading vaut vrai.
      expect(store.isLoading()).toBe(true);

      // Agir : faire répondre le Subject avec une liste, puis le terminer.
      pendingOpportunities.next([createOpportunity()]);
      pendingOpportunities.complete();

      // Vérifier : isLoading vaut faux.
      expect(store.isLoading()).toBe(false);
    });

    it('OPP-01 shows an error when the opportunities cannot be loaded', () => {
      // Préparer : la fausse API des opportunités échoue avec throwError().
      fakeOpportunityApi.getAll.mockReturnValue(throwError(() => new Error('API indisponible')));

      // Agir : injecter le store.
      const store = TestBed.inject(OpportunitiesStore);

      // Vérifier : error vaut « Impossible de charger les opportunités. », isLoading vaut faux, et rows est vide.
      expect(store.error()).toBe('Impossible de charger les opportunités.');
      expect(store.isLoading()).toBe(false);
      expect(store.rows()).toEqual([]);
    });

    it.each([
      { list: 'companies', field: 'company' as const },
      { list: 'contacts', field: 'contact' as const },
    ])('OPP-01 still builds the rows when the $list cannot be loaded', ({ list, field }) => {
      // Préparer : la fausse API du cas, clients ou contacts, échoue avec throwError().
      const failingApi = list === 'companies' ? fakeCompanyApi : fakeContactApi;
      failingApi.getAll.mockReturnValue(throwError(() => new Error('API indisponible')));

      // Agir : injecter le store.
      const store = TestBed.inject(OpportunitiesStore);

      // Vérifier : rows a toujours deux lignes, error vaut null, et le nom manquant vaut « — » dans chaque ligne.
      expect(store.rows()).toHaveLength(2);
      expect(store.error()).toBeNull();
      expect(store.rows().map((row) => row[field])).toEqual(['—', '—']);
    });

    it('OPP-01 loads again after an error', () => {
      // Préparer : la fausse API des opportunités échoue au premier appel, puis répond avec une opportunité au second.
      fakeOpportunityApi.getAll
        .mockReturnValueOnce(throwError(() => new Error('API indisponible')))
        .mockReturnValueOnce(of([createOpportunity()]));

      // Agir : injecter le store, ce qui produit l'erreur, puis appeler load() une seconde fois.
      const store = TestBed.inject(OpportunitiesStore);
      store.load();

      // Vérifier : error vaut de nouveau null, et rows a une ligne : load() fonctionne toujours après une erreur.
      expect(store.error()).toBeNull();
      expect(store.rows()).toHaveLength(1);
    });
  });
});
