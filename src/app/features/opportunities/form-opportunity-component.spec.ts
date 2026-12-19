import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { FormOpportunityComponent } from './form-opportunity-component';

// FormOpportunityComponent est testé seul, sans store ni routeur : on remplit les champs, on clique, puis on lit l'écran ou les outputs.
describe('FormOpportunityComponent', () => {
  let fixture: ComponentFixture<FormOpportunityComponent>;
  let screen: HTMLElement;
  let saveSpy: ReturnType<typeof vi.fn<(opportunity: OpportunityInput) => void>>;
  let cancelledSpy: ReturnType<typeof vi.fn<() => void>>;

  // beforeEach : créer le composant, s'abonner aux outputs save et cancelled avec deux fausses fonctions vi.fn(),
  //              puis attendre le premier affichage avec whenStable().
  beforeEach(async () => {
    fixture = TestBed.createComponent(FormOpportunityComponent);
    screen = fixture.nativeElement;
    saveSpy = vi.fn<(opportunity: OpportunityInput) => void>();
    cancelledSpy = vi.fn<() => void>();
    fixture.componentInstance.save.subscribe(saveSpy);
    fixture.componentInstance.cancelled.subscribe(cancelledSpy);
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier, qui agissent comme un utilisateur :
  // - getField : retrouver un champ par le début du texte de son libellé (« Titre » est suivi d'un astérisque) ;
  // - fillField : remplir un champ (valeur, puis événement input) ; leaveField : le quitter (événement blur) ;
  // - chooseStatus : cliquer sur le libellé d'un statut, par exemple « Gagné » ;
  // - submitForm et clickCancel : cliquer sur « Enregistrer » ou sur « Annuler », retrouvés par leur texte ;
  // - countText : compter les apparitions d'un texte à l'écran.

  describe('when the form is valid', () => {
    it('OPP-02 sends the opportunity ready for the API', async () => {
      // Préparer : titre « Refonte du site », description « Nouveau site vitrine », montant 12000, statut « Gagné ».
      // Agir : cliquer sur « Enregistrer ».
      // Vérifier : save a reçu une seule fois ces valeurs, avec statut 'Gagne' (sans accent, COM-01),
      //            entreprise_id et contact_id à null.
    });

    it('OPP-02 selects Prospect by default', async () => {
      // Préparer : vérifier que le bouton « Prospect » est coché à l'ouverture. Remplir seulement le titre.
      // Agir : cliquer sur « Enregistrer ».
      // Vérifier : save a reçu statut 'Prospect'.
    });

    it.each([
      { amount: '', expected: 0 },
      { amount: '0', expected: 0 },
    ])('OPP-02 sends an amount of $expected when the amount is "$amount"', async () => {
      // Préparer : remplir le titre, et le montant avec la valeur du cas (vide, ou 0, la limite acceptée).
      // Agir : cliquer sur « Enregistrer ».
      // Vérifier : save a reçu montant 0 : un montant vide vaut 0 € (OPP-02).
    });
  });

  describe('when the form is invalid', () => {
    it('OPP-02 shows no error when the form opens', () => {
      // Préparer et agir : rien à faire, le formulaire vient de s'afficher, avec un titre vide.
      // Vérifier : aucun des messages d'erreur n'est à l'écran.
    });

    it('OPP-02 shows "Ce champ est obligatoire." when leaving an empty title', async () => {
      // Préparer : rien, le titre est vide.
      // Agir : quitter le champ Titre.
      // Vérifier : « Ce champ est obligatoire. » est affiché une fois.
    });

    it.each([
      { amount: '-1', message: 'Le montant doit être positif ou nul.' },
      { amount: '12.5', message: 'Le montant doit être un nombre entier.' },
    ])('OPP-02 shows "$message" for an amount of $amount', async () => {
      // Préparer : remplir le titre, et le montant avec la valeur du cas.
      // Agir : quitter le champ Montant.
      // Vérifier : le message du cas est affiché une fois.
    });

    it.each([
      { case: 'the title is empty', title: '', amount: '1000' },
      { case: 'the amount is negative', title: 'Refonte du site', amount: '-1' },
      { case: 'the amount has decimals', title: 'Refonte du site', amount: '12.5' },
    ])('OPP-02 sends nothing when $case', async () => {
      // Préparer : remplir le titre et le montant avec les valeurs du cas.
      // Agir : cliquer sur « Enregistrer ».
      // Vérifier : save n'a pas été appelé.
    });
  });

  describe('cancel', () => {
    it('OPP-02 tells the page that the user cancels', async () => {
      // Préparer : remplir le titre.
      // Agir : cliquer sur « Annuler ».
      // Vérifier : cancelled a été émis une fois, et save jamais.
    });
  });
});
