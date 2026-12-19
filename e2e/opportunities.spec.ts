import { expect, test } from './fixtures';

// Ces tests démarrent connectés, avec la session enregistrée par le projet setup.
// Chaque test utilise un titre unique, et ses données sont supprimées par l'API après le test :
// par la fixture opportunity, qui crée l'opportunité avant le test, ou par la fixture newOpportunityTitle, quand le test la crée par l'interface.

test.describe('create an opportunity', () => {
  test('OPP-02 creates an opportunity and shows it in the list', async ({ page, listPage, formPage, newOpportunityTitle }) => {
    // Préparer : la fixture newOpportunityTitle fournit un titre unique, et supprimera l'opportunité après le test. Ouvrir la liste.
    await listPage.open();

    // Agir : cliquer sur « Nouvelle opportunité », puis créer l'opportunité avec ce titre, un montant de 1500 et le statut « Gagné ».
    await listPage.startCreation();
    await formPage.createOpportunity({ title: newOpportunityTitle, amount: 1500, status: 'Gagné' });

    // Vérifier : l'adresse se termine par /opportunities ; la ligne du titre est visible, et contient « 1 500 € » (regex, espaces
    //            insécables) et « Gagné ». Les totaux ne sont pas vérifiés : la base est partagée.
    await expect(page).toHaveURL(/\/opportunities$/);
    await expect(listPage.rowOf(newOpportunityTitle)).toBeVisible();
    await expect(listPage.rowOf(newOpportunityTitle)).toContainText(/1\s500\s€/);
    await expect(listPage.rowOf(newOpportunityTitle)).toContainText('Gagné');
  });
});

test.describe('edit an opportunity', () => {
  test('OPP-03 edits an opportunity and shows the new values in the list', async ({ page, listPage, formPage, opportunity }) => {
    // Préparer : la fixture opportunity a créé une opportunité au titre unique. Ouvrir la liste.
    //            Le nouveau titre est « E2E modifiée » suivi de Date.now() : unique, et il ne contient pas l'ancien titre,
    //            sinon rowOf(ancien titre) trouverait aussi la nouvelle ligne.
    const newTitle = `E2E modifiée ${Date.now()}`;
    await listPage.open();

    // Agir : cliquer sur « Modifier » dans sa ligne.
    await listPage.askToEdit(opportunity.titre);

    // Vérifier : le titre « Modifier l'opportunité » est affiché, et le champ Titre contient le titre d'origine (formulaire prérempli).
    await expect(formPage.editHeading).toBeVisible();
    await expect(formPage.titleField).toHaveValue(opportunity.titre);

    // Agir : remplacer le titre par le nouveau, le montant par 2500, puis enregistrer.
    await formPage.updateOpportunity({ title: newTitle, amount: 2500 });

    // Vérifier : l'adresse se termine par /opportunities ; la ligne du nouveau titre est visible et contient « 2 500 € » (regex) ;
    //            la ligne de l'ancien titre a disparu.
    await expect(page).toHaveURL(/\/opportunities$/);
    await expect(listPage.rowOf(newTitle)).toBeVisible();
    await expect(listPage.rowOf(newTitle)).toContainText(/2\s500\s€/);
    await expect(listPage.rowOf(opportunity.titre)).toBeHidden();
  });
});

