import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/auth-model';
import { AuthService } from '../services/auth.service';

// Autorise l'accès seulement si l'utilisateur a l'un des rôles demandés
export const roleGuard = (roles: Role[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const user = auth.user();
  if (!auth.isLoggedIn() || !user) {
    return router.createUrlTree(['/login']);
  }
  if (!roles.includes(user.role)) {
    // Mauvais rôle : on renvoie l'utilisateur vers son propre espace
    return router.createUrlTree([auth.homeUrl()]);
  }
  return true;
};
