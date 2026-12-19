// Préparation commune à tous les tests Vitest : ce fichier est exécuté avant chaque fichier de test.

// 1. beforeEach, au niveau du fichier : vider le localStorage avec clear(), avant chaque test de l'application.
//    Le localStorage est partagé par les tests d'un même fichier : sans cela, une session ouverte par un test serait encore là au suivant.
beforeEach(() => {
  localStorage.clear();
});

// 2. Dans angular.json, ajouter au target test une section options avec setupFiles : un tableau qui contient le chemin de ce fichier.
//    Sans cette déclaration, Vitest ne charge pas ce fichier.

// 3. jsdom, le faux navigateur de Vitest, ne fournit ni showModal() ni close() pour <dialog>.
//    Les ajouter à HTMLDialogElement.prototype, seulement s'ils manquent (??=) : showModal() passe open à vrai,
//    close() passe open à faux. Le vrai <dialog> sera vérifié par les tests E2E, dans un vrai navigateur.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false;
};
