// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
// 1. Importer eslint-plugin-boundaries, avec require comme les autres.
const boundaries = require('eslint-plugin-boundaries');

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
  // Règles d'import entre les zones de src/app (docs/specs-techniques.md, section 2).
  // 2. Nouveau bloc pour les fichiers .ts de src : y déclarer le plugin boundaries, puis les réglages (settings) suivants.
  //    import/resolver : le résolveur typescript, pour retrouver le fichier .ts visé par un import.
  //    boundaries/elements : un type par zone (core, shared, data-access, feature) et le dossier qui lui correspond.
  //    Pour feature, l'étoile après features/ fait de chaque dossier une feature distincte.
  {
    files: ['src/**/*.ts'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: true },
      'boundaries/elements': [
        { type: 'core', pattern: 'src/app/core' },
        { type: 'shared', pattern: 'src/app/shared' },
        { type: 'data-access', pattern: 'src/app/data-access' },
        { type: 'feature', pattern: 'src/app/features/*' },
      ],
    },

    // 3. Dans ce même bloc, la règle boundaries/dependencies au niveau error : tout interdire par défaut, puis deux autorisations.
    //    core peut importer shared ; une feature peut importer core, shared et data-access.
    //    shared et data-access n'ont aucune ligne : ils ne peuvent importer aucune autre zone.
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'core' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              from: { element: { type: 'feature' } },
              allow: { to: { element: { types: ['core', 'shared', 'data-access'] } } },
            },
          ],
        },
      ],
    },
  },
]);
