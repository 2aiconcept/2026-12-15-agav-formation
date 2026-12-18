// Type des contacts renvoyés par l'API. Les champs suivent le Swagger.

// 1. Interface Contact, exportée : id (nombre), nom, prenom et email (textes), telephone (texte facultatif),
//    et entreprise_id (nombre ou null) : le client du contact, qui permettra de filtrer les contacts d'un client.
export interface Contact {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  entreprise_id: number | null;
}
