import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunityApiFakes } from '../../../testing/opportunity-api-fakes';
import { createOpportunity, createOpportunityInput } from '../../../testing/opportunity-factory';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { OpportunitiesStore } from './opportunities-store';

// OpportunitiesStore est testé tel quel, avec de fausses API fournies au TestBed. On lit seulement ses signals publics.
// Créer le store lance le chargement (onInit) : les réponses des fausses API sont donc préparées avant de l'injecter.
describe('OpportunitiesStore', () => {
  // Fausses API : les trois objets de createOpportunityApiFakes(), dans src/testing, partagés avec les tests des pages.
  // 3. Créées par createOpportunityApiFakes(), et fournies au TestBed avec ses providers.
  //    Seule la préparation a changé : aucune assertion ni aucune valeur attendue.
  const {
    opportunityApi: fakeOpportunityApi,
    companyApi: fakeCompanyApi,
    contactApi: fakeContactApi,
    providers: fakeApiProviders,
  } = createOpportunityApiFakes();

  // beforeEach : fournir OpportunitiesStore et les trois fausses API à la place des vrais services.
  //              Par défaut, chaque fausse API répond tout de suite avec of() : deux opportunités, le client TechVision, le contact Marie Dupont.
  //              Ne pas injecter le store ici : chaque test peut changer une réponse avant.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OpportunitiesStore, ...fakeApiProviders],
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

  describe('remove', () => {
    // Avant chaque test : la fausse API répond à delete tout de suite avec of(undefined), comme une suppression réussie.
    beforeEach(() => {
      fakeOpportunityApi.delete.mockReturnValue(of(undefined));
    });

    it('OPP-04 removes the opportunity from the list after the API deletes it', () => {
      // Préparer : injecter le store, qui charge les deux opportunités par défaut, avec les id 1 et 2.
      const store = TestBed.inject(OpportunitiesStore);

      // Agir : appeler remove(1).
      store.remove(1);

      // Vérifier : la fausse API delete a été appelée avec 1 ; rows n'a plus qu'une ligne, celle de l'id 2, et stats.count vaut 1.
      expect(fakeOpportunityApi.delete).toHaveBeenCalledExactlyOnceWith(1);
      expect(store.rows().map((row) => row.id)).toEqual([2]);
      expect(store.stats().count).toBe(1);
    });

    it('OPP-04 keeps the opportunity and sets an error when the deletion fails', () => {
      // Préparer : la fausse API delete échoue avec throwError(). Injecter le store.
      fakeOpportunityApi.delete.mockReturnValue(throwError(() => new Error('API indisponible')));
      const store = TestBed.inject(OpportunitiesStore);

      // Agir : appeler remove(1).
      store.remove(1);

      // Vérifier : rows a toujours deux lignes, removeError vaut « La suppression a échoué. », et error vaut toujours null.
      expect(store.rows()).toHaveLength(2);
      expect(store.removeError()).toBe('La suppression a échoué.');
      expect(store.error()).toBeNull();
    });

    it('OPP-04 clears the previous error when deleting again', () => {
      // Préparer : la fausse API delete échoue au premier appel, puis réussit au second. Injecter le store, puis appeler remove(1).
      fakeOpportunityApi.delete
        .mockReturnValueOnce(throwError(() => new Error('API indisponible')))
        .mockReturnValueOnce(of(undefined));
      const store = TestBed.inject(OpportunitiesStore);
      store.remove(1);

      // Agir : appeler remove(1) une seconde fois.
      store.remove(1);

      // Vérifier : removeError vaut null, et rows n'a plus qu'une ligne.
      expect(store.removeError()).toBeNull();
      expect(store.rows()).toHaveLength(1);
    });
  });

  describe('add', () => {
    it('OPP-02 adds the created opportunity to the list', async () => {
      // Préparer : la fausse API getAll répond avec une seule opportunité de 85 000 (id 1) ; create répond avec l'opportunité créée,
      //            « Refonte du site », 12 000, avec l'id 5 donné par l'API. Injecter le store.
      fakeOpportunityApi.getAll.mockReturnValue(of([createOpportunity({ id: 1, montant: 85000 })]));
      fakeOpportunityApi.create.mockReturnValue(of(createOpportunity({ id: 5, titre: 'Refonte du site', montant: 12000 })));
      const store = TestBed.inject(OpportunitiesStore);
      const input = createOpportunityInput({ titre: 'Refonte du site', montant: 12000 });

      // Agir : attendre store.add() avec la saisie « Refonte du site », 12 000.
      await store.add(input);

      // Vérifier : create a reçu cette saisie ; rows a deux lignes, avec les id 1 et 5 ; stats compte 2 opportunités pour 97 000.
      expect(fakeOpportunityApi.create).toHaveBeenCalledExactlyOnceWith(input);
      expect(store.rows().map((row) => row.id)).toEqual([1, 5]);
      expect(store.stats().count).toBe(2);
      expect(store.stats().total).toBe(97000);
    });

    it('OPP-02 rejects and keeps the list when the API fails', async () => {
      // Préparer : la fausse API create échoue avec throwError(). Injecter le store, qui charge les deux opportunités par défaut.
      fakeOpportunityApi.create.mockReturnValue(throwError(() => new Error('API indisponible')));
      const store = TestBed.inject(OpportunitiesStore);

      // Agir et vérifier : la Promise de store.add() est rejetée (await expect(…).rejects.toThrow()).
      await expect(store.add(createOpportunityInput())).rejects.toThrow();

      // Vérifier : rows a toujours deux lignes.
      expect(store.rows()).toHaveLength(2);
    });
  });

  describe('update', () => {
    it('OPP-03 replaces the opportunity with the response of the API', async () => {
      // Préparer : getAll répond avec deux opportunités, 85 000 (id 1) et 35 000 (id 2) ; update répond avec l'opportunité 1
      //            modifiée, « Migration Cloud Azure », 50 000. Injecter le store.
      fakeOpportunityApi.getAll.mockReturnValue(
        of([createOpportunity({ id: 1, montant: 85000 }), createOpportunity({ id: 2, montant: 35000 })]),
      );
      fakeOpportunityApi.update.mockReturnValue(of(createOpportunity({ id: 1, titre: 'Migration Cloud Azure', montant: 50000 })));
      const store = TestBed.inject(OpportunitiesStore);
      const input = createOpportunityInput({ titre: 'Migration Cloud Azure', montant: 50000 });

      // Agir : attendre store.update(1, …) avec la saisie « Migration Cloud Azure », 50 000.
      await store.update(1, input);

      // Vérifier : update a reçu 1 et cette saisie ; rows a toujours les id 1 et 2, dans cet ordre ; la ligne 1 a le titre
      //            « Migration Cloud Azure » ; stats compte 2 opportunités pour 85 000.
      expect(fakeOpportunityApi.update).toHaveBeenCalledExactlyOnceWith(1, input);
      expect(store.rows().map((row) => row.id)).toEqual([1, 2]);
      expect(store.rows()[0].title).toBe('Migration Cloud Azure');
      expect(store.stats().count).toBe(2);
      expect(store.stats().total).toBe(85000);
    });

    it('OPP-03 rejects and keeps the list when the API fails', async () => {
      // Préparer : la fausse API update échoue avec throwError(). Injecter le store, qui charge les deux opportunités par défaut.
      fakeOpportunityApi.update.mockReturnValue(throwError(() => new Error('API indisponible')));
      const store = TestBed.inject(OpportunitiesStore);
      const originalTitle = store.rows()[0].title;

      // Agir et vérifier : la Promise de store.update(1, …) est rejetée.
      await expect(store.update(1, createOpportunityInput({ titre: 'Migration Cloud Azure' }))).rejects.toThrow();

      // Vérifier : rows a toujours deux lignes, et la ligne 1 garde son titre d'origine.
      expect(store.rows()).toHaveLength(2);
      expect(store.rows()[0].title).toBe(originalTitle);
    });
  });
});
