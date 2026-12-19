import { computed, inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, concatMap, firstValueFrom, forkJoin, of, pipe, switchMap, tap } from 'rxjs';
import { CompanyApiService } from '../../data-access/companies/company-api-service';
import { Company } from '../../data-access/companies/company-model';
import { ContactApiService } from '../../data-access/contacts/contact-api-service';
import { Contact } from '../../data-access/contacts/contact-model';
import { OpportunityApiService } from '../../data-access/opportunities/opportunity-api-service';
import { Opportunity, OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { computeStats } from './compute-stats-util';
import { formatRows } from './format-rows-util';

// OpportunitiesStore : l'état de la feature Opportunités, partagé par la liste, la création et la modification.
// Il garde les données brutes de l'API ; les lignes et les statistiques en sont déduites par des computed.

// 1. Importer signalStore et withState depuis @ngrx/signals, et les types Company, Contact et Opportunity depuis data-access.
//    Interface OpportunitiesState, non exportée : opportunities, companies et contacts (tableaux), isLoading (booléen), error (texte ou null).
//    Constante OpportunitiesStore, exportée : signalStore, avec withState et l'état de départ (listes vides, isLoading faux, error null).
interface OpportunitiesState {
  opportunities: Opportunity[];
  companies: Company[];
  contacts: Contact[];
  isLoading: boolean;
  error: string | null;
  // 5. Champ removeError (texte ou null) : le message d'une suppression ratée. À part d'error, qui remplace toute la liste :
  //    après un échec de suppression, la liste doit rester affichée (OPP-04). Ajouter aussi removeError: null à l'état de départ.
  removeError: string | null;
}

export const OpportunitiesStore = signalStore(
  withState<OpportunitiesState>({ opportunities: [], companies: [], contacts: [], isLoading: false, error: null, removeError: null }),

  // 2. Compléter les imports avec withComputed, computed depuis @angular/core, formatRows et computeStats.
  //    withComputed, deuxième argument de signalStore : rows, un computed qui appelle formatRows avec les trois listes,
  //    et stats, un computed qui appelle computeStats avec les opportunités. Ils se recalculent seuls quand une liste change.
  withComputed(({ opportunities, companies, contacts }) => ({
    rows: computed(() => formatRows(opportunities(), companies(), contacts())),
    stats: computed(() => computeStats(opportunities())),
  })),

  // 3. Compléter les imports avec withMethods, patchState, rxMethod (@ngrx/signals/rxjs-interop), tapResponse (@ngrx/operators),
  //    inject, les trois services API, et pipe, tap, switchMap, forkJoin, catchError et of depuis rxjs.
  //    withMethods : obtenir les trois services avec inject(), puis la méthode load, un rxMethod<void> :
  //    tap passe isLoading à vrai et efface l'erreur avec patchState ; switchMap lance un forkJoin des trois getAll().
  //    Clients et contacts ont chacun un catchError qui renvoie of([]) : le tableau s'affichera quand même (OPP-01).
  //    tapResponse range les trois listes et passe isLoading à faux, ou, en cas d'échec des opportunités,
  //    remplit error avec « Impossible de charger les opportunités. » et passe isLoading à faux.
  withMethods(
    (
      store,
      opportunityApi = inject(OpportunityApiService),
      companyApi = inject(CompanyApiService),
      contactApi = inject(ContactApiService),
    ) => ({
      load: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { isLoading: true, error: null })),
          switchMap(() =>
            forkJoin({
              opportunities: opportunityApi.getAll(),
              companies: companyApi.getAll().pipe(catchError(() => of([]))),
              contacts: contactApi.getAll().pipe(catchError(() => of([]))),
            }).pipe(
              tapResponse({
                next: (lists) => patchState(store, { ...lists, isLoading: false }),
                error: () => patchState(store, { isLoading: false, error: 'Impossible de charger les opportunités.' }),
              }),
            ),
          ),
        ),
      ),

      // 6. Compléter les imports avec concatMap depuis rxjs. Dans withMethods, après load, la méthode remove : un rxMethod<number>, qui reçoit l'id.
      //    tap efface removeError ; concatMap envoie delete(id) : les suppressions partent l'une après l'autre, dans l'ordre.
      //    tapResponse : en cas de succès, retirer l'opportunité de opportunities avec filter() ; en cas d'échec, removeError reçoit
      //    « La suppression a échoué. ». rows et stats se recalculent seuls : on ne recharge pas la liste.
      remove: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { removeError: null })),
          concatMap((id) =>
            opportunityApi.delete(id).pipe(
              tapResponse({
                next: () =>
                  patchState(store, (state) => ({
                    opportunities: state.opportunities.filter((opportunity) => opportunity.id !== id),
                  })),
                error: () => patchState(store, { removeError: 'La suppression a échoué.' }),
              }),
            ),
          ),
        ),
      ),

      // 7. Importer firstValueFrom depuis rxjs et le type OpportunityInput depuis data-access.
      //    Méthode add, async, qui reçoit un OpportunityInput et renvoie une Promise<void> : la page l'attend avant de naviguer (OPP-02).
      //    Avec await et firstValueFrom, attendre l'opportunité créée par opportunityApi.create(), avec son id.
      //    Puis patchState avec une fonction : opportunities devient l'ancienne liste suivie de l'opportunité créée.
      //    rows et stats se recalculent seuls. Si l'API échoue, la Promise est rejetée et la liste ne change pas : c'est la page qui affiche l'erreur.
      async add(input: OpportunityInput): Promise<void> {
        const created = await firstValueFrom(opportunityApi.create(input));
        patchState(store, (state) => ({ opportunities: [...state.opportunities, created] }));
      },

      // 8. Méthode update, async, qui reçoit l'id et un OpportunityInput, et renvoie une Promise<void> : la page l'attend avant de naviguer (OPP-03).
      //    Avec await et firstValueFrom, attendre l'opportunité modifiée renvoyée par opportunityApi.update().
      //    Puis patchState avec une fonction : opportunities devient la même liste, où map() remplace l'élément de cet id par la réponse.
      //    Si l'API échoue, la Promise est rejetée et la liste ne change pas.
      async update(id: number, input: OpportunityInput): Promise<void> {
        const updated = await firstValueFrom(opportunityApi.update(id, input));
        patchState(store, (state) => ({
          opportunities: state.opportunities.map((opportunity) => (opportunity.id === id ? updated : opportunity)),
        }));
      },
    }),
  ),

  // 4. Compléter les imports avec withHooks. withHooks, dernier argument : onInit appelle load(), à la création du store.
  withHooks({
    onInit: (store) => store.load(),
  }),
);
