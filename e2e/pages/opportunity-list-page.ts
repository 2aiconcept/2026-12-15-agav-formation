import { Locator, Page } from '@playwright/test';

// OpportunityListPage : la liste des opportunités. Les tests des opportunités la compléteront.
export class OpportunityListPage {
  // 1. Locator title : rôle heading, « Opportunités ».
  readonly title: Locator;

  // 3. Locator summary, initialisé dans le constructeur : le texte « N opportunités · total », reconnu par une regex.
  //    Il ne s'affiche qu'une fois la liste chargée : un test l'attend avant de vérifier qu'une ligne est absente.
  readonly summary: Locator;

  // 6. Locator newOpportunityLink, initialisé dans le constructeur : rôle link, « Nouvelle opportunité ».
  readonly newOpportunityLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Opportunités' });
    this.summary = page.getByText(/^\d+ opportunités? · /);
    this.newOpportunityLink = page.getByRole('link', { name: 'Nouvelle opportunité' });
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

  // 6. Action startCreation : cliquer sur le lien « Nouvelle opportunité ».
  async startCreation(): Promise<void> {
    await this.newOpportunityLink.click();
  }

  // 7. Action askToEdit : cliquer sur le lien « Modifier » de la ligne de ce titre (rowOf). Son nom est « Modifier <titre> ».
  async askToEdit(title: string): Promise<void> {
    await this.rowOf(title).getByRole('link', { name: 'Modifier' }).click();
  }

  // 5. Action askToDelete : cliquer sur le bouton « Supprimer » de la ligne de ce titre (rowOf).
  async askToDelete(title: string): Promise<void> {
    await this.rowOf(title).getByRole('button', { name: 'Supprimer' }).click();
  }
}
