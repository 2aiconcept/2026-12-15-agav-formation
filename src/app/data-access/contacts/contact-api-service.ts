// 2. Compléter l'import de @angular/core avec inject, et importer HttpClient, environment, Observable et le type Contact.
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Contact } from './contact-model';

// ContactApiService : lit les contacts, sans garder aucun état. Même modèle que CompanyApiService.
@Service()
export class ContactApiService {
  // 2. Propriétés privées http et url (environment.apiUrl suivi de /contacts), puis méthode getAll : un GET sur url,
  //    qui renvoie un Observable d'un tableau de Contact.
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/contacts`;

  getAll(): Observable<Contact[]> {
    return this.http.get<Contact[]>(this.url);
  }
}
