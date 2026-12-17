import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createUserProfile } from '../../../testing/auth-factory';
import { UserProfile } from '../auth/auth-model';
import { UserConnectedComponent } from './user-connected-component';

// UserConnectedComponent est testé seul, sans session ni routeur : le test joue le rôle de l'en-tête, qui fournit l'utilisateur et écoute le clic.
describe('UserConnectedComponent', () => {
  let fixture: ComponentFixture<UserConnectedComponent>;
  let screen: HTMLElement;
  let logoutSpy: ReturnType<typeof vi.fn<() => void>>;

  // beforeEach : créer le composant avec TestBed.createComponent, et s'abonner à l'output logout avec une fausse fonction vi.fn().
  //              Ne pas attendre l'affichage ici : l'input user est obligatoire, et chaque test fournit le sien.
  beforeEach(() => {
    fixture = TestBed.createComponent(UserConnectedComponent);
    screen = fixture.nativeElement;
    logoutSpy = vi.fn<() => void>();
    fixture.componentInstance.logout.subscribe(logoutSpy);
  });

  // Fonction d'aide du fichier : fournir l'utilisateur avec setInput(), comme le fait l'en-tête, puis attendre l'affichage avec whenStable().
  async function showUser(user: UserProfile): Promise<void> {
    fixture.componentRef.setInput('user', user);
    await fixture.whenStable();
  }

  it('COM-04 shows the name and the email of the user', async () => {
    // Préparer : l'utilisateur de createUserProfile(), Angular Stagiaire, user@test.com.
    const user = createUserProfile();

    // Agir : l'afficher avec la fonction d'aide.
    await showUser(user);

    // Vérifier : « Angular Stagiaire » et « user@test.com » sont à l'écran.
    expect(screen.textContent).toContain('Angular Stagiaire');
    expect(screen.textContent).toContain('user@test.com');
  });

  it.each([
    { prenom: 'Angular', nom: 'Stagiaire', initials: 'AS' },
    { prenom: 'marie', nom: 'durand', initials: 'MD' },
    { prenom: 'Jean-Pierre', nom: 'Martin', initials: 'JM' },
  ])('COM-04 shows $initials for $prenom $nom', async ({ prenom, nom, initials }) => {
    // Préparer : un utilisateur de createUserProfile(), avec le prénom et le nom du cas.
    const user = createUserProfile({ prenom, nom });

    // Agir : l'afficher avec la fonction d'aide.
    await showUser(user);

    // Vérifier : le rond affiche exactement les initiales du cas.
    // Le rond est le seul élément masqué aux lecteurs d'écran : on le retrouve par son attribut aria-hidden, pas par une classe CSS.
    expect(screen.querySelector('[aria-hidden="true"]')?.textContent).toBe(initials);
  });

  it('AUTH-05 tells the header when the user clicks on the logout button', async () => {
    // Préparer : afficher l'utilisateur de createUserProfile().
    await showUser(createUserProfile());

    // Agir : cliquer sur « Déconnexion ».
    screen.querySelector('button')?.click();

    // Vérifier : l'output logout a été émis une seule fois.
    expect(logoutSpy).toHaveBeenCalledOnce();
  });
});
