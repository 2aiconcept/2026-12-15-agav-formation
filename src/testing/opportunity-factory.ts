// Fabriques de données de test pour les opportunités : chaque test part de données valides et ne précise que ce qui compte pour lui.
// Les champs gardent les noms de l'API, comme les modèles de data-access.

// 1. Fonction createOpportunity, exportée : renvoie une Opportunity complète, celle de l'API de démo
//    (id 1, « Migration Cloud AWS », 120 000, En cours, contact 1, client 1). Son paramètre, un Partial vide par défaut, remplace les champs choisis.

// 2. Fonction createOpportunityInput, exportée : même principe pour OpportunityInput, avec les mêmes valeurs, sans id.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
