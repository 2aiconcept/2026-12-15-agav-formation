import { Component } from '@angular/core';
// 1. Importer RouterOutlet : le shell est une route parente, il a besoin de son propre emplacement pour ses routes enfants.
import { RouterOutlet } from '@angular/router';

// Shell : le cadre commun des pages de la zone connectée. L'en-tête viendra s'y ajouter dans une prochaine étape.
@Component({
  // 2. imports : déclarer RouterOutlet, utilisé dans le template (bloc 3).
  imports: [RouterOutlet],
  selector: 'app-shell',
  styleUrl: './shell-component.css',
  templateUrl: './shell-component.html',
})
// Classe vide : le shell n'a aucune logique, il affiche seulement la page de la route enfant active.
export class ShellComponent {}
