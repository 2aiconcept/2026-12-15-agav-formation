// Types des données échangées avec l'API d'authentification. Les champs gardent les noms de l'API (nom, prenom).

// 1. Interface RegisterInput, exportée : ce que l'inscription envoie à l'API. Quatre textes : email, password, nom et prenom.
export interface RegisterInput {
  email: string;
  password: string;
  nom: string;
  prenom: string;
}

// 2. Interface LoginInput, exportée : ce que la connexion envoie à l'API. Deux textes : email et password.
export interface LoginInput {
  email: string;
  password: string;
}

// 3. Interface UserProfile, exportée : l'utilisateur renvoyé par l'API. Un id numérique, puis email, nom, prenom et role en texte.
export interface UserProfile {
  id: number;
  email: string;
  nom: string;
  prenom: string;
  role: string;
}

// 4. Interface AuthResponse, exportée : la réponse de l'inscription comme de la connexion.
//    Le token JWT en texte, et user, de type UserProfile.
export interface AuthResponse {
  token: string;
  user: UserProfile;
}
