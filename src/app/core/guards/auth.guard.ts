import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard para proteger rutas que solo pueden acceder los owners
 */
export const ownerGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isOwner()) {
    return true;
  }

  // Redirigir a la landing page si no es owner
  console.warn('Acceso denegado: Solo el propietario puede acceder a esta página');
  router.navigate(['/']);
  return false;
};

/**
 * Guard para proteger rutas que requieren autenticación
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirigir a la landing page si no está autenticado
  console.warn('Acceso denegado: Debes estar en una sala para acceder');
  router.navigate(['/']);
  return false;
};
