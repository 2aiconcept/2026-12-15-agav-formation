import { Routes } from '@angular/router';
// 1. Importer les trois pages de la feature : liste, création et modification.
import { PageOpportunityCreateComponent } from './page-opportunity-create-component';
import { PageOpportunityEditComponent } from './page-opportunity-edit-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';
// 5. Importer OpportunitiesStore.
import { OpportunitiesStore } from './opportunities-store';
import { unsavedChangesGuard } from './unsaved-changes-guard';

// OPPORTUNITIES_ROUTES : les chemins sont relatifs à 'opportunities', le segment que déclarera app.routes.ts.
const OPPORTUNITIES_ROUTES: Routes = [
  // 5. Entourer les trois routes d'une route parente : path vide, providers avec OpportunitiesStore, et children qui reçoit les trois routes.
  //    Le store est créé à la première page de la feature qui l'injecte, et partagé par les trois : la même instance, les mêmes données.
  //    Il disparaît quand on quitte la feature. Pas de providedIn: 'root' : il n'existe que là où il sert.
  {
    path: '',
    providers: [OpportunitiesStore],
    children: [
      // 2. Route de la liste : path vide, donc l'URL /opportunities elle-même.
      { path: '', component: PageOpportunityListComponent },

      // 3. Route de création : l'URL /opportunities/new.
      // 6. Importer unsavedChangesGuard. Sur les routes de création et de modification : canDeactivate avec un tableau qui le contient.
      //    Le router l'appelle avant de quitter ces pages, quel que soit le chemin : lien, bouton, retour arrière du navigateur (OPP-05).
      { path: 'new', component: PageOpportunityCreateComponent, canDeactivate: [unsavedChangesGuard] },

      // 4. Route de modification : une URL comme /opportunities/42/edit. Les deux-points devant id en font un paramètre de route.
      { path: ':id/edit', component: PageOpportunityEditComponent, canDeactivate: [unsavedChangesGuard] },
    ],
  },
];

// export default : loadChildren reçoit directement ce tableau depuis l'import() dynamique, sans then().
export default OPPORTUNITIES_ROUTES;
