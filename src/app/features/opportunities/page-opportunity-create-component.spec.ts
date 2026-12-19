import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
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
import { PageOpportunityCreateComponent } from './page-opportunity-create-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';
import { unsavedChangesGuard } from './unsaved-changes-guard';

// Les règles du français et LOCALE_ID, comme dans app.config.ts : le résumé de la liste affiche « 97 000 € ».
registerLocaleData(localeFr);

// PageOpportunityCreateComponent est testée avec le vrai store, le vrai formulaire, la vraie page liste et le vrai routeur.
// Seule l'API est remplacée. Le test ouvre /opportunities/new, remplit le formulaire, puis lit l'écran où il arrive.
describe('PageOpportunityCreateComponent', () => {
  const { opportunityApi: fakeOpportunityApi, companyApi: fakeCompanyApi, contactApi: fakeContactApi, providers: fakeApiProviders } =
    createOpportunityApiFakes();

  // beforeEach : fournir les fausses API, la langue française et les routes, comme opportunities.routes.ts :
  //              une route parente qui fournit OpportunitiesStore, la page liste sur '' et la page de création sur 'new'.
  //              Par défaut, l'API répond avec une opportunité de 85 000, le client TechVision et le contact Marie Dupont.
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
              // canDeactivate avec unsavedChangesGuard, comme dans opportunities.routes.ts (OPP-05).
              { path: 'new', component: PageOpportunityCreateComponent, canDeactivate: [unsavedChangesGuard] },
            ],
          },
        ]),
      ],
    });
    fakeOpportunityApi.getAll.mockReturnValue(of([createOpportunity({ id: 1, montant: 85000 })]));
    fakeCompanyApi.getAll.mockReturnValue(of([createCompany({ id: 1, nom: 'TechVision' })]));
    fakeContactApi.getAll.mockReturnValue(of([createContact()]));
  });

  // Fonctions d'aide du fichier :
  // - openPage : ouvrir /opportunities/new avec RouterTestingHarness, et garder le harness pour lire l'écran et l'adresse ;
  // - fillField : remplir un champ retrouvé par le début de son libellé (valeur, puis événement input) ;
  // - clickButton : cliquer sur un bouton retrouvé par son texte, puis attendre que l'écran se mette à jour ;
  // - currentUrl : l'adresse où se trouve le routeur ; getSummary : le résumé de la liste, avec des espaces normalisés.
  let harness: RouterTestingHarness;

  async function openPage(): Promise<void> {
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/opportunities/new');
    await harness.fixture.whenStable();
  }

  function screen(): HTMLElement {
    return harness.routeNativeElement as HTMLElement;
  }

  function getField(label: string): HTMLInputElement {
    const labels = Array.from(screen()?.querySelectorAll('label') ?? []);
    return labels.find((element) => element.textContent?.trim().startsWith(label))?.control as HTMLInputElement;
  }

  async function fillField(label: string, value: string): Promise<void> {
    const field = getField(label);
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

  describe('while the lists load', () => {
    it('OPP-02 waits for the lists before showing the form', async () => {
      // Préparer : getAll des opportunités renvoie un Subject qui ne répond pas encore : la liste est en cours de chargement,
      //            comme quand on ouvre /opportunities/new directement.
      const opportunities = new Subject<Opportunity[]>();
      fakeOpportunityApi.getAll.mockReturnValue(opportunities);

      // Agir : ouvrir la page, sans attendre la fin de la navigation : elle attend la réponse de l'API.
      harness = await RouterTestingHarness.create();
      const navigation = harness.navigateByUrl('/opportunities/new');

      // Vérifier : l'indicateur de chargement est affiché, et il n'y a pas encore de champ Titre :
      //            on ne peut pas enregistrer avant la fin du chargement, qui écraserait la nouvelle opportunité.
      await vi.waitFor(() => expect(screen().querySelector('[role="status"]')).not.toBeNull());
      expect(getField('Titre')).toBeUndefined();

      // Agir : l'API répond.
      opportunities.next([createOpportunity({ id: 1, montant: 85000 })]);
      opportunities.complete();
      await navigation;
      await harness.fixture.whenStable();

      // Vérifier : le formulaire est affiché, avec TechVision dans le select Client.
      const options = Array.from((getField('Client') as unknown as HTMLSelectElement).options);
      expect(options.map((option) => option.textContent?.trim())).toContain('TechVision');
    });
  });

  describe('when the saving succeeds', () => {
    it('OPP-02 gives the companies of the store to the form', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page de création.
      await openPage();

      // Vérifier : le select Client propose TechVision.
      const options = Array.from((getField('Client') as unknown as HTMLSelectElement).options);
      expect(options.map((option) => option.textContent?.trim())).toContain('TechVision');
    });

    it('OPP-02 goes back to the list, which shows the new opportunity and the new total', async () => {
      // Préparer : la fausse API create répond avec « Refonte du site », 12 000, id 2. Ouvrir la page de création.
      fakeOpportunityApi.create.mockReturnValue(of(createOpportunity({ id: 2, titre: 'Refonte du site', montant: 12000 })));
      await openPage();

      // Agir : remplir le titre « Refonte du site » et le montant 12000, puis cliquer sur « Enregistrer ».
      await fillField('Titre', 'Refonte du site');
      await fillField('Montant', '12000');
      await clickButton('Enregistrer');

      // Vérifier : l'adresse est /opportunities ; la liste affiche « Refonte du site » et le résumé « 2 opportunités · 97 000 € ».
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      await harness.fixture.whenStable();
      expect(countText('Refonte du site')).toBe(1);
      expect(getSummary()).toBe('2 opportunités · 97 000 €');
    });
  });

  describe('when the saving fails', () => {
    it('OPP-02 shows "L\'enregistrement a échoué." and keeps the input', async () => {
      // Préparer : la fausse API create échoue avec throwError(). Ouvrir la page de création.
      fakeOpportunityApi.create.mockReturnValue(throwError(() => new Error('API indisponible')));
      await openPage();

      // Agir : remplir le titre « Refonte du site », puis cliquer sur « Enregistrer ».
      await fillField('Titre', 'Refonte du site');
      await clickButton('Enregistrer');

      // Vérifier : l'adresse est toujours /opportunities/new ; « L'enregistrement a échoué. » est affiché ;
      //            le champ Titre contient toujours « Refonte du site ».
      await vi.waitFor(() => expect(countText("L'enregistrement a échoué.")).toBe(1));
      expect(currentUrl()).toBe('/opportunities/new');
      expect(getField('Titre').value).toBe('Refonte du site');
    });

    it('OPP-02 hides the error when the user saves again', async () => {
      // Préparer : create échoue au premier appel, puis renvoie un Subject qui ne répond pas encore. Ouvrir la page,
      //            remplir le titre, cliquer sur « Enregistrer » : le message est affiché.
      fakeOpportunityApi.create
        .mockReturnValueOnce(throwError(() => new Error('API indisponible')))
        .mockReturnValueOnce(new Subject<Opportunity>());
      await openPage();
      await fillField('Titre', 'Refonte du site');
      await clickButton('Enregistrer');
      await vi.waitFor(() => expect(countText("L'enregistrement a échoué.")).toBe(1));

      // Agir : cliquer de nouveau sur « Enregistrer ».
      await clickButton('Enregistrer');

      // Vérifier : « L'enregistrement a échoué. » n'est plus affiché, pendant que l'API répond.
      expect(countText("L'enregistrement a échoué.")).toBe(0);
      expect(fakeOpportunityApi.create).toHaveBeenCalledTimes(2);
    });
  });

  describe('cancel', () => {
    it('OPP-02 goes back to the list without saving', async () => {
      // Préparer : ouvrir la page de création, remplir le titre.
      await openPage();
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Annuler ».
      //        Étape 43 : la question « Quitter sans enregistrer ? » s'ouvre alors ; y répondre « Quitter sans enregistrer » (answer(true)).
      clickCancel();
      await answerQuestion(true);

      // Vérifier : l'adresse est /opportunities, et la fausse API create n'a pas été appelée.
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      expect(fakeOpportunityApi.create).not.toHaveBeenCalled();
    });
  });

  describe('unsaved changes banner', () => {
    it('OPP-02 shows "Saisie en cours, non enregistrée" once the user types', async () => {
      // Préparer : ouvrir la page de création.
      await openPage();

      // Vérifier : « Saisie en cours, non enregistrée » n'est pas affiché.
      expect(countText('Saisie en cours, non enregistrée')).toBe(0);

      // Agir : remplir le titre « Refonte du site ».
      await fillField('Titre', 'Refonte du site');

      // Vérifier : « Saisie en cours, non enregistrée » est affiché une fois.
      expect(countText('Saisie en cours, non enregistrée')).toBe(1);
    });
  });

  describe('leaving with unsaved input', () => {
    it('OPP-05 keeps the input when the user stays on the page', async () => {
      // Préparer : ouvrir la page, remplir le titre « Refonte du site ».
      await openPage();
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Annuler », attendre la question, puis répondre « Rester sur la page » (answer(false)).
      clickCancel();
      const confirmDialog = TestBed.inject(ConfirmDialogService);
      await vi.waitFor(() => expect(confirmDialog.request()?.title).toBe('Quitter sans enregistrer ?'));
      await answerQuestion(false);

      // Vérifier : la question avait le titre « Quitter sans enregistrer ? » ; l'adresse est toujours /opportunities/new ;
      //            le champ Titre contient toujours « Refonte du site ».
      expect(currentUrl()).toBe('/opportunities/new');
      expect(getField('Titre').value).toBe('Refonte du site');
    });

    it('OPP-05 drops the input when the user leaves without saving', async () => {
      // Préparer : ouvrir la page, remplir le titre.
      await openPage();
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Annuler », attendre la question, puis répondre « Quitter sans enregistrer » (answer(true)).
      clickCancel();
      await answerQuestion(true);

      // Vérifier : l'adresse est /opportunities, et create n'a pas été appelée.
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      expect(fakeOpportunityApi.create).not.toHaveBeenCalled();
    });

    it('OPP-05 does not ask after a successful save', async () => {
      // Préparer : create répond avec l'opportunité créée. Ouvrir la page, remplir le titre.
      fakeOpportunityApi.create.mockReturnValue(of(createOpportunity({ id: 2, titre: 'Refonte du site', montant: 0 })));
      await openPage();
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Enregistrer ».
      await clickButton('Enregistrer');

      // Vérifier : l'adresse est /opportunities, et aucune question n'a été posée (request() vaut null).
      await vi.waitFor(() => expect(currentUrl()).toBe('/opportunities'));
      expect(TestBed.inject(ConfirmDialogService).request()).toBeNull();
    });
  });
});
