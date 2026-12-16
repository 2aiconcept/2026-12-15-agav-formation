// Valeurs utilisées par ng serve. C'est ce fichier que le code importe : en production, le CLI le remplace par environment.prod.ts.

// environment : la configuration de l'application, écrite à un seul endroit.
export const environment = {
  // 2. Propriété apiUrl : la même API Railway qu'en production, la seule utilisée en formation.
  apiUrl: 'https://mini-crm-api-jwt-production.up.railway.app/api',
};
