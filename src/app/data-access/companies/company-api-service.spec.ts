import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { CompanyApiService } from './company-api-service';

// CompanyApiService utilise le vrai HttpClient : seul le réseau est remplacé. Même modèle que les tests d'OpportunityApiService.
describe('CompanyApiService', () => {
  let service: CompanyApiService;
  let http: HttpTestingController;

  // beforeEach : fournir provideHttpClient puis provideHttpClientTesting, puis récupérer le service et HttpTestingController.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CompanyApiService);
    http = TestBed.inject(HttpTestingController);
  });

  // afterEach : http.verify() échoue si une requête que le test n'attendait pas est partie.
  afterEach(() => {
    http.verify();
  });

  describe('getAll', () => {
    it('OPP-01 reads the companies list', async () => {
      // Préparer : deux clients créés par createCompany(), avec les id 1 et 2.
      const items = [createCompany({ id: 1 }), createCompany({ id: 2, nom: 'DataCorp' })];

      // Agir : appeler getAll() avec firstValueFrom(), puis faire répondre la requête avec ces deux clients.
      const response = firstValueFrom(service.getAll());
      const request = http.expectOne('https://mini-crm-api-jwt-production.up.railway.app/api/entreprises');
      request.flush(items);

      // Vérifier : la requête est un GET sur https://mini-crm-api-jwt-production.up.railway.app/api/entreprises, et la réponse contient les deux clients.
      expect(request.request.method).toBe('GET');
      await expect(response).resolves.toEqual(items);
    });
  });
});
