import { test } from './fixtures';

// Ces tests démarrent connectés, avec la session enregistrée par le projet setup.
// Leurs données sont créées par l'API, avec un titre unique, et supprimées après le test par la fixture opportunity.

test.describe('delete an opportunity', () => {
  test('OPP-04 deletes an opportunity after confirmation', () => {
    // Préparer : la fixture opportunity a créé une opportunité au titre unique. Ouvrir la liste, et attendre sa ligne.
    // Agir : cliquer sur « Supprimer » dans cette ligne.
    // Vérifier : la boîte de dialogue a le nom « Supprimer l'opportunité ? » et contient le titre de l'opportunité.
    // Agir : cliquer sur « Supprimer » dans la boîte.
    // Vérifier : la boîte se ferme, et la ligne disparaît.
    // Agir : rouvrir la liste, et attendre le résumé, qui prouve qu'elle est chargée.
    // Vérifier : la ligne est toujours absente : l'API a bien supprimé l'opportunité.
  });

  test('OPP-04 keeps the opportunity when the deletion is cancelled', () => {
    // Préparer : la fixture opportunity a créé une opportunité au titre unique. Ouvrir la liste, et attendre sa ligne.
    // Agir : cliquer sur « Supprimer » dans cette ligne, puis sur « Annuler » dans la boîte.
    // Vérifier : la boîte se ferme, et la ligne est toujours là.
    // Agir : rouvrir la liste, et attendre le résumé.
    // Vérifier : la ligne est toujours là : rien n'a été supprimé dans l'API.
  });
});
