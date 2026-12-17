// 1. Importer defineConfig (configuration typée, avec l'autocomplétion) et devices (réglages prêts à l'emploi pour chaque navigateur).
import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// 11. Si le fichier .env existe (existsSync, de node:fs), le charger avec process.loadEnvFile() : il contient le compte de test.
//     En CI, il n'existe pas : les variables viennent de la configuration de la CI.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  // 2. testDir : les tests E2E vivent dans e2e/, hors de src/ où Vitest cherche ses propres specs.
  testDir: './e2e',

  // 3. fullyParallel : tous les tests tournent en parallèle, ce qui oblige chaque test à être indépendant des autres.
  fullyParallel: true,

  // 4. forbidOnly : en CI, un test.only oublié fait échouer la suite, au lieu de faire tourner ce seul test en silence.
  forbidOnly: !!process.env['CI'],

  // 5. retries : 2 relances en CI pour obtenir une trace de l'échec, 0 en local pour repérer tout de suite un test instable.
  retries: process.env['CI'] ? 2 : 0,

  // 6. reporter : rapport HTML, ouvert ensuite avec npx playwright show-report.
  reporter: 'html',

  use: {
    // 7. baseURL : adresse de l'application, pour écrire page.goto('/login') sans répéter http://localhost:4200.
    baseURL: 'http://localhost:4200',

    // 8. trace : enregistrée seulement au premier retry, pour comprendre un échec sans ralentir les tests qui passent.
    trace: 'on-first-retry',
  },

  // 9. projects : un seul navigateur, chromium, avec les réglages « Desktop Chrome » ; firefox et webkit viendront avec la CI de nuit.
  // 12. Ajouter en premier un projet setup, avec testMatch qui vise les fichiers .setup.ts : il se connecte une fois, avant les autres tests.
  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: 'chromium',
      // 13. dependencies : chromium attend la fin de setup. storageState, dans use : chaque test démarre avec la session enregistrée par setup,
      //     dans playwright/.auth/user.json.
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],

  // 10. webServer : lance ng serve avant les tests et attend que l'application réponde ; en local, réutilise un ng serve déjà démarré.
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env['CI'],
  },
});
