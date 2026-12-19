# Mini CRM : documentation technique

Cette documentation décrit l'application telle qu'elle est aujourd'hui : comment l'installer, comment elle est organisée et comment fonctionne chaque brique déjà en place. Elle est complétée à la fin de chaque étape de développement.

Les règles du projet (ce que l'application doit faire, comment nommer et ranger les fichiers, comment tester) sont dans le dossier `docs/`. Ce document explique le code qui en résulte.

## Sommaire

1. Démarrer le projet
2. Stack technique
3. Organisation du dépôt
4. Démarrage de l'application et routeur
5. Mise en forme : Bootstrap
6. Icônes : `IconComponent`
7. Outils pour l'IA
8. Tests
9. Qualité du code : ESLint
10. Authentification (`core/auth/`)
11. Accès aux données (`data-access/`)
12. Liste des opportunités (`features/opportunities/`)
13. Boîte de dialogue de confirmation (`shared/`)
14. Journal des étapes

## 1. Démarrer le projet

Prérequis : Node.js et npm (le projet déclare `npm@11.21.3`).

| Action | Commande |
| --- | --- |
| Installer les dépendances | `npm install` |
| Lancer l'application en local | `ng serve`, puis ouvrir `http://localhost:4200` |
| Construire pour la production | `ng build` (résultat dans `dist/`) |
| Vérifier la qualité du code | `ng lint` |
| Lancer les tests unitaires | `ng test --watch=false` |
| Installer le navigateur des tests E2E (une fois par machine) | `npx playwright install chromium` |
| Lancer les tests end-to-end | `npm run e2e` |

L'application appelle une API REST déjà déployée : `https://mini-crm-api-jwt-production.up.railway.app/api`. Sa documentation Swagger est disponible sur `/api-docs`, à la racine du serveur.

> Remarque : `ng build` affiche aujourd'hui un avertissement de budget (bundle initial d'environ 550 kB, pour un seuil d'avertissement de 550 kB fixé dans `angular.json`). Il vient de la feuille de style complète de Bootstrap. Ce n'est pas une erreur : le seuil d'erreur est à 700 kB.

## 2. Stack technique

| Outil | Version | Rôle |
| --- | --- | --- |
| Angular | 22.3 | Framework. Composants standalone, sans zone.js (détection des changements par les signals). |
| NgRx Signals (`@ngrx/signals`) et NgRx Operators (`@ngrx/operators`) | 22.0 | État des features avec `signalStore`, `rxMethod` et `tapResponse` |
| TypeScript | 6.0 | Langage. Le mode strict est actif, y compris dans les templates. |
| Vitest | 5 | Tests unitaires et d'intégration, lancés par `ng test` avec jsdom |
| `@vitest/coverage-v8` | 5.1 | Mesure de la couverture, avec `ng test --coverage`. Sa version suit celle de Vitest. |
| Playwright (`@playwright/test`) | 1.65.2, version exacte | Tests end-to-end, lancés par `npm run e2e` |
| `@types/node` | 26 | Types de Node.js, pour la configuration et les tests Playwright |
| Bootstrap | 5.3 | Mise en forme |
| Bootstrap Icons | 1.13 | Icônes, utilisées uniquement via `IconComponent` |
| Prettier | 3.8 | Formatage du code |
| ESLint, avec angular-eslint et typescript-eslint | 10, 22.8 et 8.72 | Détection des erreurs probables et des mauvaises pratiques, lancée par `ng lint` |


> Remarque : lors d'un `npm install`, npm 11 peut afficher un avertissement `install-scripts` pour `esbuild`, `lmdb` et `msgpackr-extract`. npm n'exécute plus par défaut les scripts d'installation des paquets. L'application se construit et se teste normalement malgré cet avertissement.

## 3. Organisation du dépôt

```text
CLAUDE.md               instructions pour Claude Code (voir section 6)
docs/                   règles du projet, écrites pour Claude Code
documentation/          cette documentation technique, écrite pour les développeurs
design/maquettes/       maquettes HTML de chaque écran
design/captures/        captures PNG des mêmes écrans
e2e/                    tests end-to-end Playwright
├── auth.setup.ts       se connecte une fois et enregistre la session
├── auth.spec.ts        parcours d'authentification
├── opportunities.spec.ts  parcours des opportunités
├── fixtures.ts         page objects, compte de test, accès à l'API et données de test fournis aux tests
├── pages/              un page object par écran, plus l'en-tête et la boîte de confirmation
└── tsconfig.json       vérification des types des fichiers E2E et de playwright.config.ts
.env.example            modèle des variables du compte de test et de l'API de recette, à copier en .env
playwright.config.ts    configuration de Playwright
eslint.config.js        règles d'ESLint
public/                 fichiers servis tels quels (favicon)
src/
├── index.html, main.ts, styles.css, theme.css
├── environments/       adresse de l'API, un fichier par environnement
│   ├── environment.development.ts      importé par le code, utilisé par ng serve
│   └── environment.prod.ts             remplace le précédent en production
├── testing/            données et préparation communes aux specs
│   ├── auth-factory.ts                 utilisateur et réponse d'authentification
│   ├── opportunity-factory.ts          opportunité et données d'une opportunité à envoyer
│   ├── company-factory.ts              client
│   ├── contact-factory.ts              contact
│   ├── opportunity-api-fakes.ts        fausses API des opportunités, des clients et des contacts
│   ├── normalize-spaces-util.ts        normalizeSpaces() : espaces insécables remplacées par des espaces ordinaires
│   └── test-setup.ts                   vide le localStorage avant chaque test
└── app/
    ├── app-component.ts, .html, .css   composant racine
    ├── app.config.ts                   configuration de l'application (routeur…)
    ├── app.routes.ts                   routes de l'application
    ├── core/           transverse à toute l'application
    │   ├── auth/
    │   │   ├── auth-model.ts           types échangés avec l'API d'authentification
    │   │   ├── auth-api-service.ts     requêtes d'inscription et de connexion
    │   │   ├── auth-api-service.spec.ts     ses tests
    │   │   ├── auth-interceptor.ts     ajoute le token aux requêtes, déconnecte si l'API refuse la session
    │   │   ├── auth-interceptor.spec.ts    ses tests
    │   │   ├── auth-guard.ts           réserve une route aux utilisateurs connectés
    │   │   ├── auth-guard.spec.ts      ses tests
    │   │   ├── guest-guard.ts          réserve une route aux visiteurs
    │   │   ├── guest-guard.spec.ts     ses tests
    │   │   ├── session-service.ts      session : token et utilisateur connecté, conservés dans le localStorage
    │   │   └── session-service.spec.ts     ses tests
    │   └── layout/
    │       ├── shell-component.ts, .html, .css             cadre de la zone connectée
    │       ├── header-component.ts, .html, .css            en-tête : nom de l'application, menu, utilisateur et déconnexion
    │       ├── user-connected-component.ts, .html, .css    initiales, nom, e-mail et bouton « Déconnexion »
    │       ├── user-connected-component.spec.ts            ses tests
    │       ├── nav-component.ts, .html, .css               menu
    │       ├── page-not-found-component.ts, .html, .css    page des URL inconnues
    │       ├── layout-1-component.ts, .html, .css          mise en page à deux colonnes égales
    │       └── layout-2-component.ts, .html, .css          mise en page à deux colonnes, large et étroite
    ├── data-access/    accès à l'API, un dossier par ressource, sans état
    │   ├── opportunities/  opportunity-model.ts, opportunity-api-service.ts et son spec
    │   ├── companies/      company-model.ts, company-api-service.ts et son spec
    │   └── contacts/       contact-model.ts, contact-api-service.ts et son spec
    ├── features/       une fonctionnalité par dossier
    │   ├── auth/
    │   │   ├── auth.routes.ts                              routes de la feature
    │   │   ├── auth-presentation-component.ts, .html, .css panneau de présentation
    │   │   ├── auth-tabs-component.ts, .html, .css         onglets Connexion et Inscription
    │   │   ├── form-login-component.ts, .html, .css        formulaire de connexion
    │   │   ├── form-login-component.spec.ts                ses tests
    │   │   ├── form-register-component.ts, .html, .css     formulaire d'inscription
    │   │   ├── form-register-component.spec.ts             ses tests
    │   │   ├── page-login-component.ts, .html, .css        page de connexion
    │   │   ├── page-login-component.spec.ts                ses tests
    │   │   ├── page-register-component.ts, .html, .css     page d'inscription
    │   │   └── page-register-component.spec.ts             ses tests
    │   └── opportunities/
    │       ├── opportunities.routes.ts                     routes de la feature
    │       ├── opportunities-store.ts, .spec.ts            état de la feature : listes, chargement, lignes et statistiques, et ses tests
    │       ├── opportunities-view-model.ts                 types d'affichage : lignes et statistiques
    │       ├── format-rows-util.ts, .spec.ts               lignes du tableau, avec les noms, et ses tests
    │       ├── compute-stats-util.ts, .spec.ts             nombre et montant, au total et par statut, et ses tests
    │       ├── page-opportunity-list-component.ts, .html, .css     liste : en-tête, cartes, tableau, chargement et erreur
    │       ├── table-opportunities-component.ts, .html, .css       tableau des opportunités
    │       ├── card-status-stats-component.ts, .html, .css         les quatre cartes par statut
    │       ├── status-classes-util.ts                      classes Bootstrap de chaque statut
    │       ├── status-label-pipe.ts, .spec.ts              pipe statusLabel : « Gagne » affiché « Gagné », et ses tests
    │       ├── page-opportunity-list-component.spec.ts             ses tests
    │       ├── page-opportunity-create-component.ts, .html, .css   création : en-tête, formulaire et encadré « À savoir »
    │       ├── form-opportunity-component.ts, .html, .css          formulaire d'une opportunité : champs, validations, Annuler et Enregistrer
    │       ├── form-opportunity-component.spec.ts                  ses tests
    │       ├── unsaved-changes-guard.ts                            guard « Quitter sans enregistrer ? » et interface HasUnsavedChanges
    │       ├── unsaved-changes-guard.spec.ts                       ses tests
    │       ├── card-opportunity-summary-component.ts, .html, .css  récapitulatif en direct de la modification
    │       ├── card-opportunity-summary-component.spec.ts          ses tests
    │       └── page-opportunity-edit-component.ts, .html, .css     modification
    └── shared/         briques réutilisables, sans notion métier
        ├── icon-component.ts, .html, .css
        ├── icons-names.ts
        ├── top-section-title-component.ts, .html, .css     en-tête d'une page : titre, sous-titre et actions
        ├── top-section-return-component.ts, .html, .css    en-tête d'une page de saisie : lien de retour, titre et actions
        ├── confirm-dialog-service.ts, .spec.ts             pose une question et renvoie la réponse dans une Promise, et ses tests
        └── confirm-dialog-component.ts, .html, .css        boîte de dialogue de confirmation, placée dans AppComponent
            confirm-dialog-component.spec.ts                ses tests
```

Le code de l'application est réparti en quatre zones, avec des imports qui ne vont que dans un sens. Pour l'instant, la zone `data-access/` n'existe pas encore.

| Zone | Contenu | Peut importer |
| --- | --- | --- |
| `core/` | authentification, cadre de l'application (en-tête, layouts) | `shared/` |
| `shared/` | composants, services et pipes génériques | rien de l'application |
| `data-access/` | modèles et services d'appel à l'API | rien des autres zones |
| `features/` | une fonctionnalité par dossier, chargée à la demande | `core/`, `shared/`, `data-access/` |

Le détail de l'arborescence cible et des conventions de nommage est dans `docs/specs-techniques.md`, sections 2 et 3.

## 4. Démarrage de l'application et routeur

### Démarrage

`src/main.ts` démarre l'application avec `bootstrapApplication(AppComponent, appConfig)`. L'application est standalone : il n'y a aucun `NgModule`. Elle est aussi zoneless : zone.js n'est pas chargé, et ce sont les signals qui déclenchent la mise à jour de l'affichage.

### Composant racine (`app-component.ts`)

`AppComponent` (sélecteur `app-root`, attendu par `index.html`) n'a aucune logique. Son template ne contient que `<router-outlet />`, l'emplacement où le routeur affiche la page de la route active. Il importe donc seulement `RouterOutlet`.

La mise en page (en-tête, menu) ne se trouve pas dans la racine : elle dépend de la route. Elle est portée par `ShellComponent`, parent des routes de la zone connectée (voir « Le shell » plus bas).

Le composant racine suit la convention de nommage du projet (`app-component.ts`, classe `AppComponent`), et non celle du CLI (`app.ts`, classe `App`). Il n'a pas de test : un template sans logique ne se teste pas (voir `docs/TESTING.md`).

### Configuration (`app.config.ts`)

| Fournisseur | Rôle |
| --- | --- |
| `provideBrowserGlobalErrorListeners()` | transmet à Angular les erreurs non interceptées du navigateur |
| `provideRouter(routes, …)` | déclare le routeur et les routes de `app.routes.ts` |
| `withComponentInputBinding()` | les paramètres de route, les query params et les `data` d'une route arrivent directement dans les `input()` du composant routé, sans injecter `ActivatedRoute` |
| `withRouterConfig({ canceledNavigationResolution: 'computed' })` | quand une navigation est annulée (par un guard, après un « retour » du navigateur), Angular ramène l'historique du navigateur exactement à sa position précédente, au lieu de remplacer l'entrée courante |
| `provideHttpClient(withInterceptors([authInterceptor]))` | configure `HttpClient`, qui envoie les requêtes à l'API avec `fetch`, et y enregistre `authInterceptor` |

Exemple de paramètre de route reçu en input, pour une route `:id/edit` :

```ts
readonly id = input.required({ transform: numberAttribute });
```

### Environnements (`src/environments/`)

L'adresse de l'API est écrite une seule fois par environnement, dans la propriété `apiUrl`. Le code importe toujours `environment.development.ts` :

```ts
import { environment } from '../../../environments/environment.development';
```

`ng serve` utilise ce fichier tel quel. Pour `ng build`, l'option `fileReplacements` de la configuration `production`, dans `angular.json`, met `environment.prod.ts` à sa place. Les deux fichiers doivent donc avoir les mêmes propriétés. Aujourd'hui, ils contiennent la même adresse, celle de l'API Railway.

Le contenu de ces fichiers est envoyé au navigateur : n'y écrivez jamais de mot de passe ni de clé privée.

### Routes (`app.routes.ts`)

| URL | Page affichée | Déclarée dans |
| --- | --- | --- |
| `/` | redirection vers `/opportunities` | `app.routes.ts` |
| `/login` | `PageLoginComponent` | `features/auth/auth.routes.ts` |
| `/register` | `PageRegisterComponent` | `features/auth/auth.routes.ts` |
| `/opportunities` | `PageOpportunityListComponent`, dans le shell | `features/opportunities/opportunities.routes.ts` |
| `/opportunities/new` | `PageOpportunityCreateComponent`, dans le shell | `features/opportunities/opportunities.routes.ts` |
| `/opportunities/:id/edit` | `PageOpportunityEditComponent`, dans le shell | `features/opportunities/opportunities.routes.ts` |
| toute autre URL (`**`) | `PageNotFoundComponent` | `app.routes.ts` |

Chaque feature déclare ses propres routes dans un fichier `<feature>.routes.ts`. `app.routes.ts` ne connaît pas les pages des features : il charge seulement le tableau de routes de la feature, avec `loadChildren` et un `import()` dynamique. Le fichier de la feature exporte son tableau par défaut (`export default AUTH_ROUTES;`), ce qui permet d'écrire `loadChildren: () => import('./features/auth/auth.routes')` sans `.then()`. Toutes les features suivent cette forme. Le code de la feature est ainsi placé dans un fichier JavaScript séparé (`auth-routes` dans la sortie de `ng build`), téléchargé quand le routeur en a besoin.

La route parente de la feature Auth a un `path` vide : elle regroupe ses deux pages sans ajouter de segment à l'URL. Comme un `path` vide correspond au début de toutes les URL, le routeur charge aussi cette feature quand il cherche une autre adresse.

Les pages Opportunités n'affichent pour l'instant que leur titre. Au démarrage, `/` redirige vers `/opportunities` ; `authGuard` renvoie ensuite un visiteur vers `/login`.

Pour ajouter une page à une feature, il suffit d'ajouter une route dans son fichier `<feature>.routes.ts`. Les fichiers de routes et les pages sans logique n'ont pas de test dédié (voir `docs/TESTING.md`).

### Les guards (`core/auth/auth-guard.ts` et `guest-guard.ts`)

Deux guards `CanActivateFn` lisent `SessionService.isLoggedIn()` avant l'affichage d'une route (AUTH-03) :

| Guard | Posé sur | Utilisateur connecté | Visiteur |
| --- | --- | --- | --- |
| `authGuard` | la route du shell | la page s'affiche | redirection vers `/login` |
| `guestGuard` | la route parente de la feature Auth | redirection vers `/opportunities` | la page s'affiche |

Chaque guard est posé une seule fois, sur une route parente, et s'applique à toutes ses pages. Une feature ajoutée dans les `children` du shell est donc protégée sans autre code. Pour rediriger, un guard renvoie un `UrlTree` : le routeur annule la navigation en cours et va à cette adresse.

La page introuvable n'a pas de guard : elle s'affiche pour tout le monde. Les guards améliorent la navigation, mais ne protègent pas les données : c'est l'API qui refuse une requête sans token valide.

### Le shell (`core/layout/shell-component.ts`)

L'application contient deux `<router-outlet />` :
- le premier, dans `AppComponent`, affiche une page Auth, la page introuvable ou le shell ;
- le second, dans `ShellComponent`, affiche la page active de la zone connectée.

Une route racine s'affiche dans le premier outlet, une route placée dans les `children` de la route du shell s'affiche dans le second. Pour ajouter une feature à la zone connectée, il faut ajouter sa route dans ces `children`.

### L'en-tête et le menu (`header-component.ts` et `nav-component.ts`)

Le shell affiche `HeaderComponent` au-dessus de la page, dans toute la zone connectée (COM-04). Quand on change de page, l'en-tête reste en place : seul le contenu du second `<router-outlet />` est remplacé. Les pages de connexion, d'inscription et introuvable n'ont pas d'en-tête, car elles sont en dehors du shell.

`HeaderComponent` affiche le nom de l'application et contient `NavComponent`, le menu. Le lien de la page ouverte est mis en évidence par `routerLinkActive`, et annoncé aux lecteurs d'écran par `ariaCurrentWhenActive`. Il reste actif sur toutes les adresses qui commencent par la sienne, comme `/opportunities/new`.

Pour ajouter une entrée au menu, il suffit d'ajouter un lien dans `nav-component.html`, avec les mêmes attributs. Le menu ne connaît que des adresses et n'importe rien des features.

### L'utilisateur connecté et la déconnexion (`user-connected-component.ts`)

`UserConnectedComponent`, à droite de l'en-tête, affiche les initiales, le nom et l'e-mail de l'utilisateur (COM-04). Il reçoit l'utilisateur par son input `user`, calcule les initiales avec un `computed()`, et signale le clic sur « Déconnexion » par son output `logout`. Il ne connaît ni la session ni le routeur.

`HeaderComponent` lui passe l'utilisateur de `SessionService`, et réagit à l'output dans `logOut()` : il ferme la session, puis navigue vers `/login` (AUTH-05). L'ordre compte : si la session était encore ouverte, `guestGuard` renverrait vers `/opportunities`.

Le shell, l'en-tête et le menu n'ont pas de test Vitest : les tests E2E vérifient l'en-tête et la déconnexion.

### La page introuvable (`core/layout/page-not-found-component.ts`)

La route `**` affiche `PageNotFoundComponent` pour toute URL inconnue. Elle n'utilise pas `redirectTo`, ce qui garde l'adresse saisie dans le navigateur. Le composant est chargé en lazy avec `loadComponent`, car la plupart des utilisateurs ne le verront jamais ; il est déclaré avec `export default class`, ce qui évite un `.then()`. Elle doit rester la dernière du tableau, car le routeur retient la première route qui correspond. Son lien « Retour à l'accueil » mène à `/`.

## 5. Mise en forme : Bootstrap

Bootstrap et Bootstrap Icons sont installés avec npm :

```bash
npm install bootstrap bootstrap-icons
```

Leurs feuilles de style sont déclarées dans `angular.json`, tableau `projects.mini-crm.architect.build.options.styles` :

```json
"styles": [
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
  "node_modules/bootstrap-icons/font/bootstrap-icons.min.css",
  "src/styles.css",
  "src/theme.css"
]
```

- L'ordre compte : Bootstrap d'abord, puis les icônes, puis les styles de l'application, qui peuvent ainsi surcharger ceux de Bootstrap.
- Seul le CSS de Bootstrap est chargé, pas son JavaScript. Les composants qui en ont besoin (boîtes de dialogue, par exemple) sont réalisés en Angular, avec l'élément natif `<dialog>`.
- Après une modification d'`angular.json`, il faut relancer `ng serve`.

Règles de mise en forme du projet :
- on utilise les classes de Bootstrap (`btn`, `card`, `row`, `col-lg-6`…) plutôt que du CSS écrit à la main ;
- les couleurs se règlent par les variables CSS de Bootstrap (`--bs-*`), dans `src/theme.css`, chargé en dernier pour passer après Bootstrap. Ce fichier redéfinit aussi les variables propres aux boutons (`--bs-btn-*`), que `--bs-primary` ne suffit pas à recolorer, le fond blanc des cartes et des champs, et les couleurs des onglets (`nav-pills`) ;
- les fichiers `.css` des composants restent vides, sauf besoin précis.

**Langue et montants (COM-02).** `app.config.ts` enregistre les règles du français avec `registerLocaleData(localeFr)`, et fournit `LOCALE_ID` avec la valeur `fr-FR`. Le pipe `currency` affiche ainsi `currency: 'EUR' : 'symbol' : '1.0-0'` sous la forme « 260 000 € », avec des espaces insécables. Dans un test, un montant se compare donc avec une expression régulière, ou après `normalizeSpaces()`.

## 6. Icônes : `IconComponent`

### Principe

Les écrans n'utilisent jamais directement les classes de Bootstrap Icons (`bi-trash3`…). Ils affichent une icône par un nom métier :

```html
<app-icon name="delete" />
```

Deux fichiers seulement connaissent Bootstrap Icons :

| Fichier | Rôle |
| --- | --- |
| `src/app/shared/icons-names.ts` | table de correspondance entre un nom et une classe Bootstrap Icons |
| `src/app/shared/icon-component.ts` | composant qui reçoit le nom et affiche l'icône correspondante |

Changer de bibliothèque d'icônes revient donc à modifier ces deux fichiers, sans toucher aux écrans.

### La table de correspondance (`icons-names.ts`)

```ts
export const ICONS = {
  add: 'bi-plus-lg',
  edit: 'bi-pencil',
  delete: 'bi-trash3',
  back: 'bi-chevron-left',
  alert: 'bi-exclamation-triangle',
} as const;

export type IconName = keyof typeof ICONS;
```

- `as const` rend la table en lecture seule : aucune partie de l'application ne peut la modifier. Chaque valeur garde aussi son type exact (`'bi-plus-lg'` au lieu de `string`).
- `IconName` est déduit des clés de la table : `'add' | 'edit' | 'delete' | 'back' | 'alert'`. Il n'y a pas de liste à tenir à jour à la main.

| Nom | Classe | Utilisation |
| --- | --- | --- |
| `add` | `bi-plus-lg` | bouton « Nouvelle opportunité » |
| `edit` | `bi-pencil` | bouton « Modifier » |
| `delete` | `bi-trash3` | bouton « Supprimer » |
| `back` | `bi-chevron-left` | lien de retour à la liste |
| `alert` | `bi-exclamation-triangle` | bandeau de saisie non enregistrée |

### Le composant (`icon-component.ts`)

```ts
export class IconComponent {
  readonly name = input.required<IconName>();
  protected readonly iconClass = computed(() => ICONS[this.name()]);
}
```

```html
<i class="bi" [class]="iconClass()" aria-hidden="true"></i>
```

- `name` est un input obligatoire, typé `IconName`. Un nom inconnu est refusé à la compilation : `<app-icon name="trash" />` provoque l'erreur `Type '"trash"' is not assignable to type '"add" | "edit" | "delete" | "back" | "alert"'`.
- `iconClass` est un `computed` : il traduit le nom en classe et se recalcule automatiquement si le parent change le nom.
- Le parent n'importe que `IconComponent`, dans le tableau `imports` de son décorateur. Il n'a pas besoin d'importer `ICONS`.
- `aria-hidden="true"` masque l'icône aux lecteurs d'écran : le texte du bouton ou du lien porte le sens.

### Ajouter une icône

1. Choisir l'icône sur le site de Bootstrap Icons et noter sa classe (`bi-…`).
2. Ajouter une ligne dans `ICONS`, avec un nom qui décrit l'usage (`save`) plutôt que le dessin (`floppy`).
3. Utiliser `<app-icon name="save" />`. Le type `IconName` inclut le nouveau nom automatiquement.

## 7. Outils pour l'IA

Le projet est développé avec Claude Code. Plusieurs fichiers lui sont destinés.

| Fichier | Rôle |
| --- | --- |
| `CLAUDE.md` | instructions lues par Claude Code à chaque session : rôle, documents de référence, règles, commandes |
| `docs/specs-fonctionnelles.md` | ce que voit et fait l'utilisateur, règles numérotées (`COM`, `AUTH`, `OPP`) |
| `docs/specs-techniques.md` | stack, arborescence, nommage, contrat de chaque composant |
| `docs/architecture.md` | décisions d'architecture, leurs raisons et leurs pièges |
| `docs/TESTING.md`, `docs/E2E-TESTING.md` | méthode des tests Vitest et Playwright |
| `docs/plan.md` | étapes de réalisation de l'application |
| `docs/methode-pedagogique.md` | déroulé de chaque étape pendant la formation |
| `.mcp.json` | serveurs MCP mis à disposition de Claude Code |

Deux serveurs MCP sont déclarés dans `.mcp.json`. Ils sont lancés avec `cmd /c npx …`, la forme nécessaire sous Windows.

| Serveur | Commande | Usage |
| --- | --- | --- |
| `angular-cli` | `npx ng mcp` | documentation et bonnes pratiques Angular à jour |
| `playwright` | `npx @playwright/mcp@0.0.87` | piloter un navigateur pour comparer l'application aux captures de `design/` |

## 8. Tests

La méthode des tests est décrite dans `docs/TESTING.md` (Vitest) et `docs/E2E-TESTING.md` (Playwright).

### Tests unitaires et d'intégration (Vitest)

Les fichiers de test portent le suffixe `.spec.ts` et sont placés à côté du fichier testé.

| Commande | Usage |
| --- | --- |
| `ng test` | relance les tests à chaque modification, pendant le développement |
| `ng test --watch=false` | exécute les tests une seule fois |
| `ng test --watch=false --coverage` | ajoute la couverture ; le rapport est écrit dans `coverage/`, ignoré par Git |

Aucun seuil de couverture n'est encore configuré.

**Tests existants**

| Fichier | Ce qui est vérifié |
| --- | --- |
| `core/auth/auth-api-service.spec.ts` | `register()` (AUTH-01) et `login()` (AUTH-02) : adresse, verbe HTTP, données envoyées et réponse renvoyée |
| `core/auth/session-service.spec.ts` | pas de session au départ (AUTH-03), session ouverte par `start()` (AUTH-02), session entièrement effacée par `logout()` (AUTH-05), session retrouvée après un redémarrage (AUTH-04), mais pas après une déconnexion (AUTH-05) |
| `features/opportunities/page-opportunity-list-component.spec.ts` | titre et lien vers la création, résumé au singulier et au pluriel avec le total en euros, chargement et erreur sans résumé ; une carte par statut avec son nombre, son montant et sa part, « Gagné » accentué, cartes masquées pendant le chargement et après une erreur ; une ligne par opportunité avec ses boutons, « — » pour un nom absent, lien « Modifier » vers la modification, message de liste vide, tableau masqué pendant le chargement et après une erreur ; suppression : question posée avec le titre, ligne retirée et résumé à jour après confirmation, rien après annulation, message après un échec (OPP-01, OPP-04, COM-01, COM-02) |
| `features/opportunities/form-opportunity-component.spec.ts` | saisie envoyée prête pour l'API (« Gagné » envoyé `Gagne`, client et contact à `null`), « Prospect » par défaut, montant vide ou 0 envoyé à 0 ; aucune erreur à l'ouverture, titre obligatoire, montant négatif ou à décimales refusé avec son message, rien d'envoyé tant que la saisie est invalide ; « Annuler » émet `cancelled` sans `save` ; listes Client et Contact : contact désactivé avec « Choisissez d'abord un client » tant qu'aucun client n'est choisi, entreprises proposées, seuls les contacts du client, aucun pour un client sans contact, contact vidé au changement de client, `id` envoyés en nombres, textes d'aide (OPP-02, COM-01) ; modification : formulaire prérempli client et contact compris, valeurs renvoyées telles quelles sans changement, opportunité sans client ni contact, contact prérempli vidé au changement de client (OPP-03) ; saisie en cours envoyée à la page par `draftChange` à chaque changement (OPP-03) ; saisie en cours (`isDirty`) : fausse à l'ouverture de la création et de la modification, vraie après un titre, un statut, un client, un montant ou un contact changé (OPP-02, OPP-03) |
| `features/opportunities/page-opportunity-create-component.spec.ts` | entreprises du store passées au formulaire ; après « Enregistrer », retour à `/opportunities`, où la liste montre la nouvelle opportunité et le résumé à jour ; échec : « L'enregistrement a échoué. », la page et la saisie restent, et le message disparaît à l'essai suivant ; « Annuler » revient à la liste sans rien enregistrer (OPP-02) ; bandeau « Saisie en cours, non enregistrée » absent à l'ouverture, affiché après un titre tapé (OPP-02) ; indicateur et aucun formulaire tant que les listes chargent, puis formulaire avec les entreprises (OPP-02) ; sortie avec une saisie : question « Quitter sans enregistrer ? », « Rester sur la page » garde la saisie, « Quitter sans enregistrer » revient à la liste sans enregistrer ; aucune question après un enregistrement (OPP-05) |
| `features/opportunities/page-opportunity-edit-component.spec.ts` | indicateur pendant le chargement, opportunité de l'adresse chargée et formulaire prérempli, « Impossible de charger l'opportunité. » à la place du formulaire avec le lien de retour ; après « Enregistrer », retour à la liste avec les nouvelles valeurs ; échec : « L'enregistrement a échoué. » et saisie conservée ; « Annuler » sans enregistrement (OPP-03) ; récapitulatif mis à jour pendant la saisie du montant et du statut (OPP-03) ; bandeau « Modifications non enregistrées » absent à l'ouverture, affiché après un montant changé (OPP-03) ; indicateur et aucun formulaire tant que les listes chargent, puis formulaire prérempli (OPP-03) ; sortie après un changement : question posée, « Rester sur la page » garde la saisie ; aucune question après un enregistrement (OPP-05) |
| `features/opportunities/card-opportunity-summary-component.spec.ts` | noms du client et du contact, « — » sans client ni contact ou s'ils manquent dans les listes, « Gagné » et « 12 000 € », mise à jour quand la saisie change (OPP-03, COM-01, COM-02) |
| `features/opportunities/unsaved-changes-guard.spec.ts` | sans saisie en cours, sortie sans question ; avec une saisie, question avec les textes d'OPP-05 et `danger` ; la réponse décide de la sortie (OPP-05) |
| `features/opportunities/status-label-pipe.spec.ts` | texte affiché de chaque statut, « Gagné » pour `Gagne` (COM-01) |
| `features/opportunities/opportunities-store.spec.ts` | chargement des trois listes, état de chargement, message si les opportunités ne se chargent pas, lignes avec « — » si les clients ou les contacts ne se chargent pas, nouveau chargement après une erreur (OPP-01) ; suppression réussie, échouée sans perte de la liste, message effacé à la suppression suivante (OPP-04) ; ajout : opportunité créée ajoutée à la liste avec son `id`, totaux à jour, `Promise` rejetée et liste inchangée si l'API échoue (OPP-02) ; modification : opportunité remplacée par la réponse de l'API, à sa place, totaux à jour, `Promise` rejetée et liste inchangée si l'API échoue (OPP-03) |
| `features/opportunities/format-rows-util.spec.ts` | noms du client et du contact, « — » pour un nom absent ou introuvable, listes de noms vides, aucune opportunité (OPP-01) |
| `features/opportunities/compute-stats-util.spec.ts` | nombre et montant, au total et par statut, part de chaque statut non arrondie, quatre statuts à zéro sans opportunité (OPP-01) |
| `data-access/*/*-api-service.spec.ts` | adresse, verbe HTTP, données envoyées et réponse de chaque méthode des trois services API (OPP-01 à OPP-04), statut « Gagné » lu comme « Gagne » (COM-01) |
| `shared/confirm-dialog-service.spec.ts` | la question gardée jusqu'à la réponse, la réponse renvoyée à l'appelant, une réponse sans question ignorée (OPP-04) |
| `shared/confirm-dialog-component.spec.ts` | ouverture avec la question, réponse de chaque bouton, Échap comme annulation, bouton rouge ou bleu selon `danger` (OPP-04, OPP-05) |
| `core/auth/auth-interceptor.spec.ts` | token ajouté aux requêtes vers l'API, absent sans session, jamais envoyé vers un autre site (specs techniques, section 6) ; session fermée et retour à `/login` sur un `401` ou un `403` de l'API, erreur transmise au service, session conservée pour les autres erreurs (AUTH-06) |
| `core/auth/auth-guard.spec.ts` | un utilisateur connecté passe, un visiteur est renvoyé vers `/login` (AUTH-03) |
| `core/auth/guest-guard.spec.ts` | un visiteur passe, un utilisateur connecté est renvoyé vers `/opportunities` (AUTH-03) |
| `core/layout/user-connected-component.spec.ts` | nom, e-mail et initiales de l'utilisateur (COM-04), clic sur « Déconnexion » signalé au parent (AUTH-05) |
| `features/auth/form-login-component.spec.ts` | le formulaire seul (AUTH-02) : valeurs envoyées à la page, moment d'affichage et texte des erreurs de saisie |
| `features/auth/page-login-component.spec.ts` | la page avec une fausse API (AUTH-02) : session et navigation, messages d'erreur de l'API, bouton désactivé pendant l'envoi |
| `features/auth/form-register-component.spec.ts` | le formulaire seul (AUTH-01) : valeurs envoyées à la page, erreurs de saisie des quatre champs, mot de passe refusé à 5 caractères et accepté à 6 |
| `features/auth/page-register-component.spec.ts` | la page avec une fausse API (AUTH-01) : session et navigation, e-mail déjà utilisé, autres erreurs, formulaire toujours rempli, bouton désactivé pendant l'envoi |

**Tester un service HTTP.** Les tests utilisent le vrai `HttpClient` ; seul le réseau est remplacé, par `provideHttpClientTesting()`. `HttpTestingController` retrouve la requête avec `expectOne()` et y répond avec `flush()`. Après chaque test, `http.verify()` échoue si une requête non prévue est partie. L'adresse attendue est écrite en entier : la construire avec `environment.apiUrl` cacherait une erreur dans cette adresse.

Quand une requête part à la mauvaise adresse, `http.verify()` échoue à son tour et le test suivant peut échouer avec « Cannot configure the test module… ». Il faut alors corriger la première erreur affichée : les autres en découlent.

**Tester une page de la feature.** `RouterTestingHarness` ouvre l'adresse de la page, avec une route qui fournit `OpportunitiesStore`, comme `opportunities.routes.ts`. La page a ses vrais composants enfants et le vrai store ; seules les API sont remplacées, par `createOpportunityApiFakes()`. Le `TestBed` ne charge pas `app.config.ts` : le test enregistre lui-même les règles du français et fournit `LOCALE_ID`. Les montants se lisent avec `normalizeSpaces()`.

**Tester le store.** Le vrai store est fourni au `TestBed`, avec de fausses API. L'injecter lance le chargement (`onInit`) : les réponses des fausses API se préparent donc avant `TestBed.inject()`. Une réponse en attente se simule avec un `Subject`, qu'il faut terminer avec `complete()`, car `forkJoin` attend la fin de chaque requête.

**Tester une fonction pure.** Pas de `TestBed` : le test appelle la fonction avec des données des fabriques, puis compare le résultat à des valeurs écrites en dur. Un nombre à virgule se compare avec `toBeCloseTo()`, pas avec `toBe()`.

**Tester une `Promise` qui attend l'utilisateur.** Le test garde la `Promise` de `confirm()` sans l'attendre, clique, puis vérifie avec `await expect(promise).resolves`. Une fonction d'aide `async` ne doit pas renvoyer directement cette `Promise` : elle l'attendrait avant de se terminer, et le test resterait bloqué. On la renvoie dans un objet, `{ response }`.

**Tester un intercepteur.** Le test l'enregistre comme `app.config.ts`, avec `provideHttpClient(withInterceptors([authInterceptor]))`, puis `provideHttpClientTesting()`. Il envoie une vraie requête avec `HttpClient`, et lit ses en-têtes dans `HttpTestingController`. Pour simuler une réponse en erreur : `flush(null, { status: 401, statusText: 'Unauthorized' })`. La requête est envoyée avec `firstValueFrom()`, et le test attend l'échec de sa `Promise` avec `await expect(…).rejects` : la réaction de l'intercepteur est alors terminée.

**Tester un guard.** `TestBed.runInInjectionContext()` appelle le guard comme le fait le routeur, ce qui permet à `inject()` de fonctionner. Le test prépare la vraie session, puis lit la réponse : `true`, ou un `UrlTree` converti en texte avec `String()`. Ces tests ne vérifient pas que le guard est posé sur la bonne route : c'est le rôle des tests E2E.

**Tester un composant.** Les tests agissent comme un utilisateur : ils remplissent les champs, retrouvés par leur libellé, cliquent sur le bouton, puis lisent l'écran. Seule l'API est remplacée, par un faux service fourni dans le `TestBed`. Après une action, `await fixture.whenStable()` attend la mise à jour de l'écran. Il n'attend pas une `Promise` en cours dans le composant : quand la réponse de l'API arrive plus tard, `vi.waitFor()` réessaie la vérification jusqu'à ce qu'elle passe.

Il faut aussi attendre `whenStable()` après chaque champ rempli, et pas seulement après l'envoi. Sinon, l'écran ne se met pas à jour entre la saisie et l'envoi, et un formulaire vidé par erreur ne serait pas détecté.

**Stockage vidé avant chaque test.** `src/testing/test-setup.ts` appelle `localStorage.clear()` avant chaque test de l'application. Sans lui, une session ouverte par un test serait encore là au suivant. Ce fichier est déclaré dans `angular.json`, dans l'option `setupFiles` du target `test`. Le dossier `src/testing/` est compilé avec les tests (`tsconfig.spec.json`) et exclu de l'application (`tsconfig.app.json`).

**Simuler un rechargement de la page.** `TestBed.resetTestingModule()` détruit les services, puis `TestBed.inject()` en crée de nouveaux, sans vider le `localStorage`. Il faut lire le nouveau service : l'ancien garde ses valeurs en mémoire et ne prouverait rien.

**Données de test.** `src/testing/` contient une fabrique par ressource : `createUserProfile()` et `createAuthResponse()` dans `auth-factory.ts`, `createOpportunity()` et `createOpportunityInput()` dans `opportunity-factory.ts`, `createCompany()` et `createContact()`. Les valeurs par défaut reprennent les données de démo de l'API. Chaque fonction renvoie un objet complet, et un test ne précise que les champs qui comptent pour lui : `createUserProfile({ prenom: 'Marie' })`.

`IconComponent` n'a pas de test dédié : il ne contient pas de logique propre et sera vérifié à travers les tests des pages qui l'utilisent.

### Tests end-to-end (Playwright)

Les tests E2E suivent le parcours d'un utilisateur dans un vrai navigateur, avec la vraie API.

**Avant le premier lancement**, copier `.env.example` en `.env`. Ce fichier contient le compte de test (`E2E_USER_EMAIL`, `E2E_USER_PASSWORD`, `E2E_USER_NAME`) et l'adresse de l'API de recette (`E2E_API_URL`, avec le suffixe `/api`). Un `.env` créé avant l'ajout de `E2E_API_URL` doit être complété avec cette ligne. Il n'est pas commité. S'il manque, les tests s'arrêtent avec un message qui le dit.

**Parcours couverts** (`e2e/auth.spec.ts` et `e2e/opportunities.spec.ts`)

| Règle | Parcours |
| --- | --- |
| AUTH-01 | inscription, puis arrivée sur la liste avec son nom dans l'en-tête |
| AUTH-02 | connexion avec des identifiants valides, puis invalides |
| AUTH-03 | visiteur renvoyé vers la connexion, utilisateur connecté renvoyé vers la liste |
| AUTH-04 | session et page conservées après un rechargement |
| AUTH-05 | déconnexion, puis liste inaccessible |
| AUTH-06 | session refusée par l'API, simulée avec `page.route()` : retour à la connexion, puis liste inaccessible |
| OPP-02 | création par l'interface (titre, montant, statut « Gagné »), puis retour à la liste, où la ligne affiche le montant et le statut. Les totaux ne sont pas vérifiés : la base est partagée |
| OPP-03 | modification par l'interface d'une opportunité créée par l'API : formulaire prérempli, puis retour à la liste, où la ligne du nouveau titre affiche le nouveau montant et l'ancien titre a disparu |
| OPP-05 | saisie dans la création, puis « Retour à la liste » ou retour arrière du navigateur : la boîte « Quitter sans enregistrer ? » s'ouvre ; « Rester sur la page » garde l'adresse et la saisie ; « Quitter sans enregistrer » revient à la liste sans rien enregistrer |
| OPP-04 | suppression confirmée : la ligne disparaît, et reste absente après réouverture de la liste. Suppression annulée : la ligne reste |

Chaque exécution du test AUTH-01 crée un vrai compte `e2e-…@test.local`, que l'API ne permet pas de supprimer. Pour lancer les autres tests sans en créer : `npx playwright test --grep-invert AUTH-01`.

**Tester une sortie qui pose une question.** Quand le guard ouvre la boîte de dialogue, la navigation attend la réponse : l'écran ne se stabilise qu'ensuite. Les specs des pages cliquent sur « Annuler » sans attendre `whenStable()` (`clickCancel()`), attendent la demande de `ConfirmDialogService` avec `vi.waitFor()`, puis y répondent avec `answer()`.

**Simuler une erreur de l'API.** `page.route()` remplace la réponse d'une seule adresse, par exemple un `401` sur `/api/opportunites`, et `page.unroute()` retire la simulation. Elle est réservée aux cas d'erreur : les parcours nominaux utilisent la vraie API.

**Session partagée.** Le projet `setup` (`e2e/auth.setup.ts`) se connecte une fois et enregistre le `localStorage` dans `playwright/.auth/user.json`. Les autres tests démarrent avec cette session. Un test de visiteur la remplace par un état vide, avec `test.use({ storageState: VISITOR })`.

**Écrire un test.** Importer `test` et `expect` depuis `e2e/fixtures.ts`, puis demander les fixtures en paramètre. Les locators, les actions et les adresses sont dans les page objects, les assertions dans les tests.

| Fixture | Fournit |
| --- | --- |
| `loginPage`, `registerPage`, `headerPage`, `listPage`, `formPage` | le page object de l'écran |
| `confirmDialog` | la boîte de confirmation : `dialog`, et `choose(libellé)` qui clique sur un de ses boutons |
| `api` | un contexte de requêtes vers `E2E_API_URL`, connecté avec le compte de test (en-tête `Authorization`). Les chemins s'écrivent sans `/` au début (`'opportunites'`), sinon ils remplacent le `/api` de l'adresse |
| `opportunity` | une opportunité créée par l'API avant le test, avec un titre unique « E2E opportunité … » (`id` et `titre`), et supprimée par son `id` après le test, même si le test a changé son titre |
| `newOpportunityTitle` | un titre unique, pour un test qui crée l'opportunité par l'interface. Après le test, les opportunités qui portent ce titre sont cherchées et supprimées par l'API ; s'il n'y en a pas, rien n'est fait |

**Données de test.** Un test crée ses données par l'API, jamais par l'interface, et les retrouve par leur titre unique : la base est partagée par tous les utilisateurs de l'API de formation. Le nettoyage d'une fixture, écrit après `use()`, s'exécute même si le test échoue. Il ne vérifie pas le statut de la réponse : une opportunité déjà supprimée par le test renvoie `404`.

**Attendre le préremplissage.** Le formulaire de modification n'apparaît qu'une fois l'opportunité chargée. Un test vérifie d'abord `toHaveValue()` sur le champ Titre, avant de taper : c'est à la fois l'attente et la preuve du préremplissage. Le page object `OpportunityFormPage` sert aux deux pages : `title` et `editHeading` pour leurs titres, `createOpportunity()` et `updateOpportunity()` pour les deux parcours.

**Un nouveau titre qui ne contient pas l'ancien.** `rowOf()` cherche un morceau de texte. Pour vérifier que l'ancienne ligne a disparu, le nouveau titre ne doit pas contenir l'ancien : le test de modification utilise « E2E modifiée » suivi d'un horodatage.

**Répondre à la boîte de dialogue.** `ConfirmDialogPage` sert à la suppression et à la sortie d'un formulaire : `dialog` pour vérifier son nom avec `toHaveAccessibleName()`, `choose(libellé)` pour cliquer sur un de ses boutons. Pour tester le retour arrière du navigateur avec `page.goBack()`, le test passe d'abord par la liste : l'historique doit contenir une page précédente.

**Cocher un statut.** Les statuts du formulaire sont des radios `btn-check` : Bootstrap masque le radio, et son libellé reçoit le clic. `check()` sur le radio attend donc jusqu'au timeout. Le page object clique sur le libellé, dans le groupe « Statut » : `statusGroup.getByText('Gagné', { exact: true })`.

**Vérifier une absence.** `toBeHidden()` passe aussi quand la liste n'est pas encore chargée. Avant de vérifier qu'une ligne est absente, le test attend `listPage.summary`, le résumé qui ne s'affiche qu'une fois les opportunités chargées.

**Piège des libellés.** `getByLabel('Nom')` trouve aussi « Prénom », qui contient « nom » : il faut ajouter `{ exact: true }`.


- **Version figée.** `package.json` contient `"@playwright/test": "1.65.2"`, sans `^`. Les versions mineures de Playwright peuvent contenir des changements cassants, et chaque version utilise ses propres navigateurs. Pour mettre à jour : lire les notes de version, puis `npm install --save-dev --save-exact @playwright/test@<version>` et `npx playwright install chromium`.
- **Navigateur.** Chromium seul pour le développement. Il se télécharge une fois par machine avec `npx playwright install chromium`.
- **Lancement.** `npm run e2e` exécute `playwright test`. Il n'est pas nécessaire de lancer l'application avant : Playwright démarre `ng serve` lui-même, ou réutilise celui qui tourne déjà sur le port 4200.
- **Rapport.** Après une exécution, `npx playwright show-report` ouvre le rapport HTML. En local, il s'ouvre tout seul quand un test échoue.
- **Mise au point.** `npx playwright test --ui` ouvre l'interface graphique de Playwright, pour lancer un test et suivre chacune de ses étapes.

Réglages de `playwright.config.ts` :

| Option | Valeur | Raison |
| --- | --- | --- |
| `testDir` | `./e2e` | les tests E2E sont séparés des specs Vitest de `src/` |
| `fullyParallel` | `true` | tous les tests tournent en parallèle, ce qui impose des tests indépendants |
| `forbidOnly` | `true` en CI | un `test.only` oublié fait échouer la CI |
| `retries` | 2 en CI, 0 en local | en CI, obtenir une trace de l'échec ; en local, voir tout de suite un test instable |
| `reporter` | `'html'` | rapport consultable dans `playwright-report/` |
| `use.baseURL` | `http://localhost:4200` | les tests écrivent des chemins relatifs (`page.goto('/login')`) |
| `use.trace` | `'on-first-retry'` | une trace n'est enregistrée que lorsqu'un test échoué est relancé |
| `projects` | `setup`, puis `chromium` (`Desktop Chrome`) | `setup` se connecte avant les autres tests ; un seul navigateur au quotidien |
| `use.storageState` de `chromium` | `playwright/.auth/user.json` | les tests démarrent connectés |
| `webServer` | `npm run start` sur `http://localhost:4200` | Playwright démarre l'application, ou réutilise un serveur local déjà lancé (sauf en CI) |

Les variables d'environnement sont lues avec `process.env['CI']`, et non `process.env.CI` : le `tsconfig.json` du projet active `noPropertyAccessFromIndexSignature`.

`e2e/tsconfig.json` hérite du `tsconfig.json` racine, ajoute les types de Node.js (`process`) et vérifie `e2e/` ainsi que `playwright.config.ts`. Vérification des types : `npx tsc --noEmit -p e2e/tsconfig.json`.

Les dossiers `playwright-report/`, `test-results/` et `playwright/.auth/` sont ignorés par Git.

## 9. Qualité du code : ESLint

`ng lint` relit les fichiers `.ts` et `.html` de `src/`. ESLint a été installé avec `ng add angular-eslint`, qui a aussi créé `eslint.config.js`. Ce fichier contient un bloc par type de fichier :

| Fichiers | Règles |
| --- | --- |
| `**/*.ts` | règles recommandées d'ESLint, de typescript-eslint et d'angular-eslint, préfixe `app` obligatoire dans les sélecteurs, et `no-floating-promises` |
| `**/*.html` | règles recommandées des templates Angular et règles d'accessibilité |
| `src/**/*.ts` | règles d'import entre les zones de l'application |

`@typescript-eslint/no-floating-promises` signale une promesse que personne n'attend, dont l'échec passerait inaperçu. Pour corriger l'erreur, il faut ajouter `await`, ou traiter l'échec avec `.catch()`. Cette règle a besoin des types : l'option `projectService` permet à ESLint de les lire dans les `tsconfig` du projet.

`ng lint` vérifie aussi le dossier `e2e/` : un `await` oublié dans un test y est signalé par `no-floating-promises`.

### Imports entre les zones

`eslint-plugin-boundaries` fait respecter le tableau de la section 3. `boundaries/elements` associe chaque dossier à une zone, et la règle `boundaries/dependencies` interdit tout import entre zones, sauf deux autorisations : `core/` vers `shared/`, et une feature vers `core/`, `shared/` et `data-access/`. Le second paquet, `eslint-import-resolver-typescript`, retrouve le fichier `.ts` visé par un import.

Le motif `src/app/features/*` fait de chaque dossier une feature distincte : une nouvelle feature est contrôlée sans rien ajouter à la configuration. Les fichiers à la racine de `src/app/` et ceux de `src/environments/` ne sont dans aucune zone et ne sont pas limités.

Le message « There is no policy allowing dependencies from elements of type "feature" to elements of type "feature" » signifie qu'une feature en importe une autre. Le code commun doit alors aller dans `shared/`, `core/` ou `data-access/`, selon son rôle.

## 10. Authentification (`core/auth/`)

### Les types (`auth-model.ts`)

Ce fichier décrit ce que l'application envoie à l'API (`RegisterInput`, `LoginInput`) et ce qu'elle reçoit (`AuthResponse`, qui contient le token JWT et un `UserProfile`). Les champs gardent les noms de l'API, en français (`nom`, `prenom`).

### Les requêtes (`auth-api-service.ts`)

| Méthode | Requête | Réponse |
| --- | --- | --- |
| `register(input)` | `POST /auth/register` | `Observable<AuthResponse>` |
| `login(credentials)` | `POST /auth/login` | `Observable<AuthResponse>` |

`AuthApiService` ne garde aucun état et ne gère pas les erreurs : il renvoie la réponse de l'API telle quelle. La requête part seulement quand on s'abonne à l'`Observable`. Le décorateur `@Service()`, équivalent de `@Injectable({ providedIn: 'root' })`, fournit une seule instance à toute l'application.

La page de connexion utilise `login()`, la page d'inscription `register()`.

### Le token dans les requêtes (`auth-interceptor.ts`)

`authInterceptor` ajoute l'en-tête `Authorization: Bearer <token>` à chaque requête vers l'API, quand une session est ouverte. Les services API n'ont donc rien à faire pour s'authentifier, et ne dépendent pas de `core/`.

Le token n'est ajouté qu'aux requêtes dont l'adresse commence par `environment.apiUrl` : il ne part jamais vers un autre site. Sans session, à la connexion et à l'inscription, la requête part sans en-tête.

L'intercepteur est enregistré dans `app.config.ts`, avec `provideHttpClient(withInterceptors([authInterceptor]))`. **Session refusée (AUTH-06).** L'intercepteur surveille aussi les réponses. Si l'API répond `401` ou `403` à une requête qui lui est adressée, il ferme la session avec `logout()` et navigue vers `/login`. L'erreur est ensuite transmise au service qui a fait la requête, comme avant.

| Réponse de l'API | Réaction |
| --- | --- |
| `401` ou `403`, hors connexion et inscription | déconnexion, puis `/login` |
| `401` sur `/auth/login` | aucune : ce sont des identifiants incorrects (AUTH-02) |
| autre erreur (`400`, `500`, API injoignable) | aucune : la session n'est pas en cause |

`SessionService` et `Router` sont obtenus au début de l'intercepteur : la réponse arrive plus tard, hors du contexte d'injection, où `inject()` lèverait une erreur.

### La session (`session-service.ts`)

`SessionService` retient qui est connecté. Il n'appelle jamais l'API : c'est le rôle d'`AuthApiService`.

| Membre | Rôle |
| --- | --- |
| `token()` | le token JWT, ou `null` sans session |
| `user()` | l'utilisateur connecté (`UserProfile`), ou `null` sans session |
| `isLoggedIn()` | vrai dès qu'un token existe |
| `start(token, user)` | ouvre la session, avec la réponse de l'API |
| `logout()` | ferme la session |

`token` et `user` sont exposés avec `asReadonly()` : seuls `start()` et `logout()` peuvent changer la session. `isLoggedIn` est un `computed()` du token, il n'y a donc rien à tenir à jour. Il ne dit pas si le token a expiré.

`logout()` ne change pas de page : la navigation revient au composant qui l'appelle, `HeaderComponent`.

Les pages de connexion et d'inscription ouvrent la session avec `start()`.

**Session conservée (AUTH-04).** La session survit à un rechargement et à la fermeture du navigateur, grâce au `localStorage` :

| Clé | Contenu |
| --- | --- |
| `mini-crm.token` | le token JWT, tel quel |
| `mini-crm.user` | l'utilisateur, converti en texte JSON |

`start()` écrit les deux clés, `logout()` les efface, et les signals `token` et `user` prennent leur valeur de départ dans le `localStorage`. La session est donc prête avant qu'un guard ne la lise. Seul `SessionService` accède au `localStorage` : changer de stockage ne toucherait que ce fichier.

Trois limites à connaître :
- une session dont le token a expiré paraît encore ouverte ;
- si la clé `mini-crm.user` contient un texte qui n'est pas du JSON, l'application ne démarre plus tant qu'elle n'est pas effacée ;
- une déconnexion dans un onglet n'est vue par les autres onglets qu'après leur rechargement.

### Les pages de connexion et d'inscription (`features/auth/`)

Les deux pages ont la même structure : un panneau de présentation, et une carte qui contient les onglets, le titre et le formulaire.

| Composant | Rôle |
| --- | --- |
| `Layout1Component` (`core/layout/`) | deux colonnes égales, l'une sous l'autre en dessous de 992 px |
| `AuthPresentationComponent` | panneau foncé, avec le nom de l'application et le texte de présentation |
| `AuthTabsComponent` | liens vers `/login` et `/register`, avec l'onglet de la page ouverte mis en valeur |

`Layout1Component` ne connaît pas son contenu. La page le lui fournit, en marquant chaque bloc d'un attribut `main` ou `aside` :

```html
<app-layout-1>
  <app-auth-presentation main />
  <div aside>…</div>
</app-layout-1>
```

Ces attributs doivent être sur des enfants directs de `<app-layout-1>`. Un bloc sans attribut ne s'affiche pas, et Angular ne signale aucune erreur.

Ces trois composants n'ont pas de test dédié, car ils ne contiennent pas de logique. Ils seront couverts par les tests des pages et les tests E2E.

### La connexion (`form-login` et `page-login`)

Le travail est partagé entre deux composants :

| Composant | Rôle |
| --- | --- |
| `FormLoginComponent` | affiche les champs, vérifie la saisie et montre les erreurs, sans appeler l'API |
| `PageLoginComponent` | appelle l'API, ouvre la session, navigue vers `/opportunities` et choisit le message d'erreur |

La page passe `isSubmitting` et `errorMessage` au formulaire, qui lui envoie les valeurs saisies par l'output `login`.

Le formulaire est écrit avec les Signal Forms : le signal `credentials` contient les valeurs, et `form()` déclare les validations avec leur message. À l'envoi, `[formRoot]` affiche les erreurs de saisie, et l'output n'est émis que si tout est valide. Une erreur de saisie s'affiche quand l'utilisateur quitte le champ ou envoie le formulaire.

Dans `logIn()`, la page désactive le bouton pendant l'appel. Un `401` donne « E-mail ou mot de passe incorrect. », toute autre erreur « Une erreur est survenue. Réessayez plus tard. » Dans les deux cas, le formulaire reste rempli.

Pour essayer, le compte de démo de l'API est `user@test.com`, avec le mot de passe `password123`.

### L'inscription (`form-register` et `page-register`)

L'inscription suit la même organisation que la connexion : `FormRegisterComponent` vérifie la saisie et émet l'output `register`, `PageRegisterComponent` appelle l'API dans `createAccount()`.

Les différences :
- le formulaire a quatre champs obligatoires, et `minLength()` impose 6 caractères au mot de passe ;
- l'API renvoie un token dès la création du compte : la session est ouverte directement, sans passer par la connexion ;
- un `400` donne « Cet e-mail est déjà utilisé. », toute autre erreur « Une erreur est survenue. Réessayez plus tard. »

Chaque inscription réussie crée un vrai compte, que l'API ne permet pas de supprimer. Pour voir le message d'e-mail déjà utilisé, il suffit d'utiliser celui du compte de démo.

## 11. Accès aux données (`data-access/`)

Chaque ressource de l'API a son dossier, avec son modèle et son service. Les services sont sans état : chaque méthode renvoie un `Observable`, et la requête ne part que lorsqu'on s'y abonne. Ils ne gèrent pas les erreurs, et n'ajoutent pas le token : `authInterceptor` s'en charge. `data-access/` n'importe donc rien des autres zones, ce que vérifie `ng lint`.

| Service | Méthodes | Adresse |
| --- | --- | --- |
| `OpportunityApiService` | `getAll()`, `getById(id)`, `create(input)`, `update(id, input)`, `delete(id)` | `/opportunites` |
| `CompanyApiService` | `getAll()` | `/entreprises` |
| `ContactApiService` | `getAll()` | `/contacts` |

**Modèles.** Les noms des types sont en anglais (`Opportunity`, `Company`, `Contact`), mais les champs gardent les noms de l'API (`titre`, `montant`, `entreprise_id`). `OpportunityInput` reprend `Opportunity` sans l'`id`, avec `Omit`. Un champ `?` peut être absent de la réponse ; un champ `number | null`, comme `contact_id`, est toujours présent mais peut valoir `null`.

**Statuts.** `OPPORTUNITY_STATUS` est un objet `as const`, et `OpportunityStatus` le type qui en est déduit : `'Prospect' | 'En cours' | 'Gagne' | 'Perdu'`. `Gagne` n'a pas d'accent, comme dans l'API : l'accent ne sera ajouté qu'à l'affichage. Le projet n'utilise pas d'`enum`.

**Statut reçu avec accent.** Certaines données de l'API contiennent `Gagné`, avec accent, contrairement au Swagger. `getAll()` et `getById()` le convertissent en `Gagne` dès la lecture : une seule valeur circule ensuite dans l'application, et l'opportunité est bien comptée dans la carte « Gagné ».

## 12. Liste des opportunités (`features/opportunities/`)

**Préparer les données.** Deux fonctions pures transforment les données brutes de l'API en données prêtes à afficher (OPP-01). Elles n'appellent ni l'API ni Angular, et se testent sans `TestBed`.

| Fonction | Reçoit | Renvoie |
| --- | --- | --- |
| `formatRows()` | opportunités, clients, contacts | une `OpportunityRow` par opportunité, avec le nom du client et le contact sous la forme « Prénom Nom » |
| `computeStats()` | opportunités | `OpportunitiesStats` : nombre et montant total, et pour chaque statut nombre, montant et part en pourcentage |

`formatRows()` construit une `Map` des noms par `id`, puis y cherche le client et le contact de chaque ligne. Un `id` à `null`, ou absent des listes, donne « — ». `computeStats()` renvoie toujours les quatre statuts, même sans opportunité, et une part de 0 % quand la liste est vide.

Les types d'affichage, dans `opportunities-view-model.ts`, ont des champs en anglais (`title`, `amount`, `company`), contrairement aux modèles de l'API.

**Le store.** `OpportunitiesStore`, écrit avec `signalStore` de `@ngrx/signals`, garde l'état de la feature :

| Partie | Contenu |
| --- | --- |
| état (`withState`) | `opportunities`, `companies`, `contacts`, `isLoading`, `error`, `removeError` |
| `computed` (`withComputed`) | `rows`, avec `formatRows()`, et `stats`, avec `computeStats()` |
| méthodes (`withMethods`) | `load()`, `remove(id)`, `add(input)`, `update(id, input)` |
| hook (`withHooks`) | `onInit` appelle `load()` à la création du store |

`load()` est un `rxMethod` : il passe `isLoading` à vrai, charge les trois listes en parallèle avec `forkJoin`, puis les range dans l'état avec `patchState()`. Si les clients ou les contacts ne se chargent pas, ils sont remplacés par une liste vide, et les noms s'affichent « — ». Si les opportunités ne se chargent pas, `error` reçoit « Impossible de charger les opportunités. ». `tapResponse` traite ces cas sans arrêter le flux : `load()` reste utilisable après une erreur.

L'état ne contient que les données brutes de l'API : `rows` et `stats` se recalculent seuls quand une liste change.

`remove(id)` est un `rxMethod` avec `concatMap` : deux suppressions rapides partent l'une après l'autre, dans l'ordre. En cas de succès, l'opportunité est retirée de `opportunities` avec `filter()`, sans nouveau chargement. En cas d'échec, `removeError` reçoit « La suppression a échoué. ». Ce champ est distinct d'`error`, qui remplace toute la liste par un message : après un échec de suppression, la liste reste affichée. `removeError` est effacé au début de chaque suppression.

`add(input)` est une méthode `async`, et non un `rxMethod` : la page doit attendre la fin de l'enregistrement avant de naviguer. Elle transforme l'appel `create()` de l'API en `Promise` avec `firstValueFrom()`, puis ajoute l'opportunité créée, avec son `id`, à la fin d'`opportunities`. `rows` et `stats` se recalculent seuls : la liste affiche la nouvelle ligne et les totaux à jour sans nouveau chargement. Si l'API échoue, la `Promise` est rejetée et la liste ne change pas ; le store ne garde pas cette erreur, c'est la page qui l'affiche. `update(id, input)` suit le même modèle : elle attend la réponse de `update()` de l'API, puis remplace l'opportunité de cet `id` dans `opportunities` avec `map()`.

Le store est fourni par la route parente de `opportunities.routes.ts`, avec `providers: [OpportunitiesStore]`. La liste, la création et la modification partagent donc la même instance. Il est créé quand une page l'injecte pour la première fois, et chargé avec la feature, en lazy loading.

**La page de liste.** `PageOpportunityListComponent` injecte `OpportunitiesStore`, ce qui crée le store et lance le chargement. Elle affiche :

| Élément | Quand |
| --- | --- |
| l'en-tête « Opportunités » et le bouton « Nouvelle opportunité » | toujours |
| le résumé, « 4 opportunités · 260 000 € » | une fois les opportunités chargées ; « opportunité » est au singulier pour 0 et 1 |
| l'indicateur de chargement | pendant le chargement |
| « Impossible de charger les opportunités. » | si les opportunités ne peuvent pas être chargées |

Une fois les opportunités chargées, la page affiche aussi `CardStatusStatsComponent`, qui reçoit `store.stats()` par son input `stats`. Il affiche une carte par statut, dans l'ordre de `OPPORTUNITY_STATUS` : le nom, le nombre dans une pastille, le montant total, et une barre dont la largeur est la part du statut. C'est un composant de présentation : il n'injecte rien.

Sous les cartes, `TableOpportunitiesComponent` reçoit `store.rows()` par son input `rows` et affiche une ligne par opportunité : titre et description, pastille de statut, montant, client, contact, et deux boutons. « Modifier » est un lien vers `/opportunities/<id>/edit`, construit avec `[routerLink]="[row.id, 'edit']"`. « Supprimer » émet l'output `remove`, avec la ligne. Le nom accessible de chaque bouton contient le titre de l'opportunité : « Modifier Migration Cloud AWS ». Quand la liste est vide, la page affiche « Aucune opportunité pour le moment. » à la place du tableau ; les cartes restent affichées, à zéro.

**Supprimer une opportunité (OPP-04).** La page écoute l'output `remove` du tableau. `confirmDelete()` pose la question « Supprimer l'opportunité ? » avec `ConfirmDialogService`, et attend la réponse avec `await`. Si l'utilisateur confirme, la page appelle `store.remove()`. Après un échec, la page affiche `store.removeError()` au-dessus du tableau.

**Statuts à l'écran (COM-01).** `status-classes-util.ts` donne les classes Bootstrap de chaque statut : `STATUS_CLASSES` pour les pastilles (fond `-subtle`, texte `-emphasis`), `STATUS_BAR_CLASSES` pour les barres (couleur pleine). Ce sont des `Record<OpportunityStatus, string>` : un statut oublié ne compile pas. Le pipe `statusLabel` affiche le texte d'un statut ; seul `Gagne` change, en « Gagné ». La valeur de l'API n'est jamais modifiée par l'affichage.

L'en-tête utilise `TopSectionTitleComponent`, dans `shared/` : il reçoit le titre par son input `title`, et la page y projette son sous-titre et ses actions, marqués par les attributs `subtitle` et `actions`. Ce composant ne connaît rien des opportunités, et peut servir à toute page.

**La page de création (OPP-02, COM-03).** `PageOpportunityCreateComponent` assemble deux composants génériques :

| Composant | Rôle |
| --- | --- |
| `TopSectionReturnComponent` (`shared/`) | en-tête d'une page de saisie : un lien de retour avec l'icône `back`, le titre, et un slot `actions` |
| `Layout2Component` (`core/layout/`) | deux colonnes, `col-lg-8` pour `main` et `col-lg-4` pour `aside`, l'une sous l'autre en dessous de 992 px |

`TopSectionReturnComponent` a deux inputs obligatoires, `title` et `returnUrl`, et un input facultatif, `returnLabel`, qui vaut « Retour à la liste » par défaut :

```html
<app-top-section-return title="Nouvelle opportunité" returnUrl="/opportunities" />
```

`Layout2Component` fonctionne comme `Layout1Component` : mêmes slots `main` et `aside`, avec une autre répartition des colonnes. Une page passe de l'un à l'autre en changeant une seule balise.

La colonne `aside` contient l'encadré « À savoir », une `card` Bootstrap écrite dans le template de la page : un texte fixe ne justifie pas un composant. La colonne `main` contient le formulaire.

`TopSectionReturnComponent` et `Layout2Component` n'ont pas de test Vitest dédié : ils n'ont pas de logique. Le titre de la page est vérifié par le test E2E AUTH-04.

**Le formulaire (`form-opportunity-component.ts`).** `FormOpportunityComponent` est un composant de présentation, écrit avec Signal Forms. Il vérifie la saisie et la renvoie à la page, sans appeler l'API ni naviguer.

| Champ | Contrôle | Règle |
| --- | --- | --- |
| `titre` | `<input type="text">` | obligatoire : « Ce champ est obligatoire. » |
| `description` | `<textarea>` | facultative |
| `montant` | `<input type="number">` dans un `input-group` « € » | entier positif ou nul : « Le montant doit être positif ou nul. », « Le montant doit être un nombre entier. » ; vide, il est envoyé à 0 |
| `statut` | quatre boutons radio (`btn-check`) | « Prospect » au départ |
| client | `<select>` | les entreprises reçues dans l'input `companies` |
| contact | `<select>` | désactivé tant qu'aucun client n'est choisi, puis limité aux contacts de ce client ; vidé quand le client change |

Le formulaire a son propre modèle, `OpportunityFormModel`, distinct d'`OpportunityInput` : un champ nombre vide vaut `null`, donc `montant` y est de type `number | null`. Les validations sont déclarées dans `form()`, avec leur message : `required()` et `min()`, fournies par Angular, et `validate()` pour une règle propre au projet, le montant entier. Une fonction passée à `validate()` lit la valeur du champ et renvoie une erreur `{ kind, message }`, ou `null` si la valeur est valide. Un message s'affiche quand le champ est `touched()` et `invalid()` : après que l'utilisateur l'a quitté, ou après un envoi, jamais à l'ouverture de la page.

À l'envoi, `[formRoot]` lance l'option `submission` de `form()` seulement si la saisie est valide. Son action émet l'output `save` avec `currentInput()`, un `computed` qui convertit la saisie en `OpportunityInput` : montant vide remplacé par 0, `entreprise_id` et `contact_id` lus dans `companyId()` et `contactId()`.

Les radios du statut sont liés au même champ avec `[formField]`, chacun avec sa valeur dans `[value]`. Signal Forms leur donne un `name` commun ; un attribut `name` écrit à la main est refusé (erreur NG8022). Les libellés passent par le pipe `statusLabel`, les pastilles par `STATUS_BAR_CLASSES`.

| Output | Émis | Ce que fait la page |
| --- | --- | --- |
| `save` | après « Enregistrer », si la saisie est valide, avec un `OpportunityInput` | `saveOpportunity()` enregistre, puis navigue vers `/opportunities` |
| `cancelled` | après « Annuler » | `cancelCreation()` navigue vers `/opportunities` |

**Attendre les listes du store.** Les deux pages n'affichent le formulaire qu'une fois `store.isLoading()` faux, avec un indicateur de chargement en attendant ; la page de modification attend aussi son opportunité. Sans cela, en ouvrant la page directement par son adresse, un enregistrement rapide partait avant la fin de `load()`, dont la réponse, préparée avant l'enregistrement, remplaçait ensuite toute la liste : la nouvelle opportunité ou la modification disparaissait de la liste jusqu'au rechargement. Les selects Client et Contact étaient aussi vides pendant ce temps.

**Enregistrer (OPP-02).** `saveOpportunity()` efface le message précédent, attend `store.add()`, puis navigue vers `/opportunities`. Si l'enregistrement échoue, elle range « L'enregistrement a échoué. » dans le signal `saveError`, affiché dans un `alert alert-danger` au-dessus du formulaire. La page ne navigue pas : le formulaire reste affiché avec la saisie. Le bouton « Enregistrer » reste actif pendant l'envoi.

**Préremplir le formulaire (OPP-03).** L'input facultatif `opportunity` reçoit l'opportunité à modifier ; la page de création ne le donne pas. Le formulaire en dérive son état avec trois `linkedSignal` : des valeurs de départ calculées depuis l'input, puis modifiables par l'utilisateur.

| Signal | Création | Modification |
| --- | --- | --- |
| `formModel` | titre et description vides, montant `null`, statut « Prospect » | titre, description, montant et statut de l'opportunité |
| `companyId` | `null` | son `entreprise_id` |
| `contactId` | `null` | son `contact_id` quand l'opportunité arrive ; ensuite `null` à chaque changement de client |

Pour `contactId`, la source lit `opportunity()` et `companyId()`, et la fonction `computation` reçoit la valeur précédente en second paramètre. Si l'opportunité a changé, ou au premier calcul, le contact est celui de l'opportunité ; sinon, c'est le client qui a changé, et le contact revient à `null`. Le formulaire est ainsi prérempli même si l'opportunité arrive après son premier affichage.

**Le bandeau de saisie en cours (OPP-02, OPP-03).** Le formulaire expose un `computed` public `isDirty` : vrai si `opportunityForm().dirty()` est vrai, c'est-à-dire si un champ du formulaire a été modifié, ou si le client ou le contact diffère de sa valeur de départ (ces deux listes sont hors du modèle Signal Forms). Chaque page le lit avec `viewChild()`, sans `required` : le formulaire n'existe qu'une fois les listes du store chargées, et, sur la modification, l'opportunité aussi. `isDirty` vaut `false` tant qu'il n'existe pas. Quand `isDirty()` est vrai, la page projette dans le slot `[actions]` de `top-section-return` un `alert alert-warning` avec l'icône `alert` : « Saisie en cours, non enregistrée » sur la création, « Modifications non enregistrées » sur la modification.

`dirty()` retient qu'un champ a été modifié : un titre tapé puis effacé laisse le bandeau affiché.

**Quitter un formulaire modifié (OPP-05).** `unsavedChangesGuard`, dans `unsaved-changes-guard.ts`, est un `CanDeactivateFn<HasUnsavedChanges>` posé avec `canDeactivate` sur les routes `new` et `:id/edit`. Le router l'appelle avant de quitter ces pages, quel que soit le chemin : lien « Retour à la liste », bouton « Annuler », retour arrière du navigateur. Si `component.hasUnsavedChanges()` est faux, il renvoie `true` ; sinon, il renvoie la `Promise<boolean>` de `ConfirmDialogService.confirm()`, avec « Quitter sans enregistrer ? », « Vos modifications seront perdues. », « Rester sur la page » et « Quitter sans enregistrer » en rouge. Le bouton « Rester sur la page » reçoit le focus et Échap compte comme lui : la saisie est gardée. Un retour arrière annulé laisse l'adresse du formulaire, grâce à `canceledNavigationResolution: 'computed'`.

Le guard ne connaît que l'interface `HasUnsavedChanges`. Les deux pages l'implémentent : `hasUnsavedChanges()` renvoie `isDirty() && !isSaved()`. `isSaved` est un signal privé de la page, passé à `true` juste après un `store.add()` ou un `store.update()` réussi, avant la navigation : la question ne s'ouvre pas après un enregistrement. Un `reset()` du formulaire ne suffirait pas, car `isDirty` compare aussi le client et le contact. La fermeture de l'onglet et le rechargement ne passent pas par le router et ne sont pas gérés.

**Les listes Client et Contact.** Le formulaire reçoit les entreprises et les contacts par deux inputs obligatoires, `companies` et `contacts` ; la page de création les lit dans `OpportunitiesStore`. Les deux listes ne font pas partie du modèle Signal Forms : un `<select>` lié par `[formField]` n'accepte qu'une valeur texte, alors que l'API attend des `id` numériques. Elles sont liées à deux signaux du composant avec `[(ngModel)]`, et chaque option porte son `id` avec `[ngValue]`, qui garde le type `number`.

| Signal | Rôle |
| --- | --- |
| `companyId` | `signal<number \| null>`, le client choisi |
| `contactId` | `linkedSignal` de source `companyId` : modifiable par l'utilisateur, remis à `null` quand le client change |
| `companyContacts` | `computed` qui filtre `contacts()` sur `entreprise_id === companyId()`, sans appel à l'API |

`FormsModule`, nécessaire à `ngModel`, pose aussi la directive `NgForm` sur toute balise `<form>`. L'attribut `ngNoForm` l'en empêche : le formulaire reste géré par `[formRoot]`. Sans cet attribut, Angular lève l'erreur NG01352, car `ngModel` exige alors un attribut `name`.

Le texte d'aide sous le client change selon qu'un client est choisi ou non. Il garde l'`id` `company-help`, relié au select Client par `aria-describedby`.

L'output s'appelle `cancelled` et non `cancel` : la règle ESLint `@angular-eslint/no-output-native` interdit de donner à un output le nom d'un événement natif du navigateur.

**La page de modification (OPP-03).** `PageOpportunityEditComponent` reçoit l'`id` de l'adresse `/opportunities/:id/edit` en `input()`, converti en nombre par `numberAttribute`. Elle charge l'opportunité avec un `rxResource`, dont `params` lit `id()` et `stream` appelle `getById()` : c'est une donnée propre à la page, chargée par la page et non par le store.

| État du `rxResource` | Affichage |
| --- | --- |
| `isLoading()` | l'indicateur de chargement |
| `error()` | « Impossible de charger l'opportunité. », à la place du formulaire |
| `hasValue()` | le formulaire, avec `[opportunity]="opportunity.value()"` et les listes du store |

L'en-tête `top-section-return`, avec « Modifier l'opportunité » et le lien « Retour à la liste », reste affiché dans tous les états. `value()` n'est lu qu'après `hasValue()` : en cas d'erreur, le lire lèverait une exception. L'enregistrement suit la page de création : `saveOpportunity()` attend `store.update()`, puis navigue vers `/opportunities`, ou affiche « L'enregistrement a échoué. » ; `cancelEdit()` revient à la liste. La colonne de droite affiche le récapitulatif.

**Le récapitulatif en direct (OPP-03).** Trois liaisons, chacune à sa place :

| Liaison | Entre | Rôle |
| --- | --- | --- |
| `[formField]` | un champ et le modèle du formulaire | la saisie arrive dans `formModel` à chaque frappe |
| `[(draft)]` | le formulaire et la page | `draft` est un `model<OpportunityInput \| undefined>()` du formulaire ; un `effect()` y recopie `currentInput()` à chaque changement, et la page reçoit la valeur dans son signal `draft` |
| `[opportunity]="currentDraft"` | la page et `CardOpportunitySummaryComponent` | le récapitulatif lit la saisie, et en déduit l'affichage avec des `computed` |

`CardOpportunitySummaryComponent` est un composant de présentation : inputs `opportunity`, `companies` et `contacts`, `computed` `companyName` et `contactName` (« — » si absent), pastille avec `STATUS_CLASSES` et le pipe `statusLabel`, montant avec `currency`. La page ne l'affiche qu'une fois `draft()` disponible, avec `@if (draft(); as currentDraft)`.

L'`effect()` du formulaire est un écart assumé : la documentation d'Angular le réserve aux API non réactives. Il fait ici le pont entre la saisie et `model()`, que prévoit la décision 13.

## 13. Boîte de dialogue de confirmation (`shared/`)

`ConfirmDialogService` pose une question à l'utilisateur et renvoie sa réponse :

```ts
const confirmed = await inject(ConfirmDialogService).confirm({
  title: "Supprimer l'opportunité ?",
  message: 'Migration Cloud AWS',
  confirmLabel: 'Supprimer',
  cancelLabel: 'Annuler',
  danger: true,
});
```

`confirm()` range la demande et la fonction `resolve` de sa `Promise` dans un signal, puis attend. `ConfirmDialogComponent`, placé une seule fois dans `app-component.html`, lit ce signal et affiche la demande dans un `<dialog>` natif. Un clic sur un bouton appelle `answer(true)` ou `answer(false)`, qui termine la `Promise` et efface la demande. La touche Échap compte comme une annulation. Avec `danger: true`, le bouton de confirmation est rouge (`btn-danger`), sinon bleu (`btn-primary`).

Le composant ouvre et ferme le `<dialog>` avec un `afterRenderEffect()`, qui s'exécute après l'affichage. Les boutons existent alors, et `showModal()` donne le focus au premier, « Annuler » : une pression sur Entrée ne confirme rien par erreur. Avec `effect()`, `showModal()` passerait avant l'affichage des boutons.

La mise en forme vient de la classe `crm-dialog` de `theme.css`, et des classes Bootstrap. Les classes `.modal` de Bootstrap ne sont pas utilisées, car elles demandent son JavaScript.

**Dans les tests Vitest**, jsdom ne fournit ni `showModal()` ni `close()` : `src/testing/test-setup.ts` les simule, en passant `open` à vrai ou à faux. Le vrai `<dialog>` est vérifié par les tests E2E.

## 14. Journal des étapes

| Étape | Contenu | Commit |
| --- | --- | --- |
| 1 | Création de l'application avec `ng new` (Angular 22.3, Vitest) | `d7e6fe2` |
| 2 et 3 | Ajout de `CLAUDE.md`, de `docs/` et des maquettes de `design/` | `b4d8d1e` |
| 4 | Déclaration des MCP Angular CLI et Playwright dans `.mcp.json` | `b4d8d1e` |
| 5 et 6 | Installation de Bootstrap et Bootstrap Icons, déclaration dans `angular.json` | `1a32ad3` |
| 7 | `IconComponent` et table `ICONS` | `de180fc` |
| 8 | Installation et configuration de Playwright 1.65.2 (`playwright.config.ts`, `e2e/tsconfig.json`, script `e2e`) | `be037e3` |
| 9 | Racine de l'application : `AppComponent`, `<router-outlet />`, `withComponentInputBinding()`, `canceledNavigationResolution: 'computed'` | voir l'historique Git, messages `Step 9: …` |
| 10 | Feature Auth : pages de connexion et d'inscription (titre seul), `AUTH_ROUTES` chargé en lazy | voir l'historique Git, messages `Step 10: …` |
| 11 | `ShellComponent` et ses routes enfants, pages Opportunités (titre seul), `id` de l'URL reçu en `input()`, page introuvable | voir l'historique Git, messages `Step 11: …` |
| 12 | ESLint avec `ng add angular-eslint`, règle `no-floating-promises` | voir l'historique Git, messages `Step 12: …` |
| 13 | Contrôle des imports entre les zones avec `eslint-plugin-boundaries` | voir l'historique Git, messages `Step 13: …` |
| 15 | Environnements (`apiUrl`) et `provideHttpClient()` | voir l'historique Git, messages `Step 15: …` |
| 16 | Types de l'authentification, `AuthApiService` et ses tests, premiers tests Vitest du projet | voir l'historique Git, messages `Step 16: …` |
| 17 | `SessionService` : session en mémoire avec des signals, et ses tests | voir l'historique Git, messages `Step 17: …` |
| 18 | Mise en page de l'authentification : `layout-1`, panneau de présentation et onglets | voir l'historique Git, messages `Step 18: …` |
| 19 | Connexion : composant `form-login`, appel de l'API, ouverture de la session, et leurs tests | voir l'historique Git, messages `Step 19: …` |
| 20 | Inscription : composant `form-register`, appel de l'API, ouverture de la session, et leurs tests | voir l'historique Git, messages `Step 20: …` |
| 21 | `authGuard` et `guestGuard`, redirection de `/` vers `/opportunities`, et les tests des guards | voir l'historique Git, messages `Step 21: …` |
| 22 | Session conservée dans le `localStorage`, stockage vidé avant chaque test, et tests du redémarrage | voir l'historique Git, messages `Step 22: …` |
| 23 | En-tête et menu dans le shell | voir l'historique Git, messages `Step 23: …` |
| 24 | Utilisateur connecté dans l'en-tête, déconnexion, et tests de `user-connected` | voir l'historique Git, messages `Step 24: …` |
| 25 | Tests E2E de l'authentification : projet `setup`, page objects, fixtures et cinq parcours | voir l'historique Git, messages `Step 25: …` |
| 26 | `authInterceptor` : le token ajouté aux requêtes vers l'API, et ses tests | voir l'historique Git, messages `Step 26: …` |
| 27 | Session refusée par l'API : déconnexion et retour à `/login` (AUTH-06), et ses tests | voir l'historique Git, messages `Step 27: …` |
| 28 | `data-access/` : modèles et services API des opportunités, des clients et des contacts, leurs tests et les fabriques | voir l'historique Git, messages `Step 28: …` |
| 29 | Modèles d'affichage, `formatRows()` et `computeStats()`, et leurs tests | voir l'historique Git, messages `Step 29: …` |
| 30 | `@ngrx/signals` et `@ngrx/operators`, `OpportunitiesStore` fourni par les routes de la feature, et ses tests | voir l'historique Git, messages `Step 30: …` |
| 31 | Page liste, partie haute : `top-section-title`, résumé, bouton, chargement et erreur, langue française, ses tests et le test E2E AUTH-06 | voir l'historique Git, messages `Step 31: …` |
| 32 | Cartes par statut : `card-status-stats`, `STATUS_CLASSES`, `STATUS_BAR_CLASSES` et pipe `statusLabel`, et leurs tests | voir l'historique Git, messages `Step 32: …` |
| 33 | Tableau des opportunités et message de liste vide, et leurs tests : la page de liste est complète | voir l'historique Git, messages `Step 33: …` |
| 34 | `ConfirmDialogService` et `confirm-dialog`, `<dialog>` natif, simulation de `showModal()` pour les tests, et leurs tests | voir l'historique Git, messages `Step 34: …` |
| 35 | Suppression depuis la liste : output `remove`, confirmation, `store.remove()` et `removeError`, leurs tests, les fixtures `api` et `opportunity` et le test E2E OPP-04 | voir l'historique Git, messages `Step 35: …` |
| 36 | Page de création, mise en page : `layout-2`, `top-section-return` et encadré « À savoir » | voir l'historique Git, messages `Step 36: …` |
| 37 | Formulaire d'opportunité : `form-opportunity` en Signal Forms, validations (dont le montant entier), outputs `save` et `cancelled`, et ses tests | voir l'historique Git, messages `Step 37: …` |
| 38 | Listes Client et Contact dépendantes : `[(ngModel)]` et `[ngValue]`, `linkedSignal`, `computed`, textes d'aide, et leurs tests | voir l'historique Git, messages `Step 38: …` |
| 39 | Enregistrement d'une création : `store.add()`, retour à la liste, message « L'enregistrement a échoué. », leurs tests, la fixture `newOpportunityTitle` et le test E2E OPP-02 | voir l'historique Git, messages `Step 39: …` |
| 40 | Page de modification : `rxResource` sur `getById`, formulaire prérempli avec `linkedSignal`, `store.update()`, message « Impossible de charger l'opportunité. », et leurs tests | voir l'historique Git, messages `Step 40: …` |
| 41 | Récapitulatif en direct : `card-opportunity-summary`, `model()` et `[(draft)]`, leurs tests et le test E2E OPP-03 | voir l'historique Git, messages `Step 41: …` |
| 42 | Bandeaux « Saisie en cours, non enregistrée » et « Modifications non enregistrées » : `isDirty` avec `dirty()`, `viewChild()`, et leurs tests | voir l'historique Git, messages `Step 42: …` |
| 43 | `unsavedChangesGuard` : `CanDeactivateFn`, `HasUnsavedChanges`, `isSaved`, boîte « Quitter sans enregistrer ? », leurs tests et les tests E2E OPP-05 | voir l'historique Git, messages `Step 43: …` |
| Correctif | Création et modification : le formulaire attend les listes du store, pour qu'un enregistrement rapide ne soit pas écrasé par la fin du chargement | voir l'historique Git, message `Fix: …` |
