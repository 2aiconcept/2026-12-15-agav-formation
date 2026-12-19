# Mini CRM : specs fonctionnelles

Ce fichier décrit ce que voit et fait l'utilisateur du Mini CRM. C'est la source des tests, comme le prévoient `docs/TESTING.md` et `docs/E2E-TESTING.md`. La technique est dans `docs/specs-techniques.md`, les raisons des choix dans `docs/architecture.md`, le rendu de chaque écran dans `design/`.

## Comment utiliser ce fichier

- Chaque règle a un identifiant : `COM-xx`, `AUTH-xx`, `OPP-xx`. Cite-le dans le `describe` ou le titre de chaque test qui la vérifie, par exemple `OPP-04 deletes an opportunity after confirmation`.
- Les textes entre « guillemets » sont les textes exacts à afficher. Reprends-les mot pour mot, dans l'interface comme dans les assertions des tests.
- Si une règle est ambiguë ou ne dit rien d'un cas, ne choisis pas le comportement à sa place. Pose la question, ou signale le manque dans ton résumé.
- Une « Note d'implémentation » complète une règle avec un détail technique. Elle n'ajoute aucun comportement visible.

Le périmètre comprend l'authentification et la gestion des opportunités. La gestion des contacts et des entreprises (TP de fin de formation), les rôles et les droits sont hors périmètre.

Profils : le visiteur, non connecté, et l'utilisateur connecté.

## Règles communes

**COM-01 Statuts.** Une opportunité a toujours l'un de ces quatre statuts, affiché comme une pastille de couleur.

| Statut affiché | Valeur dans l'API | Couleur |
| --- | --- | --- |
| « Prospect » | `Prospect` | Gris |
| « En cours » | `En cours` | Orange |
| « Gagné » | `Gagne` | Vert |
| « Perdu » | `Perdu` | Rouge |

Note d'implémentation : l'API envoie `Gagne` sans accent. L'accent est ajouté seulement à l'affichage, et la valeur envoyée à l'API ne change pas. Certaines données de l'API contiennent pourtant `Gagné`, avec accent : l'application le lit comme `Gagne`.

**COM-02 Montants.** Les montants sont en euros, affichés avec un séparateur de milliers et sans décimales : « 12 000 € ».

**COM-03 Mise en page.** Les pages à deux blocs (connexion, inscription, création, modification) affichent les blocs côte à côte sur grand écran, et l'un sous l'autre en dessous de 992 px de large.

**COM-04 En-tête.** Une fois connecté, l'utilisateur voit en haut de chaque page :
- le nom de l'application, « Mini CRM », en texte, à la place d'un logo ;
- le menu (« Opportunités ») ;
- son nom avec ses initiales.

Les pages de connexion et d'inscription n'ont pas d'en-tête.

**COM-05 Page introuvable.** Une adresse inconnue affiche une page sans en-tête, que l'utilisateur soit connecté ou non :
- titre : « Page introuvable » ;
- message : « Cette page n'existe pas ou a été déplacée. » ;
- lien : « Retour à l'accueil », qui mène à la racine du site.

L'adresse saisie reste affichée dans le navigateur. Cette page n'a pas de maquette.

## Authentification

Les pages de connexion et d'inscription affichent un panneau de présentation et deux onglets, « Connexion » et « Inscription », pour passer de l'une à l'autre. Les onglets sont au-dessus du formulaire, dans la même carte.

Messages d'erreur communs aux deux formulaires :

| Cas | Message |
| --- | --- |
| Champ obligatoire vide | « Ce champ est obligatoire. » |
| E-mail mal formé | « L'e-mail n'est pas valide. » |
| Mot de passe trop court (inscription seulement) | « Le mot de passe doit contenir au moins 6 caractères. » |
| API injoignable, ou erreur qu'aucune règle ne prévoit | « Une erreur est survenue. Réessayez plus tard. » |

Les trois premiers s'affichent sous le champ concerné, le dernier dans le formulaire, qui reste rempli.

