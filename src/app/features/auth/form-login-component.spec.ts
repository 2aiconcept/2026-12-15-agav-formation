import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginInput } from '../../core/auth/auth-model';
import { FormLoginComponent } from './form-login-component';

// FormLoginComponent est testé seul, sans API ni session : on remplit les champs, on envoie, puis on lit l'écran ou l'output.
describe('FormLoginComponent', () => {
  let fixture: ComponentFixture<FormLoginComponent>;
  let screen: HTMLElement;
  let loginSpy: ReturnType<typeof vi.fn<(credentials: LoginInput) => void>>;

  // beforeEach : créer le composant avec TestBed.createComponent, puis attendre le premier affichage avec whenStable().
  //              S'abonner à l'output login avec une fausse fonction vi.fn(), pour savoir ce que le formulaire envoie à la page.
  beforeEach(async () => {
    fixture = TestBed.createComponent(FormLoginComponent);
    screen = fixture.nativeElement;
    loginSpy = vi.fn<(credentials: LoginInput) => void>();
    fixture.componentInstance.login.subscribe(loginSpy);
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier : retrouver un champ par son libellé, le remplir comme un utilisateur (valeur, puis événement input),
  // le quitter (événement blur), et cliquer sur « Se connecter ».
  function getField(label: string): HTMLInputElement {
    const labels = Array.from(screen.querySelectorAll('label'));
    return labels.find((element) => element.textContent === label)?.control as HTMLInputElement;
  }

  async function fillField(label: string, value: string): Promise<void> {
    const field = getField(label);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function leaveField(label: string): Promise<void> {
    getField(label).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function submitForm(): Promise<void> {
    screen.querySelector('button')?.click();
    await fixture.whenStable();
  }

  function countText(text: string): number {
    return (screen.textContent ?? '').split(text).length - 1;
  }

  describe('when the form is valid', () => {
    it('AUTH-02 sends the credentials when the form is valid', async () => {
      // Préparer : remplir l'e-mail avec user@test.com et le mot de passe avec password123.
      await fillField('E-mail', 'user@test.com');
      await fillField('Mot de passe', 'password123');

      // Agir : cliquer sur « Se connecter ».
      await submitForm();

      // Vérifier : l'output login a envoyé une seule fois cet e-mail et ce mot de passe.
      expect(loginSpy).toHaveBeenCalledExactlyOnceWith({
        email: 'user@test.com',
        password: 'password123',
      });
    });
  });

  describe('when the form is invalid', () => {
    it('AUTH-02 shows no error when the page opens', () => {
      // Préparer et agir : rien à faire, le formulaire vient de s'afficher.
      // Vérifier : aucun des deux messages d'erreur n'est à l'écran, alors que les champs sont vides.
      expect(getField('E-mail').value).toBe('');
      expect(getField('Mot de passe').value).toBe('');
      expect(countText('Ce champ est obligatoire.')).toBe(0);
      expect(countText("L'e-mail n'est pas valide.")).toBe(0);
    });

    it.each([
      { field: 'E-mail', value: '', message: 'Ce champ est obligatoire.' },
      { field: 'E-mail', value: 'abc', message: "L'e-mail n'est pas valide." },
      { field: 'Mot de passe', value: '', message: 'Ce champ est obligatoire.' },
    ])('AUTH-02 shows "$message" when leaving $field with "$value"', async ({ field, value, message }) => {
      // Préparer : remplir le champ du cas avec sa valeur.
      await fillField(field, value);

      // Agir : quitter ce champ.
      await leaveField(field);

      // Vérifier : le message du cas s'affiche, une seule fois. L'autre champ, pas encore visité, ne montre pas d'erreur.
      expect(countText(message)).toBe(1);
    });

    it('AUTH-02 shows the errors and sends nothing when the form is empty', async () => {
      // Préparer : rien à faire, les deux champs sont vides.
      // Agir : cliquer sur « Se connecter ».
      await submitForm();

      // Vérifier : « Ce champ est obligatoire. » s'affiche deux fois, une par champ.
      expect(countText('Ce champ est obligatoire.')).toBe(2);
      // Vérifier : l'output login n'a rien envoyé.
      expect(loginSpy).not.toHaveBeenCalled();
    });
  });
});
