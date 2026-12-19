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
23. [x] `header` (nom de l'application en texte) et `nav` dans le shell (COM-04).
24. [x] `user-connected` (initiales, nom, e-mail) dans l'en-tête, et déconnexion (COM-04, AUTH-05).
25. [x] Tests E2E de l'authentification : socle Playwright (projet `setup`, `storageState`, fixtures, page objects) et les cinq parcours. Cette étape n'a ni phase 1 ni phase 2. `E2E : AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05`.

### Opportunités

Les composants de la liste n'ont pas de spec dédiée (`docs/TESTING.md`) : le test de la page de liste, créé à l'étape 31, est complété à chaque étape suivante.

26. [x] `authInterceptor` : ajoute `Authorization: Bearer <token>` aux requêtes vers `environment.apiUrl`, enregistré avec `withInterceptors()`. Sans gestion des erreurs.
27. [x] Session refusée par l'API : sur un `401` ou un `403`, sauf pour la connexion et l'inscription, `authInterceptor` ferme la session et navigue vers `/login` (AUTH-06). Le test E2E viendra à l'étape 31, la première où un écran envoie une requête avec le token.
28. [x] `data-access/` : modèles et services API des opportunités, des clients et des contacts.
29. [x] `opportunities-view-model.ts`, `format-rows-util.ts` et `compute-stats-util.ts` (OPP-01).
30. [x] `@ngrx/signals` et `OpportunitiesStore` : état, `rows` et `stats` en `computed`, `load()` avec `forkJoin`, fourni par la route de la feature (OPP-01).
31. [x] Page liste, partie haute : `top-section-title` dans `shared/`, titre, résumé « N opportunités · total » et bouton « Nouvelle opportunité », locale `fr-FR`, états chargement et erreur (OPP-01, COM-02). `E2E : AUTH-06`, la session refusée par l'API au chargement de la liste.
32. [x] `card-status-stats` : les quatre cartes, `STATUS_CLASSES` et pipe `statusLabel` (OPP-01, COM-01).
33. [x] `table-opportunities` : le tableau, « — » pour un nom absent, message quand la liste est vide (OPP-01). Les boutons « Modifier » et « Supprimer » sont affichés, sans action.

34. [x] `ConfirmDialogService` et `confirm-dialog` dans `shared/` : `<dialog>` natif ouvert avec `showModal()`, `confirm()` qui renvoie une `Promise<boolean>`, placé une fois dans `app-component.html`. Dans les tests Vitest, `showModal()` est simulé dans `test-setup.ts`, car jsdom ne le fournit pas.
35. [x] Suppression depuis la liste : output `remove` du tableau, `confirm()` avec les textes d'OPP-04, `store.remove()` en `rxMethod` avec `concatMap`, message « La suppression a échoué. ». Fixtures E2E `api` et `opportunity`, avec `E2E_API_URL` (OPP-04). `E2E : OPP-04`.
36. [x] Page de création : `layout-2` dans `core/layout/`, `top-section-return` dans `shared/` avec « Retour à la liste », encadré « À savoir » (OPP-02, COM-03).
37. [x] `form-opportunity` : titre, description, montant et statut en Signal Forms, validations, boutons « Annuler » et « Enregistrer », outputs `save` et `cancelled` (OPP-02).
38. [ ] Listes Client et Contact dépendantes : `linkedSignal`, `computed` des contacts du client, `[ngValue]`, textes d'aide (OPP-02).
39. [ ] Enregistrement d'une création : `store.add()`, retour à la liste, message « L'enregistrement a échoué. » (OPP-02). `E2E : OPP-02`.
40. [ ] Page de modification : `rxResource` sur `getById`, formulaire prérempli, `store.update()`, retour à la liste, message « Impossible de charger l'opportunité. » (OPP-03).
41. [ ] Récapitulatif en direct : `card-opportunity-summary`, `model()` et `[(draft)]` (OPP-03). `E2E : OPP-03`.
42. [ ] Bandeau « Saisie en cours, non enregistrée » et « Modifications non enregistrées », avec `dirty()` des Signal Forms (OPP-02, OPP-03).
43. [ ] `unsavedChangesGuard` sur la création et la modification, avec la boîte de dialogue de l'étape 34 (OPP-05). `E2E : OPP-05`.
