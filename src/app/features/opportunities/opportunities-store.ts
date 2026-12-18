// OpportunitiesStore : l'état de la feature Opportunités, partagé par la liste, la création et la modification.
// Il garde les données brutes de l'API ; les lignes et les statistiques en sont déduites par des computed.

// 1. Importer signalStore et withState depuis @ngrx/signals, et les types Company, Contact et Opportunity depuis data-access.
//    Type OpportunitiesState, non exporté : opportunities, companies et contacts (tableaux), isLoading (booléen), error (texte ou null).
//    Constante OpportunitiesStore, exportée : signalStore, avec withState et l'état de départ (listes vides, isLoading faux, error null).

// 2. Compléter les imports avec withComputed, computed depuis @angular/core, formatRows et computeStats.
//    withComputed, deuxième argument de signalStore : rows, un computed qui appelle formatRows avec les trois listes,
//    et stats, un computed qui appelle computeStats avec les opportunités. Ils se recalculent seuls quand une liste change.

// 3. Compléter les imports avec withMethods, patchState, rxMethod (@ngrx/signals/rxjs-interop), tapResponse (@ngrx/operators),
//    inject, les trois services API, et pipe, tap, switchMap, forkJoin, catchError et of depuis rxjs.
//    withMethods : obtenir les trois services avec inject(), puis la méthode load, un rxMethod<void> :
//    tap passe isLoading à vrai et efface l'erreur avec patchState ; switchMap lance un forkJoin des trois getAll().
//    Clients et contacts ont chacun un catchError qui renvoie of([]) : le tableau s'affichera quand même (OPP-01).
//    tapResponse range les trois listes et passe isLoading à faux, ou, en cas d'échec des opportunités,
//    remplit error avec « Impossible de charger les opportunités. » et passe isLoading à faux.

// 4. Compléter les imports avec withHooks. withHooks, dernier argument : onInit appelle load(), à la création du store.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
