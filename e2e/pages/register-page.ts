import { Locator, Page } from '@playwright/test';

// RegisterPage : l'écran d'inscription.
export class RegisterPage {
  // 1. Locators : firstName, lastName, email et password (par leur libellé), submitButton (rôle button, « Créer mon compte »).
  //    Pour « Nom », ajouter exact: true : sans cela, getByLabel trouve aussi « Prénom », qui contient « nom ».
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByLabel('Prénom');
    this.lastName = page.getByLabel('Nom', { exact: true });
    this.email = page.getByLabel('E-mail');
    this.password = page.getByLabel('Mot de passe');
    this.submitButton = page.getByRole('button', { name: 'Créer mon compte' });
  }

  // 2. Action open : ouvrir /register.
  async open(): Promise<void> {
    await this.page.goto('/register');
  }

  // 3. Action createAccount : remplir les quatre champs avec les valeurs reçues, puis cliquer sur « Créer mon compte ».
  async createAccount(account: { firstName: string; lastName: string; email: string; password: string }): Promise<void> {
    await this.firstName.fill(account.firstName);
    await this.lastName.fill(account.lastName);
    await this.email.fill(account.email);
    await this.password.fill(account.password);
    await this.submitButton.click();
  }
}
