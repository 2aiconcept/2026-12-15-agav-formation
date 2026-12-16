// 5. Importer inject depuis @angular/core, HttpClient depuis @angular/common/http, et environment depuis environment.development.
// 7. Importer Observable depuis rxjs, et les types RegisterInput et AuthResponse depuis auth-model.
// 8. Compléter l'import d'auth-model avec LoginInput.
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthResponse, LoginInput, RegisterInput } from './auth-model';

// AuthApiService : envoie les requêtes d'authentification, sans garder aucun état. La session sera gardée par SessionService.
// @Service() : une seule instance pour toute l'application, créée à la première utilisation.
@Service()
export class AuthApiService {
  // 5. Propriété privée http, en lecture seule : le client HTTP d'Angular, obtenu avec inject().
  private readonly http = inject(HttpClient);

  // 6. Propriété privée url, en lecture seule : l'adresse commune aux deux routes, construite avec environment.apiUrl suivi de /auth.
  private readonly url = `${environment.apiUrl}/auth`;

  // 7. Méthode register : reçoit un RegisterInput et l'envoie en POST sur /register.
  //    Elle renvoie un Observable d'AuthResponse : la requête part seulement quand la page s'y abonne.
  register(input: RegisterInput): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.url}/register`, input);
  }

  // 8. Méthode login : même principe, avec un LoginInput envoyé en POST sur /login.
  //    Aucune gestion d'erreur ici : c'est la page qui choisit le message à afficher.
  login(credentials: LoginInput): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.url}/login`, credentials);
  }
}
