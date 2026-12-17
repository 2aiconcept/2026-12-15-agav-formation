// 1. Compléter l'import de @angular/core avec input, et importer le type UserProfile depuis core/auth.
// 2. Compléter l'import de @angular/core avec computed.
// 3. Compléter l'import de @angular/core avec output.
import { Component, computed, input, output } from '@angular/core';
import { UserProfile } from '../auth/auth-model';

// UserConnectedComponent : affiche l'utilisateur connecté et signale le clic sur « Déconnexion ».
// Composant de présentation : il ne connaît ni la session ni le routeur. C'est l'en-tête, son parent, qui agit.
@Component({
  imports: [],
  selector: 'app-user-connected',
  styleUrl: './user-connected-component.css',
  templateUrl: './user-connected-component.html',
})
export class UserConnectedComponent {
  // 1. Input user, en lecture seule, avec input.required() et le type UserProfile : le parent doit fournir l'utilisateur.
  //    Le template affiche son prénom, son nom et son e-mail (bloc 1).
  readonly user = input.required<UserProfile>();

  // 2. Propriété initials, en lecture seule : un computed() qui assemble la première lettre du prénom et celle du nom, en majuscules.
  //    Elle se recalcule seule si l'utilisateur change. Affichée dans le rond (bloc 2).
  readonly initials = computed(() => (this.user().prenom.charAt(0) + this.user().nom.charAt(0)).toUpperCase());

  // 3. Output logout, en lecture seule, de type void : il prévient le parent, sans donnée à transmettre. Émis par le bouton (bloc 3).
  readonly logout = output<void>();
}
