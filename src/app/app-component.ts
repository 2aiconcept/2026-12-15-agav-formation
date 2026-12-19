import { Component } from '@angular/core';
// 1. Importer RouterOutlet : la directive qui affiche la page de la route active.
import { RouterOutlet } from '@angular/router';
// 3. Importer ConfirmDialogComponent depuis shared, et le déclarer dans imports.
import { ConfirmDialogComponent } from './shared/confirm-dialog-component';

@Component({
  // selector : app-root, la balise que index.html contient pour démarrer l'application.
  selector: 'app-root',
  // 2. imports : RouterOutlet, dépendance du template (composant standalone, sans NgModule).
  imports: [ConfirmDialogComponent, RouterOutlet],

  // templateUrl et styleUrl : les fichiers renommés app-component.html et app-component.css.
  templateUrl: './app-component.html',
  styleUrl: './app-component.css',
})
// Classe AppComponent, vide : le composant racine n'a aucune logique, il n'affiche que la route active.
export class AppComponent {}
