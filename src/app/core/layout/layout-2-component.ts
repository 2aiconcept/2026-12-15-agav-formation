import { Component } from '@angular/core';

// Layout2Component : deux colonnes inégales, remplies par la page qui l'utilise. Il ne connaît pas le contenu qu'il affiche.
// Même forme que layout-1, avec une autre répartition : deux intentions, deux composants, et aucun input.
// La classe reste vide : tout le travail est dans le template, avec deux ng-content (blocs 1 et 2).
@Component({
  imports: [],
  selector: 'app-layout-2',
  styleUrl: './layout-2-component.css',
  templateUrl: './layout-2-component.html',
})
export class Layout2Component {}
