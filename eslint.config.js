// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

// Configuration « flat » : un bloc par type de fichier, créée par ng add angular-eslint.
module.exports = defineConfig([
  // Fichiers TypeScript : règles recommandées d'ESLint, de typescript-eslint et d'angular-eslint.
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    // processor : vérifie aussi les templates écrits directement dans un fichier .ts.
    processor: angular.processInlineTemplates,
    // 1. languageOptions, puis parserOptions : activer projectService, pour qu'ESLint lise les tsconfig et connaisse les types.
    languageOptions: {
      parserOptions: { projectService: true },
    },
    rules: {
      // 2. Règle no-floating-promises de typescript-eslint, au niveau error : signale une promesse que personne n'attend.
      //    Elle a besoin des types pour reconnaître une promesse, d'où le bloc 1.
      '@typescript-eslint/no-floating-promises': 'error',

      // Sélecteurs : le préfixe app est obligatoire, en camelCase pour une directive et en kebab-case pour un composant.
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  // Templates HTML : règles recommandées d'Angular et règles d'accessibilité.
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },
]);
