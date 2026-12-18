// formatRows : prépare les lignes du tableau (OPP-01). Fonction pure : même entrée, même sortie, sans appel à l'API ni signal.

// 4. Importer les types Company, Contact et Opportunity depuis data-access, et OpportunityRow depuis opportunities-view-model.

// 5. Constante NO_NAME, non exportée : le texte '—', affiché quand le client ou le contact est absent (OPP-01).

// 6. Fonction findName, non exportée : reçoit une Map des noms par id, et un id qui peut valoir null.
//    Elle renvoie NO_NAME si l'id vaut null, sinon le nom trouvé dans la Map, ou NO_NAME s'il n'y est pas.

// 7. Fonction formatRows, exportée : reçoit les opportunités, les clients et les contacts, et renvoie un tableau d'OpportunityRow.
//    Construire d'abord deux Map : le nom de chaque client par id, et « Prénom Nom » de chaque contact par id.
//    Puis, avec map(), transformer chaque opportunité en ligne : titre, montant et statut recopiés, noms trouvés avec findName.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
