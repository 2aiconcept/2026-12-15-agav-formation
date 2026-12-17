import { test as base } from '@playwright/test';

// Les tests importent test et expect depuis ce fichier, et non depuis @playwright/test : ils reçoivent ainsi les fixtures du projet.
export { expect } from '@playwright/test';

// 1. Fonction readEnv : renvoie la variable d'environnement demandée, ou lève une erreur qui dit de copier .env.example en .env.
//    Constante testUser, exportée : l'e-mail, le mot de passe et le nom du compte de test, lus avec readEnv.

// 2. Étendre base avec extend() : une fixture par page object (loginPage, registerPage, headerPage, listPage, formPage).
//    Chacune crée le page object avec la page du test, puis le fournit avec use(). Un test ne reçoit que celles qu'il demande.
export const test = base;
