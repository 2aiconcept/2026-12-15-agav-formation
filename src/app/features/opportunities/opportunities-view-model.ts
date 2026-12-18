import { OpportunityStatus } from '../../data-access/opportunities/opportunity-model';

// Types d'affichage de la feature Opportunités : les données telles que l'écran les utilise.
// Leurs champs sont en anglais, contrairement aux modèles de l'API, dans data-access/.

// 1. Interface OpportunityRow, exportée : une ligne du tableau. id (nombre), title et description (textes), amount (nombre),
//    status (OpportunityStatus, importé depuis data-access), company et contact (textes : les noms, ou « — »).
export interface OpportunityRow {
  id: number;
  title: string;
  description: string;
  amount: number;
  status: OpportunityStatus;
  company: string;
  contact: string;
}

// 2. Interface StatusStats, exportée : les chiffres d'une carte. count et total (nombres),
//    et share : la part de ce statut dans le nombre total d'opportunités, en pourcentage, de 0 à 100.
export interface StatusStats {
  count: number;
  total: number;
  share: number;
}

// 3. Interface OpportunitiesStats, exportée : count et total pour toutes les opportunités,
//    et byStatus : un Record qui associe à chaque OpportunityStatus ses StatusStats. TypeScript signalera un statut oublié.
export interface OpportunitiesStats {
  count: number;
  total: number;
  byStatus: Record<OpportunityStatus, StatusStats>;
}
