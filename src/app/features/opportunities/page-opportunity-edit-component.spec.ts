import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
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
import { PageOpportunityEditComponent } from './page-opportunity-edit-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';
import { unsavedChangesGuard } from './unsaved-changes-guard';

// Les règles du français et LOCALE_ID, comme dans app.config.ts : le résumé de la liste affiche des montants en euros.
registerLocaleData(localeFr);

// PageOpportunityEditComponent est testée avec le vrai store, le vrai formulaire, la vraie page liste et le vrai routeur.
// Seule l'API est remplacée. Le test ouvre /opportunities/1/edit, comme le lien « Modifier » de la liste.
describe('PageOpportunityEditComponent', () => {
  const { opportunityApi: fakeOpportunityApi, companyApi: fakeCompanyApi, contactApi: fakeContactApi, providers: fakeApiProviders } =
    createOpportunityApiFakes();

  // beforeEach : fournir les fausses API, la langue française et les routes, comme opportunities.routes.ts, avec withComponentInputBinding()
  //              pour que l'id de l'adresse arrive dans l'input id, comme dans app.config.ts.
  //              Par défaut, l'API répond avec deux opportunités : « Migration Cloud AWS », 85 000 (id 1), et 35 000 (id 2) ;
  //              getById(1) répond avec la première ; le client TechVision et le contact Marie Dupont.
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...fakeApiProviders,
        { provide: LOCALE_ID, useValue: 'fr-FR' },
        provideRouter(
          [
            {
              path: 'opportunities',
              providers: [OpportunitiesStore],
              children: [
                { path: '', component: PageOpportunityListComponent },
                // canDeactivate avec unsavedChangesGuard, comme dans opportunities.routes.ts (OPP-05).
                { path: ':id/edit', component: PageOpportunityEditComponent, canDeactivate: [unsavedChangesGuard] },
              ],
            },
          ],
          withComponentInputBinding(),
        ),
      ],
    });
    const migration = createOpportunity({ id: 1, titre: 'Migration Cloud AWS', montant: 85000 });
    fakeOpportunityApi.getAll.mockReturnValue(of([migration, createOpportunity({ id: 2, titre: 'Refonte site e-commerce', montant: 35000 })]));
    fakeOpportunityApi.getById.mockReturnValue(of(migration));
    fakeCompanyApi.getAll.mockReturnValue(of([createCompany()]));
    fakeContactApi.getAll.mockReturnValue(of([createContact()]));
  });

  // Fonctions d'aide du fichier, comme dans le spec de la page de création :
  // - openPage : ouvrir /opportunities/1/edit avec RouterTestingHarness, et garder le harness ;
  // - screen : l'élément affiché par le routeur ; getField : un champ retrouvé par le début de son libellé ;
  // - fillField, clickButton, currentUrl, getSummary et countText.
  let harness: RouterTestingHarness;

  async function openPage(): Promise<void> {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/opportunities/1/edit');
    await harness.fixture.whenStable();
  }

  function screen(): HTMLElement {
    return harness.routeNativeElement as HTMLElement;
  }

  function getField(label: string): HTMLInputElement | undefined {
    const labels = Array.from(screen().querySelectorAll('label'));
    return labels.find((element) => element.textContent?.trim().startsWith(label))?.control as HTMLInputElement | undefined;
  }

  async function fillField(label: string, value: string): Promise<void> {
    const field = getField(label) as HTMLInputElement;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
  }

  async function clickButton(text: string): Promise<void> {
    const buttons = Array.from(screen().querySelectorAll('button'));
    buttons.find((button) => button.textContent?.trim() === text)?.click();
    await harness.fixture.whenStable();
  }

  function currentUrl(): string {
    return TestBed.inject(Router).url;
  }

  function getSummary(): string {
    return normalizeSpaces(screen().querySelector('p')?.textContent ?? '');
  }

  // getSummaryCard : le texte de la carte « Récapitulatif », retrouvée par son nom (aria-labelledby), avec des espaces normalisés.
  function getSummaryCard(): string {
    const card = screen().querySelector('section[aria-labelledby="summary-title"]');
    return normalizeSpaces(card?.textContent ?? '');
  }

  // clickLabel : cliquer sur un libellé, par exemple celui d'un statut, puis attendre que l'écran se mette à jour.
  async function clickLabel(text: string): Promise<void> {
    const labels = Array.from(screen().querySelectorAll('label'));
    labels.find((label) => label.textContent?.trim() === text)?.click();
    await harness.fixture.whenStable();
  }

  // clickCancel : cliquer sur « Annuler » sans attendre que l'écran soit stable : quand la question s'ouvre,
  // la navigation attend la réponse de l'utilisateur, et l'écran ne se stabilise qu'après answerQuestion().
  function clickCancel(): void {
    const buttons = Array.from(screen().querySelectorAll('button'));
    buttons.find((button) => button.textContent?.trim() === 'Annuler')?.click();
  }

  // answerQuestion : attendre la question de la boîte de dialogue, puis y répondre, comme l'utilisateur (true : quitter, false : rester).
  async function answerQuestion(leave: boolean): Promise<void> {
    const confirmDialog = TestBed.inject(ConfirmDialogService);
    await vi.waitFor(() => expect(confirmDialog.request()).not.toBeNull());
    confirmDialog.answer(leave);
    await harness.fixture.whenStable();
  }

  function countText(text: string): number {
    return (screen().textContent ?? '').split(text).length - 1;
  }

  describe('loading the opportunity', () => {
    it('OPP-03 waits for the lists before showing the form', async () => {
      // Préparer : getById répond tout de suite, mais getAll des opportunités renvoie un Subject qui ne répond pas encore,
      //            comme quand on ouvre /opportunities/1/edit directement.
      const opportunities = new Subject<Opportunity[]>();
      fakeOpportunityApi.getAll.mockReturnValue(opportunities);

      // Agir : ouvrir la page, sans attendre la fin de la navigation.
      harness = await RouterTestingHarness.create();
      const navigation = harness.navigateByUrl('/opportunities/1/edit');

      // Vérifier : l'indicateur de chargement est affiché, et il n'y a pas encore de champ Titre.
      await vi.waitFor(() => expect(screen().querySelector('[role="status"]')).not.toBeNull());
      expect(getField('Titre')).toBeUndefined();

      // Agir : l'API répond.
      opportunities.next([createOpportunity({ id: 1, titre: 'Migration Cloud AWS', montant: 85000 })]);
      opportunities.complete();
      await navigation;
      await harness.fixture.whenStable();

      // Vérifier : le formulaire est affiché, prérempli.
      expect(getField('Titre')?.value).toBe('Migration Cloud AWS');
    });

    it('OPP-03 shows a loading indicator while the opportunity loads', async () => {
      // Préparer : getById renvoie un Subject qui ne répond pas encore.
      const response = new Subject<Opportunity>();
      fakeOpportunityApi.getById.mockReturnValue(response);

      // Agir : ouvrir la page, sans attendre la fin de la navigation : elle attend la réponse de l'API.
      harness = await RouterTestingHarness.create();
      const navigation = harness.navigateByUrl('/opportunities/1/edit');

      // Vérifier : l'élément de rôle status est affiché, et il n'y a pas de champ Titre.
      await vi.waitFor(() => expect(screen().querySelector('[role="status"]')).not.toBeNull());
      expect(getField('Titre')).toBeUndefined();

      // Terminer : l'API répond, pour que la navigation se termine avant la fin du test.
      response.next(createOpportunity({ id: 1 }));
      response.complete();
      await navigation;
    });

    it('OPP-03 loads the opportunity of the address and prefills the form', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      await openPage();

      // Vérifier : getById a été appelé avec 1 ; le titre « Modifier l'opportunité » est affiché ;
      //            le champ Titre contient « Migration Cloud AWS ».
      expect(fakeOpportunityApi.getById).toHaveBeenCalledExactlyOnceWith(1);
      expect(screen().querySelector('h1')?.textContent?.trim()).toBe("Modifier l'opportunité");
      expect(getField('Titre')?.value).toBe('Migration Cloud AWS');
    });

    it('OPP-03 shows "Impossible de charger l\'opportunité." instead of the form', async () => {
      // Préparer : getById échoue avec throwError(), comme pour une opportunité qui n'existe plus.
      fakeOpportunityApi.getById.mockReturnValue(throwError(() => new Error('Opportunité introuvable')));

      // Agir : ouvrir la page.
      await openPage();

      // Vérifier : « Impossible de charger l'opportunité. » est affiché, le lien « Retour à la liste » aussi, et il n'y a pas de champ Titre.
      expect(countText("Impossible de charger l'opportunité.")).toBe(1);
      expect(countText('Retour à la liste')).toBe(1);
      expect(getField('Titre')).toBeUndefined();
    });
  });

  describe('saving the changes', () => {
    it('OPP-03 goes back to the list, which shows the new values', async () => {
      // Préparer : update répond avec l'opportunité 1 modifiée, « Migration Cloud Azure », 85 000. Ouvrir la page.
      fakeOpportunityApi.update.mockReturnValue(of(createOpportunity({ id: 1, titre: 'Migration Cloud Azure', montant: 85000 })));
      await openPage();

      // Agir : remplacer le titre par « Migration Cloud Azure », puis cliquer sur « Enregistrer ».
      await fillField('Titre', 'Migration Cloud Azure');
      await clickButton('Enregistrer');

      // Vérifier : update a reçu 1 ; l'adresse est /opportunities ; la liste affiche « Migration Cloud Azure »
      //            et plus « Migration Cloud AWS » ; le résumé reste « 2 opportunités · 120 000 € ».
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      await harness.fixture.whenStable();
      expect(fakeOpportunityApi.update).toHaveBeenCalledExactlyOnceWith(1, expect.objectContaining({ titre: 'Migration Cloud Azure' }));
      expect(countText('Migration Cloud Azure')).toBe(1);
      expect(countText('Migration Cloud AWS')).toBe(0);
      expect(getSummary()).toBe('2 opportunités · 120 000 €');
    });

    it('OPP-03 shows "L\'enregistrement a échoué." and keeps the input', async () => {
      // Préparer : update échoue avec throwError(). Ouvrir la page.
      fakeOpportunityApi.update.mockReturnValue(throwError(() => new Error('API indisponible')));
      await openPage();

      // Agir : remplacer le titre par « Migration Cloud Azure », puis cliquer sur « Enregistrer ».
      await fillField('Titre', 'Migration Cloud Azure');
      await clickButton('Enregistrer');

      // Vérifier : l'adresse est toujours /opportunities/1/edit ; « L'enregistrement a échoué. » est affiché ;
      //            le champ Titre contient toujours « Migration Cloud Azure ».
      await vi.waitFor(() => expect(countText("L'enregistrement a échoué.")).toBe(1));
      expect(currentUrl()).toBe('/opportunities/1/edit');
      expect(getField('Titre')?.value).toBe('Migration Cloud Azure');
    });

    it('OPP-03 goes back to the list without saving when the user cancels', async () => {
      // Préparer : ouvrir la page, remplacer le titre.
      await openPage();
      await fillField('Titre', 'Migration Cloud Azure');

      // Agir : cliquer sur « Annuler ».
      //        Étape 43 : la question « Quitter sans enregistrer ? » s'ouvre alors ; y répondre « Quitter sans enregistrer » (answer(true)).
      clickCancel();
      await answerQuestion(true);

      // Vérifier : l'adresse est /opportunities, et update n'a pas été appelée.
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      expect(fakeOpportunityApi.update).not.toHaveBeenCalled();
    });
  });

  describe('live summary', () => {
    it('OPP-03 updates the summary while the user types', async () => {
      // Préparer : ouvrir la page ; le récapitulatif affiche le montant de l'opportunité, « 85 000 € ».
      await openPage();
      expect(getSummaryCard()).toContain('85 000 €');

      // Agir : remplacer le montant par 90000.
      await fillField('Montant', '90000');

      // Vérifier : le récapitulatif affiche « 90 000 € ».
      expect(getSummaryCard()).toContain('90 000 €');

      // Agir : choisir le statut « Perdu ».
      await clickLabel('Perdu');

      // Vérifier : le récapitulatif affiche « Perdu ».
      expect(getSummaryCard()).toContain('Perdu');
    });
  });

  describe('unsaved changes banner', () => {
    it('OPP-03 shows "Modifications non enregistrées" once a value changes', async () => {
      // Préparer : ouvrir la page de modification, une fois l'opportunité chargée.
      await openPage();

      // Vérifier : « Modifications non enregistrées » n'est pas affiché.
      expect(countText('Modifications non enregistrées')).toBe(0);

      // Agir : remplacer le montant par 90000.
      await fillField('Montant', '90000');

      // Vérifier : « Modifications non enregistrées » est affiché une fois.
      expect(countText('Modifications non enregistrées')).toBe(1);
    });
  });

  describe('leaving with unsaved changes', () => {
    it('OPP-05 asks before leaving a modified opportunity', async () => {
      // Préparer : ouvrir la page, remplacer le montant par 90000.
      await openPage();
      await fillField('Montant', '90000');

      // Agir : cliquer sur « Annuler ».
      clickCancel();

      // Vérifier : la question « Quitter sans enregistrer ? » est posée.
      const confirmDialog = TestBed.inject(ConfirmDialogService);
      await vi.waitFor(() => expect(confirmDialog.request()?.title).toBe('Quitter sans enregistrer ?'));

      // Agir : répondre « Rester sur la page ».
      await answerQuestion(false);

      // Vérifier : l'adresse est toujours /opportunities/1/edit, et le montant vaut toujours 90000.
      expect(currentUrl()).toBe('/opportunities/1/edit');
      expect(getField('Montant')?.value).toBe('90000');
    });

    it('OPP-05 does not ask after a successful save', async () => {
      // Préparer : update répond avec l'opportunité modifiée. Ouvrir la page, remplacer le montant.
      fakeOpportunityApi.update.mockReturnValue(of(createOpportunity({ id: 1, titre: 'Migration Cloud AWS', montant: 90000 })));
      await openPage();
      await fillField('Montant', '90000');

      // Agir : cliquer sur « Enregistrer ».
      await clickButton('Enregistrer');

      // Vérifier : l'adresse est /opportunities, et aucune question n'a été posée.
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      expect(TestBed.inject(ConfirmDialogService).request()).toBeNull();
    });
  });
});
