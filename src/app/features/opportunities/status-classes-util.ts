import { OpportunityStatus } from '../../data-access/opportunities/opportunity-model';

// Classes Bootstrap de chaque statut (COM-01). Seul ce fichier les connaît : changer une couleur ne touche que lui.

// 1. Importer le type OpportunityStatus depuis data-access. Constante STATUS_CLASSES, exportée : un Record<OpportunityStatus, string>
//    avec les classes des pastilles. Prospect : bg-secondary-subtle text-secondary-emphasis ; En cours : warning ; Gagne : success ;
//    Perdu : danger, toujours en -subtle pour le fond et -emphasis pour le texte. Servira aussi aux pastilles du tableau.
export const STATUS_CLASSES: Record<OpportunityStatus, string> = {
  Prospect: 'bg-secondary-subtle text-secondary-emphasis',
  'En cours': 'bg-warning-subtle text-warning-emphasis',
  Gagne: 'bg-success-subtle text-success-emphasis',
  Perdu: 'bg-danger-subtle text-danger-emphasis',
};

// 2. Constante STATUS_BAR_CLASSES, exportée : même principe pour les barres des cartes, avec une seule classe pleine par statut :
//    bg-secondary, bg-warning, bg-success, bg-danger. Une couleur -subtle serait presque invisible en barre.
export const STATUS_BAR_CLASSES: Record<OpportunityStatus, string> = {
  Prospect: 'bg-secondary',
  'En cours': 'bg-warning',
  Gagne: 'bg-success',
  Perdu: 'bg-danger',
};
