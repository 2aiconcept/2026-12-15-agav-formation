# Mini CRM : plan de réalisation

Étapes dans l'ordre. Chaque étape se déroule selon `docs/methode-pedagogique.md`. Coche une étape à la fin de sa phase code, juste avant le commit, et termine sa phase tests avant de passer à la suivante. Ne commence une étape que lorsque le formateur la lance.

La mention `E2E : <règle>` signale une étape qui a une phase 3 (tests E2E) : soit elle termine un parcours de `docs/E2E-TESTING.md`, soit elle regroupe les tests E2E de toute une partie, comme l'étape 25. Dans le premier cas, annonce-le dans la conversation à la fin de sa phase 1 ou 2.

1. [x] Créer l'application avec `ng new`.
2. [x] Ajouter `CLAUDE.md` et `docs/` pour l'IA.
3. [x] Ajouter `design/` avec les maquettes et les captures.
4. [x] Déclarer les MCP Angular CLI et Playwright dans `.mcp.json`.
5. [x] Installer Bootstrap.
6. [x] Installer Bootstrap Icons.
7. [x] Créer `shared/icon-component` et `shared/icons-names.ts`.
8. [x] Installer Playwright.
9. [x] Racine de l'application : `App` renommé en `AppComponent` (template réduit à `<router-outlet />`), `app.config.ts` avec `withComponentInputBinding()` et `canceledNavigationResolution: 'computed'`.
10. [x] Feature Auth : pages `page-login` et `page-register` (titre seul), `AUTH_ROUTES` chargé en lazy avec `loadChildren`. Sans guard.
11. [x] Shell et feature Opportunités : `ShellComponent` minimal (`<router-outlet />`), pages liste, création et modification (titre seul, `id` reçu en `input()`), `OPPORTUNITIES_ROUTES` en lazy dans les `children` du shell, page `page-not-found` affichée par la route `**`, hors du shell (COM-05). La redirection `''` reste vers `/login` jusqu'à l'étape qui ajoutera `authGuard`, où elle passera vers `/opportunities`. Sans guard.
12. [x] ESLint : `ng add angular-eslint`, règle `no-floating-promises`. `ng lint` passe sur tout le code existant.
13. [x] `eslint-plugin-boundaries` et `eslint-import-resolver-typescript` : les 4 zones et leurs règles d'import, syntaxe v7.
14. [x] Compodoc : installer `@compodoc/compodoc`, script npm `compodoc` qui génère la documentation du code dans `compodoc/` (ignoré par Git), et non dans `documentation/`, le dossier par défaut de l'outil, qui contient la documentation technique. Commentaires JSDoc (`/** */`) sur les éléments publics existants.

### Authentification

15. [x] Environnements et client HTTP : `environment.development.ts` (importé par le code) et `environment.prod.ts` (qui le remplace en production) avec `apiUrl`, `provideHttpClient()` dans `app.config.ts`. Sans intercepteur.
16. [x] `auth-model.ts`, puis `AuthApiService` : `register()` et `login()`.
17. [x] `SessionService` en mémoire : signals `token` et `user`, `computed` `isLoggedIn`, `start()` et `logout()`. Sans `localStorage`, ajouté à l'étape 22.
18. [x] Mise en page de l'authentification : `layout-1` dans `core/layout/`, `auth-presentation` et `auth-tabs` dans `features/auth/`, utilisés par les pages de connexion et d'inscription (COM-03).
19. [x] Page de connexion : composant `form-login` (formulaire Signal Forms et validations), utilisé par `page-login`, appel de l'API, messages d'erreur, arrivée sur la liste (AUTH-02).
20. [x] Page d'inscription : composant `form-register` (formulaire Signal Forms et validations), utilisé par `page-register`, connexion directe après la création du compte (AUTH-01).
21. [x] `authGuard` sur la route du shell, `guestGuard` sur la route parente de l'authentification, redirection de `''` changée de `/login` vers `/opportunities` (AUTH-03). Un rechargement de la page perd encore la session : l'étape 22 le corrige.
22. [x] Session conservée : `SessionService` enregistre `token` et `user` dans le `localStorage`, les relit au démarrage et les efface à la déconnexion (AUTH-04).
23. [ ] `header` (nom de l'application en texte) et `nav` dans le shell (COM-04).
24. [ ] `user-connected` (initiales, nom, e-mail) dans l'en-tête, et déconnexion (COM-04, AUTH-05).
25. [ ] Tests E2E de l'authentification : socle Playwright (projet `setup`, `storageState`, fixtures, page objects) et les cinq parcours. Cette étape n'a ni phase 1 ni phase 2. `E2E : AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05`.

### Opportunités

26. À définir. Cette partie commence par `authInterceptor`, avec le cas du token expiré (`401`), à préciser dans les specs.
