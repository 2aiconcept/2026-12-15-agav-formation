import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OpportunityInput } from '../../data-access/opportunities/opportunity-model';
import { createCompany } from '../../../testing/company-factory';
import { createContact } from '../../../testing/contact-factory';
import { createOpportunityInput } from '../../../testing/opportunity-factory';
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
    fixture.componentRef.setInput('companies', []);
    fixture.componentRef.setInput('contacts', []);
    await fixture.whenStable();
  });

  // Fonctions d'aide du fichier, qui agissent comme un utilisateur :
  // - getField : retrouver un champ par le début du texte de son libellé (« Titre » est suivi d'un astérisque) ;
  // - fillField : remplir un champ (valeur, puis événement input) ; leaveField : le quitter (événement blur) ;
  // - chooseStatus : cliquer sur le libellé d'un statut, par exemple « Gagné » ;
  // - submitForm et clickCancel : cliquer sur « Enregistrer » ou sur « Annuler », retrouvés par leur texte ;
  // - countText : compter les apparitions d'un texte à l'écran.
  function getField(label: string): HTMLInputElement {
    const labels = Array.from(screen.querySelectorAll('label'));
    return labels.find((element) => element.textContent?.trim().startsWith(label))?.control as HTMLInputElement;
  }

  async function fillField(label: string, value: string): Promise<void> {
    const field = getField(label);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function leaveField(label: string): Promise<void> {
    getField(label).dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  }

  async function chooseStatus(label: string): Promise<void> {
    const labels = Array.from(screen.querySelectorAll('label'));
    labels.find((element) => element.textContent?.trim() === label)?.click();
    await fixture.whenStable();
  }

  async function clickButton(text: string): Promise<void> {
    const buttons = Array.from(screen.querySelectorAll('button'));
    buttons.find((button) => button.textContent?.trim() === text)?.click();
    await fixture.whenStable();
  }

  const submitForm = () => clickButton('Enregistrer');
  const clickCancel = () => clickButton('Annuler');

  function countText(text: string): number {
    return (screen.textContent ?? '').split(text).length - 1;
  }

  describe('when the form is valid', () => {
    it('OPP-02 sends the opportunity ready for the API', async () => {
      // Préparer : titre « Refonte du site », description « Nouveau site vitrine », montant 12000, statut « Gagné ».
      await fillField('Titre', 'Refonte du site');
      await fillField('Description', 'Nouveau site vitrine');
      await fillField('Montant', '12000');
      await chooseStatus('Gagné');

      // Agir : cliquer sur « Enregistrer ».
      await submitForm();

      // Vérifier : save a reçu une seule fois ces valeurs, avec statut 'Gagne' (sans accent, COM-01),
      //            entreprise_id et contact_id à null.
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith({
        titre: 'Refonte du site',
        description: 'Nouveau site vitrine',
        montant: 12000,
        statut: 'Gagne',
        entreprise_id: null,
        contact_id: null,
      });
    });

    it('OPP-02 selects Prospect by default', async () => {
      // Préparer : vérifier que le bouton « Prospect » est coché à l'ouverture. Remplir seulement le titre.
      expect(getField('Prospect').checked).toBe(true);
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Enregistrer ».
      await submitForm();

      // Vérifier : save a reçu statut 'Prospect'.
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ statut: 'Prospect' }));
    });

    it.each([
      { amount: '', expected: 0 },
      { amount: '0', expected: 0 },
    ])('OPP-02 sends an amount of $expected when the amount is "$amount"', async ({ amount, expected }) => {
      // Préparer : remplir le titre, et le montant avec la valeur du cas (vide, ou 0, la limite acceptée).
      await fillField('Titre', 'Refonte du site');
      await fillField('Montant', amount);

      // Agir : cliquer sur « Enregistrer ».
      await submitForm();

      // Vérifier : save a reçu montant 0 : un montant vide vaut 0 € (OPP-02).
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ montant: expected }));
    });
  });

  describe('when the form is invalid', () => {
    it('OPP-02 shows no error when the form opens', () => {
      // Préparer et agir : rien à faire, le formulaire vient de s'afficher, avec un titre vide.
      // Vérifier : aucun des messages d'erreur n'est à l'écran.
      expect(getField('Titre').value).toBe('');
      expect(countText('Ce champ est obligatoire.')).toBe(0);
      expect(countText('Le montant doit être positif ou nul.')).toBe(0);
      expect(countText('Le montant doit être un nombre entier.')).toBe(0);
    });

    it('OPP-02 shows "Ce champ est obligatoire." when leaving an empty title', async () => {
      // Préparer : rien, le titre est vide.
      // Agir : quitter le champ Titre.
      await leaveField('Titre');

      // Vérifier : « Ce champ est obligatoire. » est affiché une fois.
      expect(countText('Ce champ est obligatoire.')).toBe(1);
    });

    it.each([
      { amount: '-1', message: 'Le montant doit être positif ou nul.' },
      { amount: '12.5', message: 'Le montant doit être un nombre entier.' },
    ])('OPP-02 shows "$message" for an amount of $amount', async ({ amount, message }) => {
      // Préparer : remplir le titre, et le montant avec la valeur du cas.
      await fillField('Titre', 'Refonte du site');
      await fillField('Montant', amount);

      // Agir : quitter le champ Montant.
      await leaveField('Montant');

      // Vérifier : le message du cas est affiché une fois.
      expect(countText(message)).toBe(1);
    });

    it.each([
      { case: 'the title is empty', title: '', amount: '1000' },
      { case: 'the amount is negative', title: 'Refonte du site', amount: '-1' },
      { case: 'the amount has decimals', title: 'Refonte du site', amount: '12.5' },
    ])('OPP-02 sends nothing when $case', async ({ title, amount }) => {
      // Préparer : remplir le titre et le montant avec les valeurs du cas.
      await fillField('Titre', title);
      await fillField('Montant', amount);

      // Agir : cliquer sur « Enregistrer ».
      await submitForm();

      // Vérifier : save n'a pas été appelé.
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });

  describe('client and contact lists', () => {
    // beforeEach : fournir au formulaire trois entreprises et trois contacts, créés avec les fabriques, puis attendre l'affichage.
    //              TechVision (1) a Marie Dupont (11) et Thomas Nguyen (12), StratConseil (2) a Sophie Martin (21), ShopNow (3) n'en a aucun.
    beforeEach(async () => {
      fixture.componentRef.setInput('companies', [
        createCompany({ id: 1, nom: 'TechVision' }),
        createCompany({ id: 2, nom: 'StratConseil' }),
        createCompany({ id: 3, nom: 'ShopNow' }),
      ]);
      fixture.componentRef.setInput('contacts', [
        createContact({ id: 11, prenom: 'Marie', nom: 'Dupont', entreprise_id: 1 }),
        createContact({ id: 12, prenom: 'Thomas', nom: 'Nguyen', entreprise_id: 1 }),
        createContact({ id: 21, prenom: 'Sophie', nom: 'Martin', entreprise_id: 2 }),
      ]);
      await fixture.whenStable();
    });

    // Fonctions d'aide de ce describe :
    // - getOptions : les textes des options d'un select, retrouvé par son libellé avec getField ;
    // - chooseOption : choisir dans un select l'option qui a ce texte, puis déclencher l'événement change, comme le navigateur.
    function getOptions(label: string): string[] {
      const select = getField(label) as unknown as HTMLSelectElement;
      return Array.from(select.options).map((option) => option.textContent?.trim() ?? '');
    }

    function getSelectedOption(label: string): string | undefined {
      const select = getField(label) as unknown as HTMLSelectElement;
      return select.selectedOptions[0]?.textContent?.trim();
    }

    async function chooseOption(label: string, text: string): Promise<void> {
      const select = getField(label) as unknown as HTMLSelectElement;
      select.selectedIndex = Array.from(select.options).findIndex((option) => option.textContent?.trim() === text);
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    }

    it('OPP-02 disables the contact until a client is chosen', () => {
      // Préparer et agir : rien à faire, aucun client n'est choisi.
      // Vérifier : le select Contact est désactivé, sa seule option est « Choisissez d'abord un client »,
      //            et l'aide affiche « La liste des contacts s'affiche après le choix du client. ».
      expect(getField('Contact').disabled).toBe(true);
      expect(getOptions('Contact')).toEqual(["Choisissez d'abord un client"]);
      expect(countText("La liste des contacts s'affiche après le choix du client.")).toBe(1);
    });

    it('OPP-02 offers the companies as clients', () => {
      // Préparer et agir : rien à faire.
      // Vérifier : le select Client propose TechVision, StratConseil et ShopNow, après sa première option.
      expect(getOptions('Client').slice(1)).toEqual(['TechVision', 'StratConseil', 'ShopNow']);
    });

    it('OPP-02 offers only the contacts of the chosen client', async () => {
      // Préparer : rien.
      // Agir : choisir TechVision.
      await chooseOption('Client', 'TechVision');

      // Vérifier : le select Contact est activé et propose Marie Dupont et Thomas Nguyen, sans Sophie Martin ;
      //            l'aide affiche « Seuls les contacts de ce client sont proposés. ».
      expect(getField('Contact').disabled).toBe(false);
      expect(getOptions('Contact').slice(1)).toEqual(['Marie Dupont', 'Thomas Nguyen']);
      expect(countText('Seuls les contacts de ce client sont proposés.')).toBe(1);
    });

    it('OPP-02 offers no contact for a client without contacts', async () => {
      // Préparer : rien.
      // Agir : choisir ShopNow.
      await chooseOption('Client', 'ShopNow');

      // Vérifier : le select Contact ne propose aucun des trois contacts.
      expect(getOptions('Contact').slice(1)).toEqual([]);
    });

    it('OPP-02 clears the contact when the client changes', async () => {
      // Préparer : remplir le titre, choisir TechVision puis Thomas Nguyen.
      await fillField('Titre', 'Refonte du site');
      await chooseOption('Client', 'TechVision');
      await chooseOption('Contact', 'Thomas Nguyen');

      // Agir : choisir StratConseil, puis cliquer sur « Enregistrer ».
      await chooseOption('Client', 'StratConseil');
      await submitForm();

      // Vérifier : save a reçu entreprise_id 2 et contact_id null.
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ entreprise_id: 2, contact_id: null }));
    });

    it('OPP-02 sends the chosen client and contact', async () => {
      // Préparer : remplir le titre, choisir TechVision puis Thomas Nguyen.
      await fillField('Titre', 'Refonte du site');
      await chooseOption('Client', 'TechVision');
      await chooseOption('Contact', 'Thomas Nguyen');

      // Agir : cliquer sur « Enregistrer ».
      await submitForm();

      // Vérifier : save a reçu entreprise_id 1 et contact_id 12, des nombres et non des textes.
      expect(saveSpy).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ entreprise_id: 1, contact_id: 12 }));
    });

    it('OPP-03 sends the current input to the page while the user types', async () => {
      // Préparer : s'abonner à l'output draftChange, créé par model(), avec une fausse fonction vi.fn().
      const draftSpy = vi.fn<(draft: OpportunityInput | undefined) => void>();
      fixture.componentInstance.draft.subscribe(draftSpy);

      // Agir : remplir le titre « Refonte du site ».
      await fillField('Titre', 'Refonte du site');

      // Vérifier : draftChange a reçu en dernier une saisie avec ce titre.
      expect(draftSpy).toHaveBeenLastCalledWith(expect.objectContaining({ titre: 'Refonte du site' }));

      // Agir : choisir TechVision.
      await chooseOption('Client', 'TechVision');

      // Vérifier : draftChange a reçu en dernier une saisie avec entreprise_id 1.
      expect(draftSpy).toHaveBeenLastCalledWith(expect.objectContaining({ titre: 'Refonte du site', entreprise_id: 1 }));
    });

    describe('input in progress', () => {
      it('OPP-02 has nothing in progress when the form opens', () => {
        // Préparer et agir : rien à faire, le formulaire de création vient de s'afficher.
        // Vérifier : isDirty() vaut false.
        expect(fixture.componentInstance.isDirty()).toBe(false);
      });

      it.each([
        { case: 'a title is typed', act: () => fillField('Titre', 'Refonte du site') },
        { case: 'a status is chosen', act: () => chooseStatus('Gagné') },
        { case: 'a client is chosen', act: () => chooseOption('Client', 'TechVision') },
      ])('OPP-02 has an input in progress when $case', async ({ act }) => {
        // Préparer : rien, le formulaire est vide.
        // Agir : l'action du cas.
        await act();

        // Vérifier : isDirty() vaut true.
        expect(fixture.componentInstance.isDirty()).toBe(true);
      });
    });

    describe('editing an opportunity', () => {
      // beforeEach : donner au formulaire l'opportunité à modifier avec setInput('opportunity', …) :
      //              « Migration Cloud AWS », sa description, 120 000, statut Gagne, client TechVision (1), contact Thomas Nguyen (12).
      beforeEach(async () => {
        fixture.componentRef.setInput(
          'opportunity',
          createOpportunityInput({
            titre: 'Migration Cloud AWS',
            description: "Migration de l'infrastructure vers AWS",
            montant: 120000,
            statut: 'Gagne',
            entreprise_id: 1,
            contact_id: 12,
          }),
        );
        await fixture.whenStable();
      });

      it('OPP-03 prefills the form with the opportunity, client and contact included', () => {
        // Préparer et agir : rien à faire, le formulaire vient de recevoir l'opportunité.
        // Vérifier : Titre, Description et Montant contiennent ses valeurs ; « Gagné » est coché ;
        //            le select Client affiche TechVision, et le select Contact Thomas Nguyen.
        expect(getField('Titre').value).toBe('Migration Cloud AWS');
        expect(getField('Description').value).toBe("Migration de l'infrastructure vers AWS");
        expect(getField('Montant').value).toBe('120000');
        expect(getField('Gagné').checked).toBe(true);
        expect(getSelectedOption('Client')).toBe('TechVision');
        expect(getSelectedOption('Contact')).toBe('Thomas Nguyen');
      });

      it('OPP-03 sends the values of the opportunity when nothing changes', async () => {
        // Préparer : rien.
        // Agir : cliquer sur « Enregistrer ».
        await submitForm();

        // Vérifier : save a reçu les valeurs de l'opportunité, avec entreprise_id 1 et contact_id 12.
        expect(saveSpy).toHaveBeenCalledExactlyOnceWith({
          titre: 'Migration Cloud AWS',
          description: "Migration de l'infrastructure vers AWS",
          montant: 120000,
          statut: 'Gagne',
          entreprise_id: 1,
          contact_id: 12,
        });
      });

      it('OPP-03 prefills an opportunity without client or contact', async () => {
        // Préparer : donner au formulaire une autre opportunité, sans client ni contact (entreprise_id et contact_id à null).
        fixture.componentRef.setInput(
          'opportunity',
          createOpportunityInput({ titre: 'Audit sécurité', entreprise_id: null, contact_id: null }),
        );
        await fixture.whenStable();

        // Agir : rien de plus, le formulaire vient de recevoir l'opportunité.
        // Vérifier : le champ Titre contient « Audit sécurité » ; le select Client est sur sa première option ;
        //            le select Contact est désactivé, avec « Choisissez d'abord un client ».
        expect(getField('Titre').value).toBe('Audit sécurité');
        expect(getSelectedOption('Client')).toBe('Choisir un client…');
        expect(getField('Contact').disabled).toBe(true);
        expect(getSelectedOption('Contact')).toBe("Choisissez d'abord un client");
      });

      it('OPP-03 has no change when the opportunity is loaded', () => {
        // Préparer et agir : rien à faire, le formulaire vient de recevoir l'opportunité.
        // Vérifier : isDirty() vaut false.
        expect(fixture.componentInstance.isDirty()).toBe(false);
      });

      it.each([
        { case: 'the amount changes', act: () => fillField('Montant', '150000') },
        { case: 'the contact changes', act: () => chooseOption('Contact', 'Marie Dupont') },
      ])('OPP-03 has unsaved changes when $case', async ({ act }) => {
        // Préparer : rien, Thomas Nguyen et 120 000 sont préremplis.
        // Agir : l'action du cas.
        await act();

        // Vérifier : isDirty() vaut true.
        expect(fixture.componentInstance.isDirty()).toBe(true);
      });

      it('OPP-03 clears the prefilled contact when the client changes', async () => {
        // Préparer : rien, Thomas Nguyen est prérempli.
        // Agir : choisir StratConseil, puis cliquer sur « Enregistrer ».
        await chooseOption('Client', 'StratConseil');
        await submitForm();

        // Vérifier : save a reçu entreprise_id 2 et contact_id null.
        expect(saveSpy).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ entreprise_id: 2, contact_id: null }));
      });
    });
  });

  describe('cancel', () => {
    it('OPP-02 tells the page that the user cancels', async () => {
      // Préparer : remplir le titre.
      await fillField('Titre', 'Refonte du site');

      // Agir : cliquer sur « Annuler ».
      await clickCancel();

      // Vérifier : cancelled a été émis une fois, et save jamais.
      expect(cancelledSpy).toHaveBeenCalledOnce();
      expect(saveSpy).not.toHaveBeenCalled();
    });
  });
});
