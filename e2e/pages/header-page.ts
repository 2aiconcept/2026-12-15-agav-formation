import { Locator, Page } from '@playwright/test';

// HeaderPage : l'en-tête, présent sur tous les écrans de la zone connectée.
export class HeaderPage {
  // 1. Locators : banner (rôle banner, l'élément header), et logoutButton (rôle button, « Déconnexion ») cherché dans banner.
  readonly banner: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.banner = page.getByRole('banner');
    this.logoutButton = this.banner.getByRole('button', { name: 'Déconnexion' });
  }

  // 2. Action logOut : cliquer sur « Déconnexion ».
  async logOut(): Promise<void> {
    await this.logoutButton.click();
  }
}
