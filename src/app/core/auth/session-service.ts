// 1. Compléter l'import de @angular/core avec signal, et importer le type UserProfile depuis auth-model.
// 3. Compléter l'import de @angular/core avec computed.
import { computed, Service, signal } from '@angular/core';
import { UserProfile } from './auth-model';

// SessionService : retient qui est connecté, sans jamais appeler l'API. Les requêtes sont envoyées par AuthApiService.
// @Service() : une seule instance, donc une seule session pour toute l'application.
@Service()
export class SessionService {
  // 1. Propriétés privées tokenState et userState, en lecture seule : deux signal() modifiables, seulement dans ce service.
  //    Le premier contient un texte ou null, le second un UserProfile ou null. Les deux valent null au départ : personne n'est connecté.
  private readonly tokenState = signal<string | null>(null);
  private readonly userState = signal<UserProfile | null>(null);

  // 2. Propriétés publiques token et user, en lecture seule : les mêmes signals, exposés avec asReadonly().
  //    Le reste de l'application peut les lire, mais pas les modifier.
  readonly token = this.tokenState.asReadonly();
  readonly user = this.userState.asReadonly();

  // 3. Propriété publique isLoggedIn, en lecture seule : un computed() qui vaut vrai quand le token n'est pas null.
  //    Il se recalcule seul quand le token change. Les guards le liront à l'étape 21.
  readonly isLoggedIn = computed(() => this.token() !== null);

  // 4. Méthode start : reçoit le token et l'utilisateur renvoyés par l'API, et les enregistre dans les deux signals avec set().
  //    Les pages l'appelleront après une connexion ou une inscription réussie. Elle ne renvoie rien.
  start(token: string, user: UserProfile): void {
    this.tokenState.set(token);
    this.userState.set(user);
  }

  // 5. Méthode logout : remet les deux signals à null avec set(). isLoggedIn repasse alors à faux, sans autre code.
  //    Le retour à la page de connexion n'est pas fait ici : ce sera le rôle de l'en-tête.
  logout(): void {
    this.tokenState.set(null);
    this.userState.set(null);
  }
}
