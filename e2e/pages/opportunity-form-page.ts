import { Locator, Page } from '@playwright/test';

// OpportunityFormPage : le formulaire d'une opportunité, le même en création et en modification.
export class OpportunityFormPage {
  // 1. Locator title : rôle heading, « Nouvelle opportunité ».
  readonly title: Locator;

  // 3. Locators initialisés dans le constructeur : titleField (rôle textbox, « Titre »), amountField (rôle spinbutton, « Montant »),
  //    statusGroup (rôle group, « Statut ») et saveButton (rôle button, « Enregistrer »).
  readonly titleField: Locator;
  readonly amountField: Locator;
  readonly statusGroup: Locator;
  readonly saveButton: Locator;

  // 5. Locator editHeading, initialisé dans le constructeur : rôle heading, « Modifier l'opportunité ». Le même page object sert
  //    à la création et à la modification : c'est le même formulaire (OPP-03).
  readonly editHeading: Locator;

  // 7. Locator backLink, initialisé dans le constructeur : rôle link, « Retour à la liste ».
  readonly backLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Nouvelle opportunité' });
    this.titleField = page.getByRole('textbox', { name: 'Titre' });
    this.amountField = page.getByRole('spinbutton', { name: 'Montant' });
    this.statusGroup = page.getByRole('group', { name: 'Statut' });
    this.saveButton = page.getByRole('button', { name: 'Enregistrer' });
    this.editHeading = page.getByRole('heading', { name: "Modifier l'opportunité" });
    this.backLink = page.getByRole('link', { name: 'Retour à la liste' });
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

  // 6. Action updateOpportunity, qui reçoit title et amount : remplacer le titre et le montant avec fill(), qui vide le champ avant
  //    d'écrire, puis cliquer sur « Enregistrer ».
  async updateOpportunity(opportunity: { title: string; amount: number }): Promise<void> {
    await this.titleField.fill(opportunity.title);
    await this.amountField.fill(String(opportunity.amount));
    await this.saveButton.click();
  }

  // 7. Action goBackToList : cliquer sur le lien « Retour à la liste ».
  //    Si la saisie n'est pas enregistrée, la question « Quitter sans enregistrer ? » s'ouvre (OPP-05).
  async goBackToList(): Promise<void> {
    await this.backLink.click();
  }

  // 2. Action open : ouvrir /opportunities/new.
  async open(): Promise<void> {
    await this.page.goto('/opportunities/new');
  }
}
