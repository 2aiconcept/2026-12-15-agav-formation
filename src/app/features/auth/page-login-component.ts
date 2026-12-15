import { Component } from '@angular/core';

// Page de connexion : un composant routé (préfixe page-), affiché par le routeur dans <router-outlet />.
@Component({
  imports: [],
  selector: 'app-page-login',
  styleUrl: './page-login-component.css',
  templateUrl: './page-login-component.html',
})
// Classe vide : la page n'affiche que son titre. Le formulaire viendra dans une prochaine étape.
export class PageLoginComponent {}
