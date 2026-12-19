import { Locator, Page } from '@playwright/test';

// OpportunityFormPage : la création d'une opportunité. Les tests des opportunités la compléteront.
export class OpportunityFormPage {
  // 1. Locator title : rôle heading, « Nouvelle opportunité ».
  readonly title: Locator;

  // 3. Locators initialisés dans le constructeur : titleField (rôle textbox, « Titre »), amountField (rôle spinbutton, « Montant »),
  //    statusGroup (rôle group, « Statut ») et saveButton (rôle button, « Enregistrer »).
  readonly titleField: Locator;
  readonly amountField: Locator;
  readonly statusGroup: Locator;
  readonly saveButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Nouvelle opportunité' });
    this.titleField = page.getByRole('textbox', { name: 'Titre' });
    this.amountField = page.getByRole('spinbutton', { name: 'Montant' });
    this.statusGroup = page.getByRole('group', { name: 'Statut' });
    this.saveButton = page.getByRole('button', { name: 'Enregistrer' });
  }

  // 4. Action createOpportunity, qui reçoit title, amount et status (le libellé affiché, par exemple « Gagné ») :
  //    remplir le titre et le montant avec fill(), cliquer sur le libellé du statut dans statusGroup (getByText, exact),
  //    puis cliquer sur « Enregistrer ». On clique le libellé : Bootstrap masque le radio (btn-check), et check() échouerait.
  async createOpportunity(opportunity: { title: string; amount: number; status: string }): Promise<void> {
    await this.titleField.fill(opportunity.title);
    await this.amountField.fill(String(opportunity.amount));
    await this.statusGroup.getByText(opportunity.status, { exact: true }).click();
    await this.saveButton.click();
  }

  // 2. Action open : ouvrir /opportunities/new.
  async open(): Promise<void> {
    await this.page.goto('/opportunities/new');
  }
}
