import { Routes } from '@angular/router';
// 1. Importer les trois pages de la feature : liste, création et modification.
import { PageOpportunityCreateComponent } from './page-opportunity-create-component';
import { PageOpportunityEditComponent } from './page-opportunity-edit-component';
import { PageOpportunityListComponent } from './page-opportunity-list-component';

// OPPORTUNITIES_ROUTES : les chemins sont relatifs à 'opportunities', le segment que déclarera app.routes.ts.
const OPPORTUNITIES_ROUTES: Routes = [
  // 2. Route de la liste : path vide, donc l'URL /opportunities elle-même.
  { path: '', component: PageOpportunityListComponent },

  // 3. Route de création : l'URL /opportunities/new.
  { path: 'new', component: PageOpportunityCreateComponent },

  // 4. Route de modification : une URL comme /opportunities/42/edit. Les deux-points devant id en font un paramètre de route.
  { path: ':id/edit', component: PageOpportunityEditComponent },
];

// export default : loadChildren reçoit directement ce tableau depuis l'import() dynamique, sans then().
export default OPPORTUNITIES_ROUTES;
