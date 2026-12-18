// 5. Compléter l'import de @angular/core avec inject, importer HttpClient depuis @angular/common/http, et environment depuis environment.development.
// 6. Importer Observable depuis rxjs, et le type Opportunity depuis opportunity-model.
// 8. Compléter l'import d'opportunity-model avec OpportunityInput.
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Opportunity, OpportunityInput, OPPORTUNITY_STATUS } from './opportunity-model';

// Des données de l'API contiennent « Gagné », avec accent, alors que les specs et le Swagger annoncent « Gagne ».
// withApiStatus convertit cette valeur dès la lecture : une seule valeur, Gagne, circule ensuite dans l'application (COM-01).
function withApiStatus(opportunity: Opportunity): Opportunity {
  const statut: string = opportunity.statut;
  return statut === 'Gagné' ? { ...opportunity, statut: OPPORTUNITY_STATUS.Won } : opportunity;
}

// OpportunityApiService : envoie les requêtes des opportunités, sans garder aucun état. L'état sera gardé par le store (étape 30).
// Aucune ligne pour le token : authInterceptor l'ajoute à chaque requête.
@Service()
export class OpportunityApiService {
  // 5. Propriétés privées en lecture seule : http, le client HTTP obtenu avec inject(), et url, environment.apiUrl suivi de /opportunites.
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/opportunites`;

  // 6. Méthode getAll : un GET sur url. Elle renvoie un Observable d'un tableau d'Opportunity.
  getAll(): Observable<Opportunity[]> {
    return this.http.get<Opportunity[]>(this.url).pipe(map((opportunities) => opportunities.map(withApiStatus)));
  }

  // 7. Méthode getById : reçoit un id numérique et fait un GET sur url, suivi d'une barre oblique et de l'id. Elle renvoie un Observable d'Opportunity.
  getById(id: number): Observable<Opportunity> {
    return this.http.get<Opportunity>(`${this.url}/${id}`).pipe(map(withApiStatus));
  }

  // 8. Méthode create : reçoit un OpportunityInput et l'envoie en POST sur url. Elle renvoie l'opportunité créée, avec son id.
  create(input: OpportunityInput): Observable<Opportunity> {
    return this.http.post<Opportunity>(this.url, input);
  }

  // 9. Méthode update : reçoit un id et un OpportunityInput, et les envoie en PUT sur l'adresse de l'opportunité. Elle renvoie l'opportunité modifiée.
  update(id: number, input: OpportunityInput): Observable<Opportunity> {
    return this.http.put<Opportunity>(`${this.url}/${id}`, input);
  }

  // 10. Méthode delete : reçoit un id et envoie un DELETE sur l'adresse de l'opportunité. Elle renvoie un Observable<void> :
  //     seul le succès compte, le contenu de la réponse n'est pas utilisé.
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
