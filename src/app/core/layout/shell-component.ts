import { Component } from '@angular/core';
// 1. Importer RouterOutlet : le shell est une route parente, il a besoin de son propre emplacement pour ses routes enfants.
import { RouterOutlet } from '@angular/router';
// 4. Importer HeaderComponent, placé dans le même dossier, et le déclarer dans imports : utilisé dans le template (bloc 4).
import { HeaderComponent } from './header-component';

// Shell : le cadre commun des pages de la zone connectée. Il affiche l'en-tête, puis la page active.
@Component({
  // 2. imports : déclarer RouterOutlet, utilisé dans le template (bloc 3).
  imports: [HeaderComponent, RouterOutlet],
  selector: 'app-shell',
  styleUrl: './shell-component.css',
  templateUrl: './shell-component.html',
})
// Classe vide : le shell n'a aucune logique, il place seulement l'en-tête et la page de la route enfant active.
export class ShellComponent {}
