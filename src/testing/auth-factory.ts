import { AuthResponse, UserProfile } from '../app/core/auth/auth-model';

// Fabriques de données de test pour l'authentification : chaque test part de données valides et ne précise que ce qui compte pour lui.

// 1. Fonction createUserProfile, exportée : renvoie un UserProfile complet, celui du compte de démo (Angular Stagiaire, user@test.com).
//    Son paramètre, un Partial de UserProfile vide par défaut, remplace les champs choisis par le test.
export function createUserProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 1,
    email: 'user@test.com',
    nom: 'Stagiaire',
    prenom: 'Angular',
    role: 'user',
    ...overrides,
  };
}

// 2. Fonction createAuthResponse, exportée : même principe pour AuthResponse, avec un faux token et l'utilisateur de createUserProfile.
export function createAuthResponse(overrides: Partial<AuthResponse> = {}): AuthResponse {
  return {
    token: 'fake-jwt-token',
    user: createUserProfile(),
    ...overrides,
  };
}
