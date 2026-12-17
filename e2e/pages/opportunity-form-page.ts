import { Locator, Page } from '@playwright/test';

// OpportunityFormPage : la création d'une opportunité. Les tests des opportunités la compléteront.
export class OpportunityFormPage {
  // 1. Locator title : rôle heading, « Nouvelle opportunité ».
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Nouvelle opportunité' });
  }

  // 2. Action open : ouvrir /opportunities/new.
  async open(): Promise<void> {
    await this.page.goto('/opportunities/new');
  }
}