Une erreur de saisie s'affiche quand l'utilisateur quitte le champ ou envoie le formulaire, jamais à l'ouverture de la page. Pendant l'envoi, le bouton du formulaire est désactivé jusqu'à la réponse de l'API.

**AUTH-01 Inscription.**
- Le formulaire demande le prénom, le nom, l'e-mail et le mot de passe. Tous sont obligatoires.
- Le mot de passe fait au moins 6 caractères, et l'e-mail doit être valide.
- Une erreur de saisie s'affiche sous le champ concerné.
- Une fois le compte créé, l'utilisateur est connecté directement et arrive sur la liste des opportunités, sans repasser par la page de connexion.
- Si l'e-mail est déjà utilisé, le message « Cet e-mail est déjà utilisé. » s'affiche et le formulaire reste rempli.

Note d'implémentation : si `POST /auth/register` renvoie un token, la session est enregistrée directement ; sinon, la page enchaîne `POST /auth/login` avec les mêmes identifiants. Le Swagger indique que l'inscription renvoie bien un token (`201`, `AuthResponse`).

**AUTH-02 Connexion.**
- La connexion sert uniquement à se connecter avec un compte existant. Le formulaire demande l'e-mail et le mot de passe.
- Avec des identifiants valides, l'utilisateur arrive sur la liste des opportunités.
- Avec des identifiants invalides, le message « E-mail ou mot de passe incorrect. » s'affiche et l'utilisateur reste sur la page.

**AUTH-03 Accès protégé.**
- Un visiteur qui ouvre une page des opportunités est renvoyé vers la connexion.
- Un utilisateur connecté qui ouvre la connexion ou l'inscription est renvoyé vers la liste des opportunités.

**AUTH-04 Session conservée.** L'utilisateur reste connecté s'il recharge la page dans le navigateur ou rouvre l'application, jusqu'à ce qu'il se déconnecte. Après un rechargement, il reste sur la même page, et son nom reste affiché dans l'en-tête.

Note d'implémentation : le token et l'utilisateur sont enregistrés dans le `localStorage`, et la session est relue au démarrage de l'application.

**AUTH-05 Déconnexion.** L'utilisateur se déconnecte depuis l'en-tête. Il arrive alors sur la page de connexion et ne peut plus ouvrir les pages des opportunités.

Note d'implémentation : la déconnexion efface le token et l'utilisateur du `localStorage`.

**AUTH-06 Session expirée.** Si l'API refuse la session, l'utilisateur est déconnecté et arrive sur la page de connexion.

Note d'implémentation : l'API répond `401` pour un token absent ou expiré, et `403` pour un token invalide. Les deux sont traités de la même façon, sauf pour la connexion et l'inscription, où un `401` signifie des identifiants incorrects (AUTH-02).

## Opportunités

**OPP-01 Liste des opportunités.**
- En haut de la page : le titre « Opportunités », le résumé « N opportunités · total » et le bouton « Nouvelle opportunité ».
  - Le résumé met « opportunité » au singulier pour 0 et 1 : « 0 opportunité · 0 € », « 1 opportunité · 85 000 € », « 4 opportunités · 260 000 € ».
  - Le résumé ne s'affiche qu'une fois les opportunités chargées : ni pendant le chargement, ni si elles ne peuvent pas être chargées.
  - Le bouton « Nouvelle opportunité » s'affiche toujours, même pendant le chargement ou après une erreur.
- Quatre cartes, une par statut. Chacune affiche le nombre d'opportunités, le montant total, et une barre qui montre la part de ce statut dans le nombre total.
- Un tableau avec, pour chaque opportunité : titre, client, contact, montant, statut, et les boutons « Modifier » et « Supprimer ».
- Un client ou un contact absent s'affiche « — ». Si la liste des clients ou des contacts ne peut pas être chargée, le tableau s'affiche quand même, avec « — » à la place des noms.
- Pendant le chargement, un indicateur s'affiche.
- Sans aucune opportunité, le message « Aucune opportunité pour le moment. » remplace le tableau.
- Si les opportunités ne peuvent pas être chargées, le message « Impossible de charger les opportunités. » s'affiche.

