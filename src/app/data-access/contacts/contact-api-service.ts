// 2. Compléter l'import de @angular/core avec inject, et importer HttpClient, environment, Observable et le type Contact.
import { Service } from '@angular/core';

// ContactApiService : lit les contacts, sans garder aucun état. Même modèle que CompanyApiService.
@Service()
export class ContactApiService {
  // 2. Propriétés privées http et url (environment.apiUrl suivi de /contacts), puis méthode getAll : un GET sur url,
  //    qui renvoie un Observable d'un tableau de Contact.
}
