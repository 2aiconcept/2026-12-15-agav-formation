import { expect, test } from './fixtures';

// Ces tests démarrent connectés, avec la session enregistrée par le projet setup.
// Leurs données sont créées par l'API, avec un titre unique, et supprimées après le test par la fixture opportunity.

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
