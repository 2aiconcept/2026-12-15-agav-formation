import { Opportunity, OpportunityInput } from '../app/data-access/opportunities/opportunity-model';

// Fabriques de données de test pour les opportunités : chaque test part de données valides et ne précise que ce qui compte pour lui.
// Les champs gardent les noms de l'API, comme les modèles de data-access.

// 1. Fonction createOpportunity, exportée : renvoie une Opportunity complète, celle de l'API de démo
//    (id 1, « Migration Cloud AWS », 120 000, En cours, contact 1, client 1). Son paramètre, un Partial vide par défaut, remplace les champs choisis.
export function createOpportunity(overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    id: 1,
    titre: 'Migration Cloud AWS',
    description: "Migration de l'infrastructure on-premise vers AWS",
    montant: 120000,
    statut: 'En cours',
    contact_id: 1,
    entreprise_id: 1,
    ...overrides,
  };
}

// 2. Fonction createOpportunityInput, exportée : même principe pour OpportunityInput, avec les mêmes valeurs, sans id.
export function createOpportunityInput(overrides: Partial<OpportunityInput> = {}): OpportunityInput {
  return {
    titre: 'Migration Cloud AWS',
    description: "Migration de l'infrastructure on-premise vers AWS",
    montant: 120000,
    statut: 'En cours',
    contact_id: 1,
    entreprise_id: 1,
    ...overrides,
  };
}
