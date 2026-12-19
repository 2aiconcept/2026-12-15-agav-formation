import { Component, computed, effect, input, linkedSignal, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, FormRoot, min, required, validate } from '@angular/forms/signals';
import {
  OPPORTUNITY_STATUS,
  OpportunityInput,
  OpportunityStatus,
} from '../../data-access/opportunities/opportunity-model';
import { Company } from '../../data-access/companies/company-model';
import { Contact } from '../../data-access/contacts/contact-model';
import { STATUS_BAR_CLASSES } from './status-classes-util';
import { StatusLabelPipe } from './status-label-pipe';

// FormOpportunityComponent : le formulaire d'une opportunité (OPP-02). Il vérifie la saisie et la renvoie à la page, sans appeler l'API.
// Composant de présentation : il n'injecte ni store ni routeur. C'est la page qui enregistre, et qui décide où aller.
// 8. Importer FormRoot depuis @angular/forms/signals, et le déclarer dans imports (bloc 8 du template).
// 9. Importer FormField depuis @angular/forms/signals, et le déclarer dans imports (blocs 9 à 11 et 13 du template).
// 13. Importer StatusLabelPipe, et le déclarer dans imports (bloc 13 du template).
// 16. Importer FormsModule depuis @angular/forms, et le déclarer dans imports : [(ngModel)] et [ngValue] des listes (blocs 16 et 19 du template).

// 1. Importer le type OpportunityStatus depuis data-access.
//    Interface OpportunityFormModel : le modèle du formulaire, proche de ce que l'utilisateur voit. titre et description (textes),
//    montant (nombre ou null : un champ nombre vide vaut null), statut (OpportunityStatus). Il sera converti en OpportunityInput à l'envoi (bloc 7).
interface OpportunityFormModel {
  titre: string;
  description: string;
  montant: number | null;
  statut: OpportunityStatus;
}

@Component({
  imports: [FormRoot, FormField, StatusLabelPipe, FormsModule],
  selector: 'app-form-opportunity',
  styleUrl: './form-opportunity-component.css',
  templateUrl: './form-opportunity-component.html',
})
export class FormOpportunityComponent {
  // 2. Compléter l'import de @angular/core avec output.
  //    Output cancelled, avec output() sans type : il prévient la page que l'utilisateur abandonne. Émis par le bouton « Annuler » (bloc 3).
  //    Pas « cancel » : c'est le nom d'un événement natif du navigateur, et ESLint l'interdit (no-output-native).
  readonly cancelled = output();

  // 4. Importer le type OpportunityInput depuis data-access.
  //    Output save, avec output<OpportunityInput>() : envoie à la page une opportunité prête pour l'API. Émis seulement si la saisie est valide (bloc 7).
  readonly save = output<OpportunityInput>();

  // 22. Input opportunity, en lecture seule, avec input<OpportunityInput | undefined>(undefined) : l'opportunité à modifier,
  //     donnée par la page de modification ; absente en création. Lue par formModel, companyId et contactId (blocs 23 à 25).
  readonly opportunity = input<OpportunityInput | undefined>(undefined);

  // 14. Compléter l'import de @angular/core avec input, et importer les types Company et Contact depuis data-access.
  //     Inputs companies et contacts, en lecture seule, avec input.required<Company[]>() et input.required<Contact[]>() :
  //     la page fournit les listes du store. Lus par le select Client (bloc 16) et par companyContacts (bloc 18).
  readonly companies = input.required<Company[]>();
  readonly contacts = input.required<Contact[]>();

  // 15. Propriété companyId, en lecture seule : un signal<number | null>(null), l'id du client choisi, null tant qu'il n'y en a pas.
  //     Liée au select Client (bloc 16). Elle deviendra un linkedSignal initialisé depuis l'opportunité à l'étape 40.
  // 24. Remplacer ce signal par un linkedSignal qui lit opportunity() : son entreprise_id, ou null en création (?? null).
  readonly companyId = linkedSignal(() => this.opportunity()?.entreprise_id ?? null);

  // 17. Compléter l'import de @angular/core avec linkedSignal.
  //     Propriété contactId, en lecture seule : un linkedSignal<number | null, number | null>, avec source companyId et une computation
  //     qui renvoie null. On peut choisir un contact, mais changer de client le remet à null (OPP-02). Lié au select Contact (bloc 19).
  // 25. La source lit opportunity() et companyId(). La computation reçoit aussi previous, la valeur précédente :
  //     si l'opportunité a changé (ou au premier calcul, sans previous), renvoyer son contact_id, ou null en création ;
  //     sinon, c'est le client qui a changé : renvoyer null, car changer de client vide toujours le contact (OPP-02, OPP-03).
  readonly contactId = linkedSignal({
    source: () => ({ opportunity: this.opportunity(), companyId: this.companyId() }),
    computation: ({ opportunity }, previous): number | null =>
      previous?.source.opportunity === opportunity ? null : (opportunity?.contact_id ?? null),
  });

  // 18. Compléter l'import de @angular/core avec computed.
  //     Propriété companyContacts, en lecture seule : un computed qui garde les contacts() dont entreprise_id vaut companyId().
  //     Aucun appel à l'API : les contacts sont déjà chargés par le store. Parcourue par le select Contact (bloc 19).
  readonly companyContacts = computed(() =>
    this.contacts().filter((contact) => contact.entreprise_id === this.companyId()),
  );