test.describe('leave a modified form', () => {
  test('OPP-05 keeps the input when the user stays on the page', async ({
    page,
    listPage,
    formPage,
    confirmDialog,
    newOpportunityTitle,
  }) => {
    // Préparer : ouvrir la liste, cliquer sur « Nouvelle opportunité », remplir le titre avec newOpportunityTitle.
    //            La fixture supprimerait l'opportunité si elle avait été enregistrée par erreur.
    await listPage.open();
    await listPage.startCreation();
    await formPage.titleField.fill(newOpportunityTitle);

    // Agir : cliquer sur « Retour à la liste ».
    await formPage.goBackToList();

    // Vérifier : la boîte de dialogue a le nom « Quitter sans enregistrer ? ».
    await expect(confirmDialog.dialog).toHaveAccessibleName('Quitter sans enregistrer ?');

    // Agir : choisir « Rester sur la page ».
    await confirmDialog.choose('Rester sur la page');

    // Vérifier : la boîte est fermée ; l'adresse se termine par /opportunities/new ; le champ Titre contient toujours le titre saisi.
    await expect(confirmDialog.dialog).toBeHidden();
    await expect(page).toHaveURL(/\/opportunities\/new$/);
    await expect(formPage.titleField).toHaveValue(newOpportunityTitle);
  });

  test('OPP-05 leaves without saving when the user confirms', async ({
    page,
    listPage,
    formPage,
    confirmDialog,
    newOpportunityTitle,
  }) => {
    // Préparer : ouvrir la liste, cliquer sur « Nouvelle opportunité », remplir le titre avec newOpportunityTitle.
    await listPage.open();
    await listPage.startCreation();
    await formPage.titleField.fill(newOpportunityTitle);

    // Agir : cliquer sur « Retour à la liste », puis choisir « Quitter sans enregistrer ».
    await formPage.goBackToList();
    await confirmDialog.choose('Quitter sans enregistrer');

    // Vérifier : l'adresse se termine par /opportunities ; le résumé est affiché (liste chargée) ; aucune ligne ne porte le titre saisi.
    await expect(page).toHaveURL(/\/opportunities$/);
    await expect(listPage.summary).toBeVisible();
    await expect(listPage.rowOf(newOpportunityTitle)).toBeHidden();
  });

  test('OPP-05 also asks on the browser back button', async ({ page, listPage, formPage, confirmDialog, newOpportunityTitle }) => {
    // Préparer : ouvrir la liste, puis cliquer sur « Nouvelle opportunité » : l'historique du navigateur contient la liste.
    //            Remplir le titre avec newOpportunityTitle.
    await listPage.open();
    await listPage.startCreation();
    await formPage.titleField.fill(newOpportunityTitle);

    // Agir : revenir en arrière avec page.goBack().
    await page.goBack();

    // Vérifier : la boîte de dialogue a le nom « Quitter sans enregistrer ? ».
    await expect(confirmDialog.dialog).toHaveAccessibleName('Quitter sans enregistrer ?');

    // Agir : choisir « Rester sur la page ».
    await confirmDialog.choose('Rester sur la page');

    // Vérifier : l'adresse se termine toujours par /opportunities/new, et le champ Titre contient toujours le titre saisi.
    await expect(page).toHaveURL(/\/opportunities\/new$/);
    await expect(formPage.titleField).toHaveValue(newOpportunityTitle);
  });
});

test.describe('delete an opportunity', () => {
  test('OPP-04 deletes an opportunity after confirmation', async ({ listPage, confirmDialog, opportunity }) => {
    // Préparer : la fixture opportunity a créé une opportunité au titre unique. Ouvrir la liste, et attendre sa ligne.
    await listPage.open();
    await expect(listPage.rowOf(opportunity.titre)).toBeVisible();

    // Agir : cliquer sur « Supprimer » dans cette ligne.
    await listPage.askToDelete(opportunity.titre);

    // Vérifier : la boîte de dialogue a le nom « Supprimer l'opportunité ? » et contient le titre de l'opportunité.
    await expect(confirmDialog.dialog).toHaveAccessibleName("Supprimer l'opportunité ?");
    await expect(confirmDialog.dialog).toContainText(opportunity.titre);

    // Agir : cliquer sur « Supprimer » dans la boîte.
    await confirmDialog.choose('Supprimer');

    // Vérifier : la boîte se ferme, et la ligne disparaît.
    await expect(confirmDialog.dialog).toBeHidden();
    await expect(listPage.rowOf(opportunity.titre)).toBeHidden();

    // Agir : rouvrir la liste, et attendre le résumé, qui prouve qu'elle est chargée.
    await listPage.open();
    await expect(listPage.summary).toBeVisible();

    // Vérifier : la ligne est toujours absente : l'API a bien supprimé l'opportunité.
    await expect(listPage.rowOf(opportunity.titre)).toBeHidden();
  });

  test('OPP-04 keeps the opportunity when the deletion is cancelled', async ({ listPage, confirmDialog, opportunity }) => {
    // Préparer : la fixture opportunity a créé une opportunité au titre unique. Ouvrir la liste, et attendre sa ligne.
    await listPage.open();
    await expect(listPage.rowOf(opportunity.titre)).toBeVisible();

    // Agir : cliquer sur « Supprimer » dans cette ligne, puis sur « Annuler » dans la boîte.
    await listPage.askToDelete(opportunity.titre);
    await confirmDialog.choose('Annuler');

    // Vérifier : la boîte se ferme, et la ligne est toujours là.
    await expect(confirmDialog.dialog).toBeHidden();
    await expect(listPage.rowOf(opportunity.titre)).toBeVisible();

    // Agir : rouvrir la liste, et attendre le résumé.
    await listPage.open();
    await expect(listPage.summary).toBeVisible();

    // Vérifier : la ligne est toujours là : rien n'a été supprimé dans l'API.
    await expect(listPage.rowOf(opportunity.titre)).toBeVisible();
  });
});
