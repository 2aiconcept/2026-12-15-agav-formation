import { Locator, Page } from '@playwright/test';

// OpportunityFormPage : la création d'une opportunité. Les tests des opportunités la compléteront.
export class OpportunityFormPage {
  // 1. Locator title : rôle heading, « Nouvelle opportunité ».
  readonly title: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Nouvelle opportunité' });
  }

  // 3. Locators initialisés dans le constructeur : titleField (rôle textbox, « Titre »), amountField (rôle spinbutton, « Montant »),
  //    statusGroup (rôle group, « Statut ») et saveButton (rôle button, « Enregistrer »).

  // 4. Action createOpportunity, qui reçoit title, amount et status (le libellé affiché, par exemple « Gagné ») :
  //    remplir le titre et le montant avec fill(), cliquer sur le libellé du statut dans statusGroup (getByText, exact),
  //    puis cliquer sur « Enregistrer ». On clique le libellé : Bootstrap masque le radio (btn-check), et check() échouerait.

  // 2. Action open : ouvrir /opportunities/new.
  async open(): Promise<void> {
    await this.page.goto('/opportunities/new');
  }
}
