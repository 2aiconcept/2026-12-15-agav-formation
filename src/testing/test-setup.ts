// Préparation commune à tous les tests Vitest : ce fichier est exécuté avant chaque fichier de test.

// 1. beforeEach, au niveau du fichier : vider le localStorage avec clear(), avant chaque test de l'application.
//    Le localStorage est partagé par les tests d'un même fichier : sans cela, une session ouverte par un test serait encore là au suivant.
beforeEach(() => {
  localStorage.clear();
});

// 2. Dans angular.json, ajouter au target test une section options avec setupFiles : un tableau qui contient le chemin de ce fichier.
//    Sans cette déclaration, Vitest ne charge pas ce fichier.
