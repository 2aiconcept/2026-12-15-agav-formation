// 3. Importer RouterLink et RouterLinkActive depuis @angular/router, et les déclarer dans imports : le template en a besoin.
import { Component } from '@angular/core';

// AuthTabsComponent : les onglets Connexion et Inscription. Ce sont des liens : chaque formulaire a sa propre adresse.
@Component({
  imports: [],
  selector: 'app-auth-tabs',
  styleUrl: './auth-tabs-component.css',
  templateUrl: './auth-tabs-component.html',
})
export class AuthTabsComponent {}
