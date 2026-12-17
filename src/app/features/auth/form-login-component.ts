// 1. Compléter l'import de @angular/core avec input.
// 2. Compléter l'import de @angular/core avec output, et importer le type LoginInput depuis core/auth.
// 3. Compléter l'import de @angular/core avec signal.
// 4. Importer form, required et email depuis @angular/forms/signals.
// 5. Importer FormRoot depuis @angular/forms/signals, et le déclarer dans imports.
// 6. Importer FormField depuis @angular/forms/signals, et le déclarer dans imports.
import { Component, input, output, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { LoginInput } from '../../core/auth/auth-model';

// FormLoginComponent : le formulaire de connexion. Il vérifie la saisie et affiche les erreurs, sans appeler l'API.
// Composant de présentation : les données arrivent par des input(), la saisie repart par un output().
@Component({
  imports: [FormField, FormRoot],
  selector: 'app-form-login',
  styleUrl: './form-login-component.css',
  templateUrl: './form-login-component.html',
})
export class FormLoginComponent {
  // 1. Inputs isSubmitting (booléen, faux par défaut) et errorMessage (texte ou null, null par défaut), avec input().
  //    La page les fournit. Ils servent au bouton (bloc 8) et au message d'erreur de l'API (bloc 9).
  readonly isSubmitting = input(false);
  readonly errorMessage = input<string | null>(null);

  // 2. Output login, avec output() : envoie un LoginInput à la page. Émis seulement quand la saisie est valide (bloc 5).
  readonly login = output<LoginInput>();

  // 3. Propriété credentials, en lecture seule : un signal() de type LoginInput, avec deux textes vides au départ.
  //    C'est le modèle du formulaire : il contient toujours les valeurs saisies.
  readonly credentials = signal<LoginInput>({ email: '', password: '' });

  // 4. Propriété loginForm, en lecture seule : le formulaire, créé avec form() à partir du signal credentials.
  //    En second paramètre, une fonction déclare les validations avec leur message : required() sur les deux champs, et email() sur l'e-mail.
  //    Textes des specs : « Ce champ est obligatoire. » et « L'e-mail n'est pas valide. »
  readonly loginForm = form(
    this.credentials,
    (path) => {
      required(path.email, { message: 'Ce champ est obligatoire.' });
      email(path.email, { message: "L'e-mail n'est pas valide." });
      required(path.password, { message: 'Ce champ est obligatoire.' });
    },
    // 5. Troisième paramètre de form() : l'option submission. Son action émet l'output login avec les valeurs saisies.
    //    Angular l'exécute à l'envoi, seulement si toutes les validations passent.
    {
      submission: {
        action: async () => this.login.emit(this.credentials()),
      },
    },
  );
}
