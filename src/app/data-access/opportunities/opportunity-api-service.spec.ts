import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { createOpportunity, createOpportunityInput } from '../../../testing/opportunity-factory';
import { OpportunityApiService } from './opportunity-api-service';

// OpportunityApiService utilise le vrai HttpClient : seul le réseau est remplacé, aucune requête n'atteint l'API.
// Chaque test vérifie l'adresse, le verbe, les données envoyées et la réponse renvoyée.
describe('OpportunityApiService', () => {
  let service: OpportunityApiService;
  let http: HttpTestingController;

  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OpportunityApiService);
    http = TestBed.inject(HttpTestingController);
  });

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.
  afterEach(() => {
    http.verify();
  });

  describe('getAll', () => {
    it('OPP-01 reads the opportunities list', async () => {
      // Préparer : deux opportunités créées par createOpportunity(), avec les id 1 et 2.
      const opportunities = [createOpportunity({ id: 1 }), createOpportunity({ id: 2, titre: 'Plateforme data et IA' })];

      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux opportunités.
      const response = firstValueFrom(service.getAll());
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites');
      request.flush(opportunities);

      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites, et la réponse contient les deux opportunités.
      expect(request.request.method).toBe('GET');
      await expect(response).resolves.toEqual(opportunities);
    });
  });

  describe('getById', () => {
    it('OPP-03 reads one opportunity', async () => {
      // Préparer : une opportunité de createOpportunity(), avec l'id 7.
      const opportunity = createOpportunity({ id: 7 });

      // Agir : appeler getById(7), puis faire répondre la requête avec cette opportunité.
      const response = firstValueFrom(service.getById(7));
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7');
      request.flush(opportunity);

      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, et la réponse est cette opportunité.
      expect(request.request.method).toBe('GET');
      await expect(response).resolves.toEqual(opportunity);
    });
  });

  describe('create', () => {
    it('OPP-02 sends the new opportunity', async () => {
      // Préparer : un OpportunityInput de createOpportunityInput(), et l'opportunité que l'API renverra, avec l'id 9.
      const input = createOpportunityInput();
      const created = createOpportunity({ id: 9 });

      // Agir : appeler create() avec cet input, puis faire répondre la requête avec l'opportunité créée.
      const response = firstValueFrom(service.create(input));
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites');
      request.flush(created);

      // Vérifier : la requête est un POST sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites, son corps est l'input, et la réponse a l'id 9.
      expect(request.request.method).toBe('POST');
      expect(request.request.body).toEqual(input);
      await expect(response).resolves.toMatchObject({ id: 9 });
    });
  });

  describe('update', () => {
    it('OPP-03 sends the new values', async () => {
      // Préparer : un OpportunityInput avec le titre « Titre modifié », et l'opportunité que l'API renverra, avec l'id 7.
      const input = createOpportunityInput({ titre: 'Titre modifié' });
      const updated = createOpportunity({ id: 7, titre: 'Titre modifié' });

      // Agir : appeler update(7, input), puis faire répondre la requête avec l'opportunité modifiée.
      const response = firstValueFrom(service.update(7, input));
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7');
      request.flush(updated);

      // Vérifier : la requête est un PUT sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, son corps est l'input, et la réponse a le nouveau titre.
      expect(request.request.method).toBe('PUT');
      expect(request.request.body).toEqual(input);
      await expect(response).resolves.toMatchObject({ id: 7, titre: 'Titre modifié' });
    });
  });

  describe('delete', () => {
    it('OPP-04 deletes the opportunity', async () => {
      // Préparer : rien à préparer.
      // Agir : appeler delete(7), puis faire répondre la requête sans contenu.
      const response = firstValueFrom(service.delete(7));
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7');
      request.flush(null);

      // Vérifier : la requête est un DELETE sur https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/7, et la Promise se termine sans erreur.
      expect(request.request.method).toBe('DELETE');
      await expect(response).resolves.toBeNull();
    });
  });

  describe('when the API sends "Gagné" with an accent', () => {
    // Les specs disent que l'API envoie « Gagne », sans accent. Des données de démo contiennent pourtant « Gagné » :
    // le service le convertit dès la lecture, pour qu'une seule valeur circule dans l'application.
    it('COM-01 reads "Gagné" as "Gagne" in the list', async () => {
      // Préparer : une opportunité dont le statut reçu est « Gagné », avec accent.
      const received = { ...createOpportunity({ id: 3 }), statut: 'Gagné' };

      // Agir : appeler getAll(), puis faire répondre la requête avec cette opportunité.
      const response = firstValueFrom(service.getAll());
      http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites').flush([received]);

      // Vérifier : le statut lu vaut « Gagne », sans accent. Les autres champs ne changent pas.
      await expect(response).resolves.toEqual([createOpportunity({ id: 3, statut: 'Gagne' })]);
    });

    it('COM-01 reads "Gagné" as "Gagne" for one opportunity', async () => {
      // Préparer : la même opportunité, lue seule pour la page de modification.
      const received = { ...createOpportunity({ id: 3 }), statut: 'Gagné' };

      // Agir : appeler getById(3), puis faire répondre la requête avec cette opportunité.
      const response = firstValueFrom(service.getById(3));
      http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/opportunites/3').flush(received);

      // Vérifier : le statut lu vaut « Gagne ».
      await expect(response).resolves.toEqual(createOpportunity({ id: 3, statut: 'Gagne' }));
    });
  });
});
