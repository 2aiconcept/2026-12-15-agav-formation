// Utilitaire de test : les montants affichés par Angular contiennent des espaces insécables (COM-02).
// Un texte tapé au clavier, comme « 260 000 € », ne leur serait jamais égal.

// 1. Fonction normalizeSpaces, exportée : reçoit un texte, remplace chaque espace insécable (\u00a0) et espace fine insécable (\u202f)
//    par une espace ordinaire, puis enlève les espaces au début et à la fin avec trim().
// Provisoire : export {} fait de ce fichier vide un module TypeScript. À retirer dès le premier export écrit.
export {};
