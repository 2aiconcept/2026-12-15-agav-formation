import { Component } from '@angular/core';
// 1. Importer RouterLink : la directive qui transforme un lien en navigation Angular.
import { RouterLink } from '@angular/router';

// Page introuvable : affichée par la route ** quand aucune autre route ne correspond à l'URL.
@Component({
  // 2. imports : déclarer RouterLink, utilisé dans le template (bloc 3).
  imports: [RouterLink],
  selector: 'app-page-not-found',
  styleUrl: './page-not-found-component.css',
  templateUrl: './page-not-found-component.html',
})
// Classe vide : la page n'a aucune logique, seulement un message et un lien.
export default class PageNotFoundComponent {}
