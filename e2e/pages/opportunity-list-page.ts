import { Locator, Page } from '@playwright/test';

// OpportunityListPage : la liste des opportunités. Les tests des opportunités la compléteront.
export class OpportunityListPage {
  // 1. Locator title : rôle heading, « Opportunités ».
  readonly title: Locator;

  // 3. Locator summary, initialisé dans le constructeur : le texte « N opportunités · total », reconnu par une regex.
  //    Il ne s'affiche qu'une fois la liste chargée : un test l'attend avant de vérifier qu'une ligne est absente.
  readonly summary: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Opportunités' });
    this.summary = page.getByText(/^\d+ opportunités? · /);
  }

  // 2. Action open : ouvrir /opportunities.
  async open(): Promise<void> {
    await this.page.goto('/opportunities');
  }

  // 4. Méthode rowOf : renvoie la ligne (rôle row) qui contient le titre reçu, avec filter({ hasText }).
  //    C'est une méthode, pas un champ : le locator dépend du titre.
  rowOf(title: string): Locator {
    return this.page.getByRole('row').filter({ hasText: title });
  }

  // 6. Locator newOpportunityLink, initialisé dans le constructeur : rôle link, « Nouvelle opportunité ».
  //    Action startCreation : cliquer sur ce lien.

  // 5. Action askToDelete : cliquer sur le bouton « Supprimer » de la ligne de ce titre (rowOf).
  async askToDelete(title: string): Promise<void> {
    await this.rowOf(title).getByRole('button', { name: 'Supprimer' }).click();
  }
}
