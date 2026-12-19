import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialogComponent } from './confirm-dialog-component';
import { ConfirmDialogService } from './confirm-dialog-service';

// ConfirmDialogComponent est testé avec le vrai ConfirmDialogService : le test pose une question comme le fera une page,
// puis lit la boîte et clique. showModal() et close() sont simulés par test-setup.ts : on lit la propriété open du <dialog>.
describe('ConfirmDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let screen: HTMLElement;
  let service: ConfirmDialogService;

  // beforeEach : créer le composant avec TestBed.createComponent, récupérer le service avec TestBed.inject(),
  //              puis attendre le premier affichage avec whenStable().
  beforeEach(async () => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    screen = fixture.nativeElement;
    service = TestBed.inject(ConfirmDialogService);
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier : poser une question avec confirm(), avec danger à vrai par défaut, puis attendre whenStable()
  // et renvoyer la Promise de la réponse ; retrouver le <dialog> ; retrouver un bouton par son texte.
  // La Promise de la réponse est renvoyée dans un objet : une fonction async qui renverrait directement une Promise
  // l'attendrait avant de se terminer, donc attendrait la réponse de l'utilisateur, et le test resterait bloqué.
  async function askToDelete(danger = true): Promise<{ response: Promise<boolean> }> {
    const answer = service.confirm({
      title: "Supprimer l'opportunité ?",
      message: 'Migration Cloud AWS',
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      danger,
    });
    await fixture.whenStable();
    return { response: answer };
  }

  function getDialog(): HTMLDialogElement {
    return screen.querySelector('dialog') as HTMLDialogElement;
  }

  function getButton(text: string): HTMLButtonElement | undefined {
    return Array.from(screen.querySelectorAll('button')).find((button) => button.textContent?.trim() === text);
  }

  it('OPP-04 opens the dialog with the question', async () => {
    // Préparer : rien à faire, la boîte est fermée.
    expect(getDialog().open).toBe(false);

    // Agir : poser la question « Supprimer l'opportunité ? », avec le message « Migration Cloud AWS ».
    await askToDelete();

    // Vérifier : le <dialog> est ouvert, et affiche le titre, le message, et les boutons « Annuler » et « Supprimer ».
    expect(getDialog().open).toBe(true);
    expect(screen.querySelector('h2')?.textContent?.trim()).toBe("Supprimer l'opportunité ?");
    expect(screen.querySelector('p')?.textContent?.trim()).toBe('Migration Cloud AWS');
    expect(getButton('Annuler')).toBeDefined();
    expect(getButton('Supprimer')).toBeDefined();
  });

  it.each([
    { button: 'Supprimer', answer: true },
    { button: 'Annuler', answer: false },
  ])('OPP-04 answers $answer when the user clicks "$button"', async ({ button, answer }) => {
    // Préparer : poser la question, et garder sa Promise.
    const { response } = await askToDelete();

    // Agir : cliquer sur le bouton du cas, puis attendre whenStable().
    getButton(button)?.click();
    await fixture.whenStable();

    // Vérifier : la Promise se termine avec la réponse du cas, et le <dialog> est fermé.
    await expect(response).resolves.toBe(answer);
    expect(getDialog().open).toBe(false);
  });

  it('OPP-05 answers false when the user presses Escape', async () => {
    // Préparer : poser la question, et garder sa Promise.
    const { response } = await askToDelete();

    // Agir : envoyer au <dialog> l'événement cancel, comme le navigateur à la touche Échap.
    getDialog().dispatchEvent(new Event('cancel'));

    // Vérifier : la Promise se termine avec false.
    await expect(response).resolves.toBe(false);
  });

  it.each([
    { danger: true, color: 'red', expectedClass: 'btn-danger' },
    { danger: false, color: 'blue', expectedClass: 'btn-primary' },
  ])('OPP-04 shows a $color confirm button when danger is $danger', async ({ danger, expectedClass }) => {
    // Préparer et agir : poser la question, avec danger à la valeur du cas.
    await askToDelete(danger);

    // Vérifier : le bouton « Supprimer » a la classe du cas. La classe est lue ici, car la couleur est le comportement demandé par OPP-04.
    expect(getButton('Supprimer')?.classList).toContain(expectedClass);
  });
});
