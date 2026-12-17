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
}
