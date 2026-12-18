// 2. Compléter l'import de @angular/core avec inject, et importer HttpClient, environment, Observable et le type Company.
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Company } from './company-model';

// CompanyApiService : lit les clients, sans garder aucun état. Seule la lecture sert au Mini CRM.
@Service()
export class CompanyApiService {
  // 2. Propriétés privées http et url (environment.apiUrl suivi de /entreprises), puis méthode getAll : un GET sur url,
  //    qui renvoie un Observable d'un tableau de Company.
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/entreprises`;

  getAll(): Observable<Company[]> {
    return this.http.get<Company[]>(this.url);
  }
}
