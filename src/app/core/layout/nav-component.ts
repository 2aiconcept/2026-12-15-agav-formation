// 1. Importer RouterLink depuis @angular/router, et le déclarer dans imports : la directive sert dans le template (bloc 1).
// 2. Compléter l'import de @angular/router avec RouterLinkActive, et le déclarer dans imports : utilisé dans le template (bloc 2).
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

// NavComponent : le menu de la zone connectée. Il ne connaît que des adresses, et n'importe rien des features.
@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-nav',
  styleUrl: './nav-component.css',
  templateUrl: './nav-component.html',
})
// Classe vide : les directives du routeur font tout le travail dans le template.
export class NavComponent {}
