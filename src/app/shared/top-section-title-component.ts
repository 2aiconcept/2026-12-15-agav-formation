// 1. Compléter l'import de @angular/core avec input.
import { Component, input } from '@angular/core';

// TopSectionTitleComponent : l'en-tête d'une page, avec son titre, un sous-titre et des actions fournis par la page.
// Il ne connaît rien des opportunités : il est dans shared/, et servira aussi à la feature Contacts.
@Component({
  imports: [],
  selector: 'app-top-section-title',
  styleUrl: './top-section-title-component.css',
  templateUrl: './top-section-title-component.html',
})
export class TopSectionTitleComponent {
  // 1. Input title, en lecture seule, avec input.required<string>() : chaque page doit donner son titre. Affiché dans le h1 (bloc 1).
  readonly title = input.required<string>();
}
