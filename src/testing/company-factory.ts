import { Company } from '../app/data-access/companies/company-model';

// Fabrique de données de test pour les clients.

// 1. Fonction createCompany, exportée : renvoie une Company complète, celle de l'API de démo (id 1, « TechVision »),
//    avec un Partial vide par défaut pour remplacer les champs choisis.
export function createCompany(overrides: Partial<Company> = {}): Company {
  return {
    id: 1,
    nom: 'TechVision',
    secteur: 'IT & Cloud',
    ...overrides,
  };
}
