// Fausses API de la feature Opportunités, partagées par les tests du store et des pages.
// Chaque méthode est une fausse fonction vi.fn() : le test choisit sa réponse avec mockReturnValue().

// 2. Fonction createOpportunityApiFakes, exportée : crée les trois fausses API (opportunités, clients, contacts),
//    chacune avec une fausse méthode getAll, typée avec satisfies Partial<…>.
//    Elle renvoie ces trois objets, et providers : le tableau qui les fournit au TestBed à la place des vrais services.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
