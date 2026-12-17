import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterInput } from '../../core/auth/auth-model';
import { FormRegisterComponent } from './form-register-component';

// FormRegisterComponent est testé seul, sans API ni session : on remplit les champs, on envoie, puis on lit l'écran ou l'output.
describe('FormRegisterComponent', () => {
  let fixture: ComponentFixture<FormRegisterComponent>;
  let screen: HTMLElement;
  let registerSpy: ReturnType<typeof vi.fn<(input: RegisterInput) => void>>;

  // beforeEach : créer le composant avec TestBed.createComponent, puis attendre le premier affichage avec whenStable().
  //              S'abonner à l'output register avec une fausse fonction vi.fn(), pour savoir ce que le formulaire envoie à la page.
  beforeEach(async () => {
    fixture = TestBed.createComponent(FormRegisterComponent);
    screen = fixture.nativeElement;
    registerSpy = vi.fn<(input: RegisterInput) => void>();
    fixture.componentInstance.register.subscribe(registerSpy);
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier : retrouver un champ par son libellé, le remplir comme un utilisateur (valeur, puis événement input),
  // le quitter (événement blur), cliquer sur « Créer mon compte », et compter combien de fois un texte est affiché.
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
    it('AUTH-01 sends the registration data when the form is valid', async () => {
      // Préparer : remplir Prénom avec Marie, Nom avec Durand, E-mail avec marie.durand@test.com et Mot de passe avec abcdef.
      //            abcdef fait exactement 6 caractères : c'est le plus court mot de passe accepté.
      await fillField('Prénom', 'Marie');
      await fillField('Nom', 'Durand');
      await fillField('E-mail', 'marie.durand@test.com');
      await fillField('Mot de passe', 'abcdef');

      // Agir : cliquer sur « Créer mon compte ».
      await submitForm();

      // Vérifier : l'output register a envoyé une seule fois ces quatre valeurs, sous les noms de l'API (prenom, nom, email, password).
      expect(registerSpy).toHaveBeenCalledExactlyOnceWith({
        prenom: 'Marie',
        nom: 'Durand',
        email: 'marie.durand@test.com',
        password: 'abcdef',
      });
    });
  });

  describe('when the form is invalid', () => {
    it('AUTH-01 shows no error when the page opens', () => {
      // Préparer et agir : rien à faire, le formulaire vient de s'afficher.
      // Vérifier : les quatre champs sont vides, et aucun des trois messages d'erreur n'est à l'écran.
      expect(getField('Prénom').value).toBe('');
      expect(getField('Nom').value).toBe('');
      expect(getField('E-mail').value).toBe('');
      expect(getField('Mot de passe').value).toBe('');
      expect(countText('Ce champ est obligatoire.')).toBe(0);
      expect(countText("L'e-mail n'est pas valide.")).toBe(0);
      expect(countText('Le mot de passe doit contenir au moins 6 caractères.')).toBe(0);
    });

    it.each([
      { field: 'Prénom', value: '', message: 'Ce champ est obligatoire.' },
      { field: 'Nom', value: '', message: 'Ce champ est obligatoire.' },
      { field: 'E-mail', value: '', message: 'Ce champ est obligatoire.' },
      { field: 'E-mail', value: 'abc', message: "L'e-mail n'est pas valide." },
      { field: 'Mot de passe', value: '', message: 'Ce champ est obligatoire.' },
      { field: 'Mot de passe', value: 'abcde', message: 'Le mot de passe doit contenir au moins 6 caractères.' },
    ])('AUTH-01 shows "$message" when leaving $field with "$value"', async ({ field, value, message }) => {
      // Préparer : remplir le champ du cas avec sa valeur.
      await fillField(field, value);

      // Agir : quitter ce champ.
      await leaveField(field);

      // Vérifier : le message du cas s'affiche une seule fois, sous le champ quitté. Les autres champs, pas encore visités, ne montrent pas d'erreur.
      expect(getField(field).parentElement?.textContent).toContain(message);
      expect(countText(message)).toBe(1);
    });

    it('AUTH-01 shows the errors and sends nothing when the form is empty', async () => {
      // Préparer : rien à faire, les quatre champs sont vides.
      // Agir : cliquer sur « Créer mon compte ».
      await submitForm();

      // Vérifier : « Ce champ est obligatoire. » s'affiche quatre fois, une par champ.
      expect(countText('Ce champ est obligatoire.')).toBe(4);
      // Vérifier : l'output register n'a rien envoyé.
      expect(registerSpy).not.toHaveBeenCalled();
    });
  });
});
