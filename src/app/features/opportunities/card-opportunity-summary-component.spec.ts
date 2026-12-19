import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { normalizeSpaces } from '../../../testing/normalize-spaces-util';
import { createOpportunityInput } from '../../../testing/opportunity-factory';
import { CardOpportunitySummaryComponent } from './card-opportunity-summary-component';

// Les règles du français et LOCALE_ID, comme dans app.config.ts : le montant s'affiche « 12 000 € ».
registerLocaleData(localeFr);

// CardOpportunitySummaryComponent est testé seul : on lui donne une saisie et des listes avec setInput(), puis on lit l'écran.
describe('CardOpportunitySummaryComponent', () => {
  let fixture: ComponentFixture<CardOpportunitySummaryComponent>;

  // beforeEach : fournir LOCALE_ID, créer le composant, lui donner l'entreprise TechVision (1), le contact Marie Dupont (11),
  //              et une saisie liée aux deux, Gagne, 12 000 ; puis attendre l'affichage.
  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'fr-FR' }] });
    fixture = TestBed.createComponent(CardOpportunitySummaryComponent);
    fixture.componentRef.setInput('companies', [createCompany({ id: 1, nom: 'TechVision' })]);
    fixture.componentRef.setInput('contacts', [createContact({ id: 11, prenom: 'Marie', nom: 'Dupont', entreprise_id: 1 })]);
    fixture.componentRef.setInput(
      'opportunity',
      createOpportunityInput({ entreprise_id: 1, contact_id: 11, statut: 'Gagne', montant: 12000 }),
    );
    await fixture.whenStable();
  });

  // Fonction d'aide du fichier : getValue, la valeur affichée en face d'un libellé (« Client », « Montant »…),
  // lue dans le dd qui suit le dt de ce libellé, avec des espaces normalisés par normalizeSpaces().
  function getValue(label: string): string {
    const terms = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('dt'));
    const term = terms.find((element) => element.textContent?.trim() === label);
    return normalizeSpaces(term?.nextElementSibling?.textContent ?? '');
  }

  it('OPP-03 shows the name of the client and of the contact', () => {
    // Préparer et agir : rien à faire, la carte vient de s'afficher.
    // Vérifier : Client vaut « TechVision », Contact vaut « Marie Dupont ».
    expect(getValue('Client')).toBe('TechVision');
    expect(getValue('Contact')).toBe('Marie Dupont');
  });

  it.each([
    { case: 'no client and no contact are chosen', companyId: null, contactId: null },
    { case: 'they are missing from the lists', companyId: 99, contactId: 99 },
  ])('OPP-03 shows "—" when $case', async ({ companyId, contactId }) => {
    // Préparer : une saisie avec les entreprise_id et contact_id du cas.
    const opportunity = createOpportunityInput({ entreprise_id: companyId, contact_id: contactId });

    // Agir : la donner au composant avec setInput(), puis attendre l'affichage.
    fixture.componentRef.setInput('opportunity', opportunity);
    await fixture.whenStable();

    // Vérifier : Client et Contact valent « — ».
    expect(getValue('Client')).toBe('—');
    expect(getValue('Contact')).toBe('—');
  });

  it('COM-01 COM-02 shows the status with its accent and the amount in euros', () => {
    // Préparer et agir : rien à faire.
    // Vérifier : Statut vaut « Gagné », et Montant vaut « 12 000 € ».
    expect(getValue('Statut')).toBe('Gagné');
    expect(getValue('Montant')).toBe('12 000 €');
  });

  it('OPP-03 follows the opportunity it receives', async () => {
    // Préparer : rien.
    // Agir : donner une nouvelle saisie, sans client, à 45 000, avec setInput(), puis attendre l'affichage.
    fixture.componentRef.setInput('opportunity', createOpportunityInput({ entreprise_id: null, contact_id: null, montant: 45000 }));
    await fixture.whenStable();

    // Vérifier : Client vaut « — », et Montant vaut « 45 000 € ».
    expect(getValue('Client')).toBe('—');
    expect(getValue('Montant')).toBe('45 000 €');
  });
});
