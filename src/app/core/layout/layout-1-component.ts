import { Component } from '@angular/core';

// Layout1Component : deux colonnes égales, remplies par la page qui l'utilise. Il ne connaît pas le contenu qu'il affiche.
// Aucun input : une autre répartition des colonnes donnera un autre composant, layout-2.
@Component({
  imports: [],
  selector: 'app-layout-1',
  styleUrl: './layout-1-component.css',
  templateUrl: './layout-1-component.html',
})
export class Layout1Component {}