  // 5. Compléter l'import de @angular/core avec signal.
  //    Propriété formModel, en lecture seule : un signal() de type OpportunityFormModel. Titre et description vides, montant null,
  //    statut Prospect (OPP-02). C'est le modèle du formulaire : il contient toujours les valeurs saisies.
  // 23. Remplacer ce signal par un linkedSignal qui lit opportunity() : en modification, ses titre, description, montant et statut ;
  //     en création, les valeurs vides ci-dessous. Le formulaire est ainsi prérempli (OPP-03), et reste modifiable.
  readonly formModel = linkedSignal<OpportunityFormModel>(() => {
    const opportunity = this.opportunity();
    return opportunity
      ? {
          titre: opportunity.titre,
          description: opportunity.description,
          montant: opportunity.montant,
          statut: opportunity.statut,
        }
      : { titre: '', description: '', montant: null, statut: 'Prospect' };
  });

  // 6. Importer form, required et min depuis @angular/forms/signals.
  //    Propriété opportunityForm, en lecture seule : le formulaire, créé avec form() à partir de formModel.
  //    En second paramètre, les validations avec leur message : required() sur le titre, « Ce champ est obligatoire. » ;
  //    min() à 0 sur le montant, « Le montant doit être positif ou nul. ». Un montant vide (null) reste valide.
  //    validate() sur le montant, pour une règle sans validateur prêt à l'emploi : un nombre à décimales renvoie une erreur
  //    { kind, message } avec « Le montant doit être un nombre entier. » ; un nombre entier ou null renvoie null (OPP-02).
  readonly opportunityForm = form(
    this.formModel,
    (path) => {
      required(path.titre, { message: 'Ce champ est obligatoire.' });
      min(path.montant, 0, { message: 'Le montant doit être positif ou nul.' });
      validate(path.montant, ({ value }) => {
        const amount = value();
        return amount !== null && !Number.isInteger(amount)
          ? { kind: 'integer', message: 'Le montant doit être un nombre entier.' }
          : null;
      });
    },
    // 7. Troisième paramètre de form() : l'option submission. Son action émet save avec un OpportunityInput construit à partir de formModel :
    //    les mêmes champs, le montant remplacé par 0 s'il est null (?? 0), et entreprise_id et contact_id à null jusqu'à l'étape 38.
    // 21. Dans cette action, remplacer les deux null : entreprise_id reçoit companyId(), et contact_id reçoit contactId().
    // 27. Remplacer l'objet construit ici par currentInput() (bloc 26) : la même conversion sert à l'envoi et au récapitulatif.
    {
      submission: {
        action: async () => this.save.emit(this.currentInput()),
      },
    },
  );

  // 12. Importer OPPORTUNITY_STATUS depuis data-access, et STATUS_BAR_CLASSES depuis status-classes-util.
  //     Propriétés statuses (les quatre valeurs, avec Object.values()) et barClasses (STATUS_BAR_CLASSES), en lecture seule :
  //     parcourues et lues par les boutons radio (bloc 13).
  // 26. Propriété currentInput, en lecture seule : un computed qui rassemble la saisie en OpportunityInput, comme l'action d'envoi :
  //     les champs de formModel(), le montant remplacé par 0 s'il est null, entreprise_id avec companyId() et contact_id avec contactId().
  //     Il se recalcule à chaque frappe. Lu par l'envoi (bloc 27) et recopié dans draft (bloc 29).
  readonly currentInput = computed<OpportunityInput>(() => ({
    ...this.formModel(),
    montant: this.formModel().montant ?? 0,
    entreprise_id: this.companyId(),
    contact_id: this.contactId(),
  }));

  // 28. Compléter l'import de @angular/core avec model.
  //     Propriété draft, en lecture seule : model<OpportunityInput | undefined>(), un input que le formulaire peut aussi modifier.
  //     La page le lie dans les deux sens avec [(draft)] : elle reçoit la saisie en cours, pour le récapitulatif (OPP-03).
  readonly draft = model<OpportunityInput | undefined>();

  // 29. Compléter l'import de @angular/core avec effect.
  //     Constructeur : un effect() qui recopie currentInput() dans draft avec set(), à chaque changement de la saisie.
  //     Écart à signaler : la documentation d'Angular réserve effect() aux API non réactives ; ici, il fait le lien avec model() (décision 13).
  constructor() {
    effect(() => this.draft.set(this.currentInput()));
  }

  // 30. Propriété isDirty, publique et en lecture seule : un computed vrai dès que la saisie a commencé (OPP-02, OPP-03).
  //     Vrai si opportunityForm().dirty() est vrai (un champ du formulaire a été modifié), ou si companyId() ou contactId()
  //     diffère de sa valeur de départ (celle de l'opportunité, ou null en création) : les deux listes sont hors du formulaire.
  //     Lu par les pages, pour le bandeau (étape 42) et pour le guard de sortie (étape 43).
  readonly isDirty = computed(
    () =>
      this.opportunityForm().dirty() ||
      this.companyId() !== (this.opportunity()?.entreprise_id ?? null) ||
      this.contactId() !== (this.opportunity()?.contact_id ?? null),
  );

  readonly statuses = Object.values(OPPORTUNITY_STATUS);
  readonly barClasses = STATUS_BAR_CLASSES;
}
