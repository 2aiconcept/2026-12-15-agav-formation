// 1. Compléter l'import de @angular/core avec input.
// 2. Compléter l'import de @angular/core avec output, et importer le type RegisterInput depuis core/auth.
// 3. Compléter l'import de @angular/core avec signal.
// 4. Importer form, required, email et minLength depuis @angular/forms/signals.
// 5. Importer FormRoot depuis @angular/forms/signals, et le déclarer dans imports.
// 6. Importer FormField depuis @angular/forms/signals, et le déclarer dans imports.
import { Component, input, output, signal } from '@angular/core';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { RegisterInput } from '../../core/auth/auth-model';

// FormRegisterComponent : le formulaire d'inscription. Il vérifie la saisie et affiche les erreurs, sans appeler l'API.
// Même structure que FormLoginComponent, avec deux champs et une validation de plus.
@Component({
  imports: [FormField, FormRoot],
  selector: 'app-form-register',
  styleUrl: './form-register-component.css',
  templateUrl: './form-register-component.html',
})
export class FormRegisterComponent {
  // 1. Inputs isSubmitting (booléen, faux par défaut) et errorMessage (texte ou null, null par défaut), avec input().
  //    La page les fournit. Ils servent au bouton (bloc 10) et au message d'erreur de l'API (bloc 11).
  readonly isSubmitting = input(false);
  readonly errorMessage = input<string | null>(null);

  // 2. Output register, avec output() : envoie un RegisterInput à la page. Émis seulement quand la saisie est valide (bloc 5).
  readonly register = output<RegisterInput>();

  // 3. Propriété registration, en lecture seule : un signal() de type RegisterInput, avec quatre textes vides au départ.
  //    Ses propriétés gardent les noms de l'API : prenom, nom, email et password.
  readonly registration = signal<RegisterInput>({
    prenom: '',
    nom: '',
    email: '',
    password: '',
  });

  // 4. Propriété registerForm, en lecture seule : le formulaire, créé avec form() à partir du signal registration.
  //    Validations : required() sur les quatre champs, email() sur l'e-mail, et minLength() de 6 caractères sur le mot de passe.
  //    Textes des specs : « Ce champ est obligatoire. », « L'e-mail n'est pas valide. » et « Le mot de passe doit contenir au moins 6 caractères. »
  readonly registerForm = form(
    this.registration,
    (path) => {
      required(path.prenom, { message: 'Ce champ est obligatoire.' });
      required(path.nom, { message: 'Ce champ est obligatoire.' });
      required(path.email, { message: 'Ce champ est obligatoire.' });
      email(path.email, { message: "L'e-mail n'est pas valide." });
      required(path.password, { message: 'Ce champ est obligatoire.' });
      minLength(path.password, 6, {
        message: 'Le mot de passe doit contenir au moins 6 caractères.',
      });
    },
    // 5. Troisième paramètre de form() : l'option submission. Son action émet l'output register avec les valeurs saisies.
    //    Angular l'exécute à l'envoi, seulement si toutes les validations passent.
    {
      submission: {
        action: async () => this.register.emit(this.registration()),
      },
    },
  );
}
