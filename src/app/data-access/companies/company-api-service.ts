// 2. Compléter l'import de @angular/core avec inject, et importer HttpClient, environment, Observable et le type Company.
import { Service } from '@angular/core';

// CompanyApiService : lit les clients, sans garder aucun état. Seule la lecture sert au Mini CRM.
@Service()
export class CompanyApiService {
  // 2. Propriétés privées http et url (environment.apiUrl suivi de /entreprises), puis méthode getAll : un GET sur url,
  //    qui renvoie un Observable d'un tableau de Company.
}
