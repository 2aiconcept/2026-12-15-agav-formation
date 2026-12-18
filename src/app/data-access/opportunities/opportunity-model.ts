// Types des opportunités échangées avec l'API. Les noms de types sont en anglais, les champs gardent les noms de l'API.

// 1. Constante OPPORTUNITY_STATUS, exportée : un objet qui associe un nom en anglais à chaque valeur de statut de l'API.
//    Prospect vaut 'Prospect', InProgress 'En cours', Won 'Gagne' (sans accent, comme l'API), Lost 'Perdu'. Terminer par as const.

// 2. Type OpportunityStatus, exporté : l'union des quatre valeurs, déduite de OPPORTUNITY_STATUS avec typeof et keyof.
//    Ajouter un statut à l'objet mettra ce type à jour tout seul.

// 3. Interface Opportunity, exportée : id (nombre), titre et description (textes), montant (nombre), statut (OpportunityStatus),
//    contact_id et entreprise_id (nombre ou null : une opportunité peut n'avoir ni contact ni client).

// 4. Type OpportunityInput, exporté : ce que la création et la modification envoient. Les champs d'Opportunity, sans id, avec Omit.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
