import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { Component, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { normalizeSpaces } from '../../../testing/normalize-spaces-util';
import { createOpportunityApiFakes } from '../../../testing/opportunity-api-fakes';
import { createOpportunity } from '../../../testing/opportunity-factory';
import { Opportunity } from '../../data-access/opportunities/opportunity-model';
import { ConfirmDialogService } from '../../shared/confirm-dialog-service';
import { OpportunitiesStore } from './opportunities-store';
import { PageOpportunityListComponent } from './page-opportunity-list-component';

// Les règles du français et LOCALE_ID, comme dans app.config.ts, que le TestBed ne charge pas : sans eux, « €260,000 ».
registerLocaleData(localeFr);

// Composant vide : il remplace la page de création dans la route du test.
@Component({ selector: 'app-empty-page', template: '' })
class EmptyPageComponent {}

// PageOpportunityListComponent est testée avec le vrai store, ses vrais composants enfants et le vrai routeur. Seule l'API est remplacée.
// Le test ouvre /opportunities avec RouterTestingHarness, comme dans l'application, puis lit l'écran.
describe('PageOpportunityListComponent', () => {
  // 4. Fausses API : créées par createOpportunityApiFakes().
  const { opportunityApi: fakeOpportunityApi, companyApi: fakeCompanyApi, contactApi: fakeContactApi, providers: fakeApiProviders } =
    createOpportunityApiFakes();

  // 5. beforeEach : fournir au TestBed les fausses API et le routeur, avec une route opportunities qui affiche la page
  //    et fournit OpportunitiesStore, comme opportunities.routes.ts, et une route opportunities/new vers un composant vide.
  //    Par défaut, les fausses API répondent tout de suite : quatre opportunités, le client TechVision, le contact Marie Dupont.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...fakeApiProviders,
        { provide: LOCALE_ID, useValue: 'fr-FR' },
        provideRouter([
          {
            path: 'opportunities',
            providers: [OpportunitiesStore],
            children: [
              { path: '', component: PageOpportunityListComponent },
              { path: 'new', component: EmptyPageComponent },
            ],
          },
        ]),
      ],
    });
    fakeOpportunityApi.getAll.mockReturnValue(of(createFourOpportunities()));
    fakeCompanyApi.getAll.mockReturnValue(of([createCompany()]));
    fakeContactApi.getAll.mockReturnValue(of([createContact()]));
  });

  // Quatre opportunités : 85 000, 120 000, 35 000 et 20 000, soit 260 000 au total.
  // Chacune a son propre titre : après une suppression, on vérifie que le titre supprimé a disparu.
  // 1. Donner un statut à chacune : Prospect pour 85 000, En cours pour 120 000 et 35 000, Gagne pour 20 000. Aucune n'est Perdu.
  //    Les montants ne changent pas : le résumé reste « 4 opportunités · 260 000 € ».
  function createFourOpportunities(): Opportunity[] {
    return [
      createOpportunity({ id: 1, statut: 'Prospect', montant: 85000 }),
      createOpportunity({ id: 2, titre: 'Plateforme data et IA', statut: 'En cours', montant: 120000 }),
      createOpportunity({ id: 3, titre: 'Refonte site e-commerce', statut: 'En cours', montant: 35000 }),
      createOpportunity({ id: 4, titre: 'Application mobile terrain', statut: 'Gagne', montant: 20000 }),
    ];
  }

  // 6. Fonction d'aide : ouvrir /opportunities avec RouterTestingHarness.create() et navigateByUrl(), puis renvoyer l'élément affiché.
  //    Chaque test prépare d'abord les réponses, puis appelle cette fonction : ouvrir la page lance le chargement.
  async function openPage(): Promise<HTMLElement> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/opportunities');
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  // Fonctions d'aide de lecture : le lien « Nouvelle opportunité », retrouvé par son texte, et le paragraphe du résumé.
  function getNewOpportunityLink(screen: HTMLElement): HTMLAnchorElement | undefined {
    return Array.from(screen.querySelectorAll('a')).find((link) => link.textContent?.trim() === 'Nouvelle opportunité');
  }

  function getSummary(screen: HTMLElement): string | null {
    const paragraph = screen.querySelector('p');
    return paragraph ? normalizeSpaces(paragraph.textContent ?? '') : null;
  }

  describe('when the opportunities are loaded', () => {
    it('OPP-01 shows the title and the link to create an opportunity', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : le titre de niveau 1 vaut « Opportunités ».
      expect(screen.querySelector('h1')?.textContent?.trim()).toBe('Opportunités');
      // Vérifier : le lien « Nouvelle opportunité » a l'adresse /opportunities/new.
      expect(getNewOpportunityLink(screen)?.getAttribute('href')).toBe('/opportunities/new');
    });

    it.each([
      { case: 'four opportunities', opportunities: createFourOpportunities, summary: '4 opportunités · 260 000 €' },
      { case: 'one opportunity', opportunities: () => [createOpportunity({ montant: 85000 })], summary: '1 opportunité · 85 000 €' },
      { case: 'no opportunity', opportunities: () => [], summary: '0 opportunité · 0 €' },
    ])('OPP-01 shows the summary "$summary"', async ({ opportunities, summary }) => {
      // Préparer : la fausse API des opportunités répond avec les opportunités du cas :
      //            quatre (85 000, 120 000, 35 000 et 20 000), une seule à 85 000, ou une liste vide.
      fakeOpportunityApi.getAll.mockReturnValue(of(opportunities()));

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : le paragraphe du résumé, lu avec normalizeSpaces(), vaut le résumé du cas.
      expect(getSummary(screen)).toBe(summary);
    });
  });

  describe('while the opportunities are loading', () => {
    it('OPP-01 shows the loading indicator and hides the summary while loading', async () => {
      // Préparer : la fausse API des opportunités renvoie un Subject, qui ne répond pas.
      fakeOpportunityApi.getAll.mockReturnValue(new Subject<Opportunity[]>());

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : l'élément de rôle status est affiché, le lien « Nouvelle opportunité » aussi, et aucun résumé.
      expect(screen.querySelector('[role="status"]')).not.toBeNull();
      expect(getNewOpportunityLink(screen)).toBeDefined();
      expect(getSummary(screen)).toBeNull();
    });
  });

  describe('when the API fails', () => {
    it('OPP-01 shows an error and hides the summary when the opportunities cannot be loaded', async () => {
      // Préparer : la fausse API des opportunités échoue avec throwError().
      fakeOpportunityApi.getAll.mockReturnValue(throwError(() => new Error('API indisponible')));

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : l'élément de rôle alert affiche « Impossible de charger les opportunités. ».
      expect(screen.querySelector('[role="alert"]')?.textContent?.trim()).toBe('Impossible de charger les opportunités.');
      // Vérifier : le lien « Nouvelle opportunité » est affiché, et aucun résumé.
      expect(getNewOpportunityLink(screen)).toBeDefined();
      expect(getSummary(screen)).toBeNull();
    });
  });

  describe('status cards', () => {
    // 2. Fonction d'aide : retrouver une carte par le texte de son titre h2, puis lire son nombre, son montant
    //    (avec normalizeSpaces) et sa part (aria-valuenow de l'élément de rôle progressbar). Renvoyer ces trois valeurs.
    function readCard(screen: HTMLElement, title: string): { count: number; total: string; share: string | null } {
      const heading = Array.from(screen.querySelectorAll('h2')).find((element) => element.textContent?.trim() === title);
      const card = heading?.parentElement?.parentElement as HTMLElement;
      return {
        count: Number.parseInt(heading?.nextElementSibling?.textContent ?? '', 10),
        total: normalizeSpaces(card.querySelector('p')?.textContent ?? ''),
        share: card.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow') ?? null,
      };
    }

    function readCardTitles(screen: HTMLElement): string[] {
      return Array.from(screen.querySelectorAll('h2')).map((heading) => heading.textContent?.trim() ?? '');
    }

    it('OPP-01 shows one card per status with its count and total', async () => {
      // Préparer : rien à changer, les quatre opportunités par défaut.
      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : les titres des cartes sont, dans l'ordre, Prospect, En cours, Gagné et Perdu.
      expect(readCardTitles(screen)).toEqual(['Prospect', 'En cours', 'Gagné', 'Perdu']);
      // Vérifier : Prospect 1 et « 85 000 € », En cours 2 et « 155 000 € », Gagné 1 et « 20 000 € », Perdu 0 et « 0 € ».
      expect(readCard(screen, 'Prospect')).toMatchObject({ count: 1, total: '85 000 €' });
      expect(readCard(screen, 'En cours')).toMatchObject({ count: 2, total: '155 000 €' });
      expect(readCard(screen, 'Gagné')).toMatchObject({ count: 1, total: '20 000 €' });
      expect(readCard(screen, 'Perdu')).toMatchObject({ count: 0, total: '0 €' });
    });

    it('COM-01 shows "Gagné" with an accent', async () => {
      // Préparer : rien à changer, une des quatre opportunités a le statut Gagne, sans accent.
      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : une carte a le titre « Gagné », avec accent, et son nombre vaut 1.
      expect(readCardTitles(screen)).toContain('Gagné');
      expect(readCard(screen, 'Gagné').count).toBe(1);
    });

    it('OPP-01 sizes each bar with the share of its status', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : la part vaut 25 pour Prospect, 50 pour En cours, 25 pour Gagné et 0 pour Perdu.
      expect(readCard(screen, 'Prospect').share).toBe('25');
      expect(readCard(screen, 'En cours').share).toBe('50');
      expect(readCard(screen, 'Gagné').share).toBe('25');
      expect(readCard(screen, 'Perdu').share).toBe('0');
    });

    it.each([
      { case: 'while loading', answer: 'pending' },
      { case: 'when the opportunities cannot be loaded', answer: 'error' },
    ])('OPP-01 hides the cards $case', async ({ answer }) => {
      // Préparer : la fausse API des opportunités ne répond pas (un Subject), ou échoue (throwError), selon le cas.
      fakeOpportunityApi.getAll.mockReturnValue(
        answer === 'pending' ? new Subject<Opportunity[]>() : throwError(() => new Error('API indisponible')),
      );

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : aucune carte : aucun élément de rôle progressbar.
      expect(screen.querySelectorAll('[role="progressbar"]')).toHaveLength(0);
    });
  });

  describe('opportunities table', () => {
    // 3. Fonction d'aide : lire les lignes du tableau, chacune sous forme d'un tableau de textes, une case par colonne,
    //    lus avec normalizeSpaces(). Renvoyer un tableau vide s'il n'y a pas de tableau.
    function readRows(screen: HTMLElement): string[][] {
      return Array.from(screen.querySelectorAll('tbody tr')).map((row) =>
        Array.from(row.querySelectorAll('th, td')).map((cell) => normalizeSpaces(cell.textContent ?? '')),
      );
    }

    function findByLabel(screen: HTMLElement, label: string): Element | null {
      return screen.querySelector(`[aria-label="${label}"]`);
    }

    it('OPP-01 shows one row per opportunity with its details and its buttons', async () => {
      // Préparer : rien à changer, les quatre opportunités par défaut, avec le client TechVision et le contact Marie Dupont.
      // Agir : ouvrir la page.
      const screen = await openPage();
      const rows = readRows(screen);

      // Vérifier : le tableau a quatre lignes.
      expect(rows).toHaveLength(4);
      // Vérifier : la première ligne commence par « Migration Cloud AWS », puis « Prospect », « 85 000 € », « TechVision » et « Marie Dupont ».
      expect(rows[0][0]).toMatch(/^Migration Cloud AWS/);
      expect(rows[0].slice(1, 5)).toEqual(['Prospect', '85 000 €', 'TechVision', 'Marie Dupont']);
      // Vérifier : elle a un lien « Modifier Migration Cloud AWS » et un bouton « Supprimer Migration Cloud AWS », retrouvés par aria-label.
      expect(findByLabel(screen, 'Modifier Migration Cloud AWS')?.tagName).toBe('A');
      expect(findByLabel(screen, 'Supprimer Migration Cloud AWS')?.tagName).toBe('BUTTON');
    });

    it('OPP-01 shows "—" when the company or the contact is missing', async () => {
      // Préparer : une seule opportunité, sans client (entreprise_id à null) et avec un contact introuvable (contact_id à 99).
      fakeOpportunityApi.getAll.mockReturnValue(of([createOpportunity({ entreprise_id: null, contact_id: 99 })]));

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : dans sa ligne, les cases Client et Contact valent « — ».
      expect(readRows(screen)[0].slice(3, 5)).toEqual(['—', '—']);
    });

    it('OPP-01 links "Modifier" to the edit page of the opportunity', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : le lien « Modifier Migration Cloud AWS » a l'adresse /opportunities/1/edit.
      expect(findByLabel(screen, 'Modifier Migration Cloud AWS')?.getAttribute('href')).toBe('/opportunities/1/edit');
    });

    it('OPP-01 shows "Aucune opportunité pour le moment." instead of the table when there is no opportunity', async () => {
      // Préparer : la fausse API des opportunités répond avec une liste vide.
      fakeOpportunityApi.getAll.mockReturnValue(of([]));

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : le message « Aucune opportunité pour le moment. » est affiché, et il n'y a aucun tableau.
      expect(screen.textContent).toContain('Aucune opportunité pour le moment.');
      expect(screen.querySelector('table')).toBeNull();
    });

    it.each([
      { case: 'while loading', answer: 'pending' },
      { case: 'when the opportunities cannot be loaded', answer: 'error' },
    ])('OPP-01 hides the table $case', async ({ answer }) => {
      // Préparer : la fausse API des opportunités ne répond pas (un Subject), ou échoue (throwError), selon le cas.
      fakeOpportunityApi.getAll.mockReturnValue(
        answer === 'pending' ? new Subject<Opportunity[]>() : throwError(() => new Error('API indisponible')),
      );

      // Agir : ouvrir la page.
      const screen = await openPage();

      // Vérifier : il n'y a ni tableau, ni message de liste vide.
      expect(screen.querySelector('table')).toBeNull();
      expect(screen.textContent).not.toContain('Aucune opportunité pour le moment.');
    });
  });

  describe('deleting an opportunity', () => {
    // 4. Avant chaque test : la fausse API répond à delete tout de suite avec of(undefined). Récupérer ConfirmDialogService avec TestBed.inject() :
    //    le test lit la question avec request(), et répond comme l'utilisateur avec answer(). La boîte elle-même est dans AppComponent.
    let confirmDialog: ConfirmDialogService;

    beforeEach(() => {
      fakeOpportunityApi.delete.mockReturnValue(of(undefined));
      confirmDialog = TestBed.inject(ConfirmDialogService);
    });

    // 5. Fonction d'aide : ouvrir la page, puis cliquer sur le bouton « Supprimer Migration Cloud AWS », retrouvé par aria-label.
    async function openPageAndClickDelete(): Promise<HTMLElement> {
      const screen = await openPage();
      (screen.querySelector('[aria-label="Supprimer Migration Cloud AWS"]') as HTMLButtonElement).click();
      return screen;
    }

    function countRows(screen: HTMLElement): number {
      return screen.querySelectorAll('tbody tr').length;
    }

    it('OPP-04 asks for confirmation with the title of the opportunity', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page et cliquer sur « Supprimer Migration Cloud AWS ».
      await openPageAndClickDelete();

      // Vérifier : la question en cours a le titre « Supprimer l'opportunité ? », le message « Migration Cloud AWS »,
      //            les boutons « Supprimer » et « Annuler », et danger à vrai. Rien n'est encore supprimé.
      expect(confirmDialog.request()).toMatchObject({
        title: "Supprimer l'opportunité ?",
        message: 'Migration Cloud AWS',
        confirmLabel: 'Supprimer',
        cancelLabel: 'Annuler',
        danger: true,
      });
      expect(fakeOpportunityApi.delete).not.toHaveBeenCalled();
    });

    it('OPP-04 removes the row and updates the summary after confirmation', async () => {
      // Préparer : rien à changer.
      // Agir : cliquer sur « Supprimer Migration Cloud AWS », puis répondre oui avec answer(true), et attendre l'affichage.
      // vi.waitFor : réessaie jusqu'à ce que l'écran soit à jour, car la page attend la réponse dans une Promise.
      const screen = await openPageAndClickDelete();
      confirmDialog.answer(true);
      await vi.waitFor(() => expect(countRows(screen)).toBe(3));

      // Vérifier : delete a été appelée avec 1, le tableau a trois lignes sans « Migration Cloud AWS »,
      //            et le résumé vaut « 3 opportunités · 175 000 € ».
      expect(fakeOpportunityApi.delete).toHaveBeenCalledExactlyOnceWith(1);
      expect(screen.querySelector('tbody')?.textContent).not.toContain('Migration Cloud AWS');
      expect(getSummary(screen)).toBe('3 opportunités · 175 000 €');
    });

    it('OPP-04 keeps the row when the user cancels', async () => {
      // Préparer : rien à changer.
      // Agir : cliquer sur « Supprimer Migration Cloud AWS », puis répondre non avec answer(false), et attendre l'affichage.
      const screen = await openPageAndClickDelete();
      confirmDialog.answer(false);
      await new Promise((resolve) => setTimeout(resolve));

      // Vérifier : delete n'a jamais été appelée, et le tableau a toujours quatre lignes.
      expect(fakeOpportunityApi.delete).not.toHaveBeenCalled();
      expect(countRows(screen)).toBe(4);
    });

    it('OPP-04 shows an error and keeps the row when the deletion fails', async () => {
      // Préparer : la fausse API delete échoue avec throwError().
      fakeOpportunityApi.delete.mockReturnValue(throwError(() => new Error('API indisponible')));

      // Agir : cliquer sur « Supprimer Migration Cloud AWS », puis répondre oui, et attendre l'affichage.
      const screen = await openPageAndClickDelete();
      confirmDialog.answer(true);
      await vi.waitFor(() => expect(screen.textContent).toContain('La suppression a échoué.'));

      // Vérifier : « La suppression a échoué. » est affiché, et le tableau a toujours quatre lignes.
      expect(screen.querySelector('[role="alert"]')?.textContent?.trim()).toBe('La suppression a échoué.');
      expect(countRows(screen)).toBe(4);
    });
  });
});
