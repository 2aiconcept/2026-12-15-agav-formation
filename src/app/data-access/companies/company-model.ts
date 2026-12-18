// Type des clients (entreprises) renvoyés par l'API. Les champs suivent le Swagger.

// 1. Interface Company, exportée : id (nombre) et nom (texte), toujours présents ; secteur, adresse et telephone, des textes facultatifs.
export interface Company {
  id: number;
  nom: string;
  secteur?: string;
  adresse?: string;
  telephone?: string;
}
