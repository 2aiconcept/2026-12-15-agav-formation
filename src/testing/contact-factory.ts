import { Contact } from '../app/data-access/contacts/contact-model';

// Fabrique de données de test pour les contacts.

// 1. Fonction createContact, exportée : renvoie un Contact complet, celui de l'API de démo (id 1, Marie Dupont, client 1),
//    avec un Partial vide par défaut pour remplacer les champs choisis.
export function createContact(overrides: Partial<Contact> = {}): Contact {
  return {
    id: 1,
    nom: 'Dupont',
    prenom: 'Marie',
    email: 'marie.dupont@techvision.fr',
    entreprise_id: 1,
    ...overrides,
  };
}
