// Valeurs utilisées par ng build : en production, le CLI met ce fichier à la place d'environment.development.ts (fileReplacements, dans angular.json).
// Ce fichier est envoyé au navigateur : n'y écrire ni mot de passe ni clé privée.

// environment : mêmes propriétés que dans environment.development.ts, sinon le code ne compilerait plus en production.
export const environment = {
  // 1. Propriété apiUrl : l'adresse de l'API Railway, avec le suffixe /api et sans barre oblique à la fin.
  apiUrl: 'https://mini-crm-api-jwt-production.up.railway.app/api',
};
