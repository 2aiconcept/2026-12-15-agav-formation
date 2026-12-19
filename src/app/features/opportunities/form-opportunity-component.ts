import { Component, output } from '@angular/core';
import { OpportunityInput, OpportunityStatus } from '../../data-access/opportunities/opportunity-model';

// FormOpportunityComponent : le formulaire d'une opportunité (OPP-02). Il vérifie la saisie et la renvoie à la page, sans appeler l'API.
// Composant de présentation : il n'injecte ni store ni routeur. C'est la page qui enregistre, et qui décide où aller.
// 8. Importer FormRoot depuis @angular/forms/signals, et le déclarer dans imports (bloc 8 du template).
// 9. Importer FormField depuis @angular/forms/signals, et le déclarer dans imports (blocs 9 à 11 et 13 du template).
// 13. Importer StatusLabelPipe, et le déclarer dans imports (bloc 13 du template).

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
  imports: [],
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

  // 5. Compléter l'import de @angular/core avec signal.
  //    Propriété formModel, en lecture seule : un signal() de type OpportunityFormModel. Titre et description vides, montant null,
  //    statut Prospect (OPP-02). C'est le modèle du formulaire : il contient toujours les valeurs saisies.

  // 6. Importer form, required et min depuis @angular/forms/signals.
  //    Propriété opportunityForm, en lecture seule : le formulaire, créé avec form() à partir de formModel.
  //    En second paramètre, les validations avec leur message : required() sur le titre, « Ce champ est obligatoire. » ;
  //    min() à 0 sur le montant, « Le montant doit être positif ou nul. ». Un montant vide (null) reste valide.

  // 7. Troisième paramètre de form() : l'option submission. Son action émet save avec un OpportunityInput construit à partir de formModel :
  //    les mêmes champs, le montant remplacé par 0 s'il est null (?? 0), et entreprise_id et contact_id à null jusqu'à l'étape 38.

  // 12. Importer OPPORTUNITY_STATUS depuis data-access, et STATUS_BAR_CLASSES depuis status-classes-util.
  //     Propriétés statuses (les quatre valeurs, avec Object.values()) et barClasses (STATUS_BAR_CLASSES), en lecture seule :
  //     parcourues et lues par les boutons radio (bloc 13).
}
