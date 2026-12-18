// computeStats : calcule les chiffres du résumé et des quatre cartes (OPP-01). Fonction pure, comme formatRows.

// 8. Importer OPPORTUNITY_STATUS et les types Opportunity et OpportunityStatus depuis data-access,
//    et les types OpportunitiesStats et StatusStats depuis opportunities-view-model.
import { Opportunity, OPPORTUNITY_STATUS, OpportunityStatus } from '../../data-access/opportunities/opportunity-model';
import { OpportunitiesStats, StatusStats } from './opportunities-view-model';

// 9. Fonction computeStatusStats, non exportée : reçoit les opportunités, un statut et le nombre total d'opportunités.
//    Garder celles du statut avec filter(), compter, additionner les montants avec reduce(),
//    puis calculer share : le nombre divisé par le total, fois 100, ou 0 s'il n'y a aucune opportunité, pour ne pas diviser par zéro.
function computeStatusStats(opportunities: Opportunity[], status: OpportunityStatus, totalCount: number): StatusStats {
  const ofStatus = opportunities.filter((opportunity) => opportunity.statut === status);
  const count = ofStatus.length;

  return {
    count,
    total: ofStatus.reduce((sum, opportunity) => sum + opportunity.montant, 0),
    share: totalCount === 0 ? 0 : (count / totalCount) * 100,
  };
}

// 10. Fonction computeStats, exportée : reçoit les opportunités et renvoie un OpportunitiesStats.
//     count et total pour toutes les opportunités, puis byStatus avec une entrée par statut, écrite avec OPPORTUNITY_STATUS :
//     les quatre statuts sont toujours présents, même sans opportunité, pour que les quatre cartes s'affichent.
export function computeStats(opportunities: Opportunity[]): OpportunitiesStats {
  const count = opportunities.length;

  return {
    count,
    total: opportunities.reduce((sum, opportunity) => sum + opportunity.montant, 0),
    byStatus: {
      [OPPORTUNITY_STATUS.Prospect]: computeStatusStats(opportunities, OPPORTUNITY_STATUS.Prospect, count),
      [OPPORTUNITY_STATUS.InProgress]: computeStatusStats(opportunities, OPPORTUNITY_STATUS.InProgress, count),
      [OPPORTUNITY_STATUS.Won]: computeStatusStats(opportunities, OPPORTUNITY_STATUS.Won, count),
      [OPPORTUNITY_STATUS.Lost]: computeStatusStats(opportunities, OPPORTUNITY_STATUS.Lost, count),
    },
  };
}