**OPP-02 Création.**
- Le bouton « Nouvelle opportunité » ouvre le formulaire, sous le titre « Nouvelle opportunité », avec un lien « Retour à la liste ».
- Les champs sont :
  - titre, obligatoire : vide, il affiche « Ce champ est obligatoire. » ;
  - description ;
  - montant, un nombre entier positif ou nul : vide, il vaut 0 € ; négatif, il affiche « Le montant doit être positif ou nul. » ; avec des décimales, il affiche « Le montant doit être un nombre entier. » ;
  - statut, « Prospect » par défaut ;
  - client ;
  - contact.
- Le client se choisit parmi les entreprises.
- Tant qu'aucun client n'est choisi, le contact est désactivé et affiche le texte « Choisissez d'abord un client ». Ensuite, il ne propose que les contacts de ce client. Changer de client vide le contact.
- Sous le client, un texte d'aide affiche « La liste des contacts s'affiche après le choix du client. » tant qu'aucun client n'est choisi, puis « Seuls les contacts de ce client sont proposés. ».
- Le formulaire se termine par les boutons « Annuler » et « Enregistrer ».
- À côté du formulaire, un encadré « À savoir » donne des conseils de saisie :
  - « Seul le titre est obligatoire. » ;
  - « Le montant est en euros, sans décimales. » ;
  - « Une nouvelle opportunité démarre en général au statut Prospect. » ;
  - « Le contact se choisit parmi les contacts du client sélectionné. ».
- Dès qu'un champ est rempli, le bandeau « Saisie en cours, non enregistrée » s'affiche.
- Après « Enregistrer », l'utilisateur revient sur la liste : la nouvelle opportunité y figure et les totaux sont à jour.
- En cas d'échec, le message « L'enregistrement a échoué. » s'affiche et la saisie est conservée.

**OPP-03 Modification.**
- Le bouton « Modifier » ouvre le même formulaire, sous le titre « Modifier l'opportunité », avec un lien « Retour à la liste ». Il est prérempli avec l'opportunité, client et contact compris.
- À côté du formulaire, un récapitulatif « Récapitulatif » (client, contact, statut, montant) se met à jour en direct pendant la saisie. Il se termine par « Mis à jour en direct pendant la saisie. ». Un client ou un contact absent s'affiche « — ».
- Dès qu'une valeur diffère de l'opportunité enregistrée, le bandeau « Modifications non enregistrées » s'affiche.
- Après « Enregistrer », l'utilisateur revient sur la liste, qui affiche les nouvelles valeurs.
- Si l'opportunité ne peut pas être chargée, parce qu'elle n'existe plus ou que l'API ne répond pas, le message « Impossible de charger l'opportunité. » s'affiche à la place du formulaire, avec le lien « Retour à la liste ».
- En cas d'échec, le message « L'enregistrement a échoué. » s'affiche et la saisie est conservée.

**OPP-04 Suppression.**
- Le bouton « Supprimer » ouvre une boîte de dialogue qui affiche « Supprimer l'opportunité ? », le titre de l'opportunité, et les boutons « Annuler » et « Supprimer » (en rouge).
- Si l'utilisateur confirme, l'opportunité disparaît de la liste et les totaux sont mis à jour. S'il annule, rien ne change.
- En cas d'échec, le message « La suppression a échoué. » s'affiche et l'opportunité reste dans la liste.

**OPP-05 Quitter un formulaire modifié.**
- L'utilisateur peut quitter la création ou la modification par le lien de retour, le bouton « Annuler » ou le retour arrière du navigateur. S'il le fait alors que le bandeau est affiché, une boîte de dialogue s'ouvre :
  - titre : « Quitter sans enregistrer ? » ;
  - message : « Vos modifications seront perdues. » ;
  - boutons : « Rester sur la page » (choix par défaut) et « Quitter sans enregistrer » (en rouge).
- « Rester sur la page » garde la saisie intacte. « Quitter sans enregistrer » abandonne la saisie.
- Après un enregistrement réussi, la boîte de dialogue ne s'ouvre pas.
