// computeStats : calcule les chiffres du résumé et des quatre cartes (OPP-01). Fonction pure, comme formatRows.

// 8. Importer OPPORTUNITY_STATUS et les types Opportunity et OpportunityStatus depuis data-access,
//    et les types OpportunitiesStats et StatusStats depuis opportunities-view-model.

// 9. Fonction computeStatusStats, non exportée : reçoit les opportunités, un statut et le nombre total d'opportunités.
//    Garder celles du statut avec filter(), compter, additionner les montants avec reduce(),
//    puis calculer share : le nombre divisé par le total, fois 100, ou 0 s'il n'y a aucune opportunité, pour ne pas diviser par zéro.

// 10. Fonction computeStats, exportée : reçoit les opportunités et renvoie un OpportunitiesStats.
//     count et total pour toutes les opportunités, puis byStatus avec une entrée par statut, écrite avec OPPORTUNITY_STATUS :
//     les quatre statuts sont toujours présents, même sans opportunité, pour que les quatre cartes s'affichent.
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
