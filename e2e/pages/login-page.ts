import { Locator, Page } from '@playwright/test';

// LoginPage : l'écran de connexion. Un page object contient les locators et les actions de l'utilisateur, jamais d'assertion.
export class LoginPage {
  // 1. Locators en lecture seule, déclarés ici et initialisés dans le constructeur, qui reçoit la page de Playwright :
  //    title (rôle heading, « Bon retour »), email et password (par leur libellé), submitButton (rôle button, « Se connecter »),
  //    errorMessage (rôle alert).
  readonly title: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Bon retour' });
    this.email = page.getByLabel('E-mail');
    this.password = page.getByLabel('Mot de passe');
    this.submitButton = page.getByRole('button', { name: 'Se connecter' });
    this.errorMessage = page.getByRole('alert');
  }

  // 2. Action open : ouvrir /login. L'adresse n'est écrite qu'ici, jamais dans un test.
  async open(): Promise<void> {
    await this.page.goto('/login');
  }

  // 3. Action logIn : remplir l'e-mail et le mot de passe reçus, puis cliquer sur « Se connecter ».
  async logIn(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }
}
