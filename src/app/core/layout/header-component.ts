// 1. Importer NavComponent, placé dans le même dossier, et le déclarer dans imports : utilisé dans le template (bloc 1).
import { Component } from '@angular/core';
import { NavComponent } from './nav-component';

// HeaderComponent : l'en-tête de la zone connectée. Il assemble le nom de l'application et le menu.
@Component({
  imports: [NavComponent],
  selector: 'app-header',
  styleUrl: './header-component.css',
  templateUrl: './header-component.html',
})
// Classe vide pour l'instant : l'utilisateur connecté et la déconnexion arrivent à l'étape 24.
export class HeaderComponent {}
