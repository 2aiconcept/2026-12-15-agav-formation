// LoginPage : l'écran de connexion. Un page object contient les locators et les actions de l'utilisateur, jamais d'assertion.
export class LoginPage {
  // 1. Locators en lecture seule, déclarés ici et initialisés dans le constructeur, qui reçoit la page de Playwright :
  //    title (rôle heading, « Bon retour »), email et password (par leur libellé), submitButton (rôle button, « Se connecter »),
  //    errorMessage (rôle alert).

  // 2. Action open : ouvrir /login. L'adresse n'est écrite qu'ici, jamais dans un test.

  // 3. Action logIn : remplir l'e-mail et le mot de passe reçus, puis cliquer sur « Se connecter ».
}
