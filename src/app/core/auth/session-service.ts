// 1. Compléter l'import de @angular/core avec signal, et importer le type UserProfile depuis auth-model.
// 3. Compléter l'import de @angular/core avec computed.
import { computed, Service, signal } from '@angular/core';
import { UserProfile } from './auth-model';

// 6. Constantes TOKEN_KEY et USER_KEY, hors de la classe : les clés mini-crm.token et mini-crm.user du localStorage.
//    Chaque clé sert à lire, à écrire et à effacer : une constante évite une faute de frappe, que TypeScript ne verrait pas.
const TOKEN_KEY = 'mini-crm.token';
const USER_KEY = 'mini-crm.user';

// SessionService : retient qui est connecté, sans jamais appeler l'API. Les requêtes sont envoyées par AuthApiService.
// @Service() : une seule instance, donc une seule session pour toute l'application.
@Service()
export class SessionService {
  // 1. Propriétés privées tokenState et userState, en lecture seule : deux signal() modifiables, seulement dans ce service.
  //    Le premier contient un texte ou null, le second un UserProfile ou null. Les deux valent null quand personne n'est connecté.
  // 7. Remplacer la valeur de départ null de tokenState par le token enregistré, lu avec getItem() et la clé TOKEN_KEY.
  //    getItem() renvoie null quand rien n'est enregistré : un visiteur démarre donc toujours sans session.
  private readonly tokenState = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  // 8. Même principe pour userState, avec USER_KEY. Le localStorage ne contient que du texte : JSON.parse() le convertit en UserProfile.
  //    JSON.parse() n'accepte pas null : quand rien n'est enregistré, lui donner le texte 'null' avec l'opérateur ??.
  private readonly userState = signal<UserProfile | null>(JSON.parse(localStorage.getItem(USER_KEY) ?? 'null'));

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

    // 9. Enregistrer aussi la session avec setItem() : le token tel quel, l'utilisateur converti en texte avec JSON.stringify().
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  // 5. Méthode logout : remet les deux signals à null avec set(). isLoggedIn repasse alors à faux, sans autre code.
  //    Le retour à la page de connexion n'est pas fait ici : ce sera le rôle de l'en-tête.
  logout(): void {
    this.tokenState.set(null);
    this.userState.set(null);

    // 10. Effacer aussi les deux clés avec removeItem(). Sinon, un rechargement rouvrirait la session.
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}
