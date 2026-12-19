import { Locator, Page } from '@playwright/test';

// OpportunityListPage : la liste des opportunités. Les tests des opportunités la compléteront.
export class OpportunityListPage {
  // 1. Locator title : rôle heading, « Opportunités ».
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Opportunités' });
  }

  // 2. Action open : ouvrir /opportunities.
  async open(): Promise<void> {
    await this.page.goto('/opportunities');
  }

  // 3. Locator summary, initialisé dans le constructeur : le texte « N opportunités · total », reconnu par une regex.
  //    Il ne s'affiche qu'une fois la liste chargée : un test l'attend avant de vérifier qu'une ligne est absente.

  // 4. Méthode rowOf : renvoie la ligne (rôle row) qui contient le titre reçu, avec filter({ hasText }).
  //    C'est une méthode, pas un champ : le locator dépend du titre.

  // 5. Action askToDelete : cliquer sur le bouton « Supprimer » de la ligne de ce titre (rowOf).
}
