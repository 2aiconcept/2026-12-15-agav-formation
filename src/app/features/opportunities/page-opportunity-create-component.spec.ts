import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunityApiFakes } from '../../../testing/opportunity-api-fakes';
import { createOpportunity } from '../../../testing/opportunity-factory';
import { OpportunitiesStore } from './opportunities-store';
import { PageOpportunityCreateComponent } from './page-opportunity-create-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';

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
              { path: 'new', component: PageOpportunityCreateComponent },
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

  describe('when the saving succeeds', () => {
    it('OPP-02 gives the companies of the store to the form', async () => {
      // Préparer : rien à changer.
      // Agir : ouvrir la page de création.
      // Vérifier : le select Client propose TechVision.
    });

    it('OPP-02 goes back to the list, which shows the new opportunity and the new total', async () => {
      // Préparer : la fausse API create répond avec « Refonte du site », 12 000, id 2. Ouvrir la page de création.
      // Agir : remplir le titre « Refonte du site » et le montant 12000, puis cliquer sur « Enregistrer ».
      // Vérifier : l'adresse est /opportunities ; la liste affiche « Refonte du site » et le résumé « 2 opportunités · 97 000 € ».
    });
  });

  describe('when the saving fails', () => {
    it('OPP-02 shows "L\'enregistrement a échoué." and keeps the input', async () => {
      // Préparer : la fausse API create échoue avec throwError(). Ouvrir la page de création.
      // Agir : remplir le titre « Refonte du site », puis cliquer sur « Enregistrer ».
      // Vérifier : l'adresse est toujours /opportunities/new ; « L'enregistrement a échoué. » est affiché ;
      //            le champ Titre contient toujours « Refonte du site ».
    });

    it('OPP-02 hides the error when the user saves again', async () => {
      // Préparer : create échoue au premier appel, puis renvoie un Subject qui ne répond pas encore. Ouvrir la page,
      //            remplir le titre, cliquer sur « Enregistrer » : le message est affiché.
      // Agir : cliquer de nouveau sur « Enregistrer ».
      // Vérifier : « L'enregistrement a échoué. » n'est plus affiché, pendant que l'API répond.
    });
  });

  describe('cancel', () => {
    it('OPP-02 goes back to the list without saving', async () => {
      // Préparer : ouvrir la page de création, remplir le titre.
      // Agir : cliquer sur « Annuler ».
      // Vérifier : l'adresse est /opportunities, et la fausse API create n'a pas été appelée.
    });
  });
});
