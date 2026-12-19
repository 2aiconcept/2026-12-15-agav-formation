import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { of } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunityApiFakes } from '../../../testing/opportunity-api-fakes';
import { createOpportunity } from '../../../testing/opportunity-factory';
import { OpportunitiesStore } from './opportunities-store';
import { PageOpportunityEditComponent } from './page-opportunity-edit-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';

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
                { path: ':id/edit', component: PageOpportunityEditComponent },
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

  describe('loading the opportunity', () => {
    it('OPP-03 shows a loading indicator while the opportunity loads', async () => {
      // Préparer : getById renvoie un Subject qui ne répond pas encore.
      // Agir : ouvrir la page.
      // Vérifier : l'élément de rôle status est affiché, et il n'y a pas de champ Titre.
    });

    it('OPP-03 loads the opportunity of the address and prefills the form', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page.
      // Vérifier : getById a été appelé avec 1 ; le titre « Modifier l'opportunité » est affiché ;
      //            le champ Titre contient « Migration Cloud AWS ».
    });

    it('OPP-03 shows "Impossible de charger l\'opportunité." instead of the form', async () => {
      // Préparer : getById échoue avec throwError(), comme pour une opportunité qui n'existe plus.
      // Agir : ouvrir la page.
      // Vérifier : « Impossible de charger l'opportunité. » est affiché, le lien « Retour à la liste » aussi, et il n'y a pas de champ Titre.
    });
  });

  describe('saving the changes', () => {
    it('OPP-03 goes back to the list, which shows the new values', async () => {
      // Préparer : update répond avec l'opportunité 1 modifiée, « Migration Cloud Azure », 85 000. Ouvrir la page.
      // Agir : remplacer le titre par « Migration Cloud Azure », puis cliquer sur « Enregistrer ».
      // Vérifier : update a reçu 1 ; l'adresse est /opportunities ; la liste affiche « Migration Cloud Azure »
      //            et plus « Migration Cloud AWS » ; le résumé reste « 2 opportunités · 120 000 € ».
    });

    it('OPP-03 shows "L\'enregistrement a échoué." and keeps the input', async () => {
      // Préparer : update échoue avec throwError(). Ouvrir la page.
      // Agir : remplacer le titre par « Migration Cloud Azure », puis cliquer sur « Enregistrer ».
      // Vérifier : l'adresse est toujours /opportunities/1/edit ; « L'enregistrement a échoué. » est affiché ;
      //            le champ Titre contient toujours « Migration Cloud Azure ».
    });

    it('OPP-03 goes back to the list without saving when the user cancels', async () => {
      // Préparer : ouvrir la page, remplacer le titre.
      // Agir : cliquer sur « Annuler ».
      // Vérifier : l'adresse est /opportunities, et update n'a pas été appelée.
    });
  });
});
