// 5. Compléter l'import de @angular/core avec inject, importer HttpClient depuis @angular/common/http, et environment depuis environment.development.
// 6. Importer Observable depuis rxjs, et le type Opportunity depuis opportunity-model.
// 8. Compléter l'import d'opportunity-model avec OpportunityInput.
import { Service } from '@angular/core';

// OpportunityApiService : envoie les requêtes des opportunités, sans garder aucun état. L'état sera gardé par le store (étape 30).
// Aucune ligne pour le token : authInterceptor l'ajoute à chaque requête.
@Service()
export class OpportunityApiService {
  // 5. Propriétés privées en lecture seule : http, le client HTTP obtenu avec inject(), et url, environment.apiUrl suivi de /opportunites.

  // 6. Méthode getAll : un GET sur url. Elle renvoie un Observable d'un tableau d'Opportunity.

  // 7. Méthode getById : reçoit un id numérique et fait un GET sur url, suivi d'une barre oblique et de l'id. Elle renvoie un Observable d'Opportunity.

  // 8. Méthode create : reçoit un OpportunityInput et l'envoie en POST sur url. Elle renvoie l'opportunité créée, avec son id.

  // 9. Méthode update : reçoit un id et un OpportunityInput, et les envoie en PUT sur l'adresse de l'opportunité. Elle renvoie l'opportunité modifiée.

  // 10. Méthode delete : reçoit un id et envoie un DELETE sur l'adresse de l'opportunité. Elle renvoie un Observable<void> :
  //     seul le succès compte, le contenu de la réponse n'est pas utilisé.
}
