import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { createContact } from '../../../testing/contact-factory';
import { ContactApiService } from './contact-api-service';

// ContactApiService utilise le vrai HttpClient : seul le réseau est remplacé. Même modèle que les tests d'OpportunityApiService.
describe('ContactApiService', () => {
  let service: ContactApiService;
  let http: HttpTestingController;

  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ContactApiService);
    http = TestBed.inject(HttpTestingController);
  });

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.
  afterEach(() => {
    http.verify();
  });

  describe('getAll', () => {
    it('OPP-01 reads the contacts list', async () => {
      // Préparer : deux contacts créés par createContact(), avec les id 1 et 2.
      const items = [createContact({ id: 1 }), createContact({ id: 2, nom: 'Martin', prenom: 'Lucas' })];

      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux contacts.
      const response = firstValueFrom(service.getAll());
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/contacts');
      request.flush(items);

      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/contacts, et la réponse contient les deux contacts.
      expect(request.request.method).toBe('GET');
      await expect(response).resolves.toEqual(items);
    });
  });
});
