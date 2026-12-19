import { CurrencyPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Company } from '../../data-access/companies/company-model';
import { Contact } from '../../data-access/contacts/contact-model';
import { OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { STATUS_CLASSES } from './status-classes-util';
import { StatusLabelPipe } from './status-label-pipe';

// CardOpportunitySummaryComponent : le récapitulatif de l'opportunité en cours de modification (OPP-03).
// Composant de présentation : il reçoit la saisie et les listes, et en déduit l'affichage avec des computed. Il n'injecte rien.
// 6. Importer StatusLabelPipe, et le déclarer dans imports (bloc 7 du template).
// 8. Importer CurrencyPipe depuis @angular/common, et le déclarer dans imports (bloc 8 du template).
@Component({
  imports: [StatusLabelPipe, CurrencyPipe],
  selector: 'app-card-opportunity-summary',
  styleUrl: './card-opportunity-summary-component.css',
  templateUrl: './card-opportunity-summary-component.html',
})
export class CardOpportunitySummaryComponent {
  // 1. Importer input depuis @angular/core, et les types OpportunityInput, Company et Contact depuis data-access.
  //    Inputs opportunity, companies et contacts, en lecture seule, avec input.required() : la page fournit la saisie en cours
  //    (le draft du formulaire) et les listes du store. Lus par les computed des blocs 2 et 4, et par le template (blocs 7 et 8).
  readonly opportunity = input.required<OpportunityInput>();
  readonly companies = input.required<Company[]>();
  readonly contacts = input.required<Contact[]>();

  // 2. Importer computed. Propriété companyName, en lecture seule : un computed qui cherche dans companies() l'entreprise
  //    dont l'id vaut opportunity().entreprise_id, et renvoie son nom, ou « — » s'il n'y en a pas. Affiché au bloc 3.
  readonly companyName = computed(
    () => this.companies().find((company) => company.id === this.opportunity().entreprise_id)?.nom ?? '—',
  );

  // 4. Propriété contactName, en lecture seule : un computed qui cherche le contact de opportunity().contact_id,
  //    et renvoie « Prénom Nom », ou « — » s'il n'y en a pas. Affiché au bloc 5.
  readonly contactName = computed(() => {
    const contact = this.contacts().find((candidate) => candidate.id === this.opportunity().contact_id);
    return contact ? `${contact.prenom} ${contact.nom}` : '—';
  });

  // 6. Importer STATUS_CLASSES depuis status-classes-util. Propriété statusClasses, en lecture seule : STATUS_CLASSES, lue au bloc 7.
  readonly statusClasses = STATUS_CLASSES;
}
