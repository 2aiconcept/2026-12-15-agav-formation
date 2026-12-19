import { Component } from '@angular/core';

// TopSectionReturnComponent : l'en-tête d'une page de saisie, avec un lien de retour, le titre et des actions fournies par la page.
// Il ne connaît rien des opportunités : il est dans shared/, et servira à la modification et à la feature Contacts.
// 5. Compléter les imports du composant avec RouterLink (@angular/router) et IconComponent (./icon-component) : ils servent dans le lien (bloc 6).
@Component({
  imports: [],
  selector: 'app-top-section-return',
  styleUrl: './top-section-return-component.css',
  templateUrl: './top-section-return-component.html',
})
export class TopSectionReturnComponent {
  // 1. Compléter l'import de @angular/core avec input.
  //    Input title, en lecture seule, avec input.required<string>() : chaque page doit donner son titre. Affiché dans le h1 (bloc 2).

  // 3. Input returnUrl, avec input.required<string>() : l'adresse où mène le lien de retour, donnée par la page. Utilisé au bloc 6.

  // 4. Input returnLabel, avec input() et la valeur par défaut « Retour à la liste » : la page ne le donne que pour un autre texte.
  //    Affiché dans le lien (bloc 6).
}
