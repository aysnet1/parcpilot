import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { UserRole } from './auth.models';

export function roleGuard(allowedRoles?: readonly UserRole[]): CanActivateFn {
  return () => {
    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = auth.userRole();

    if (role && allowedRoles.includes(role)) {
      return true;
    }
    return router.createUrlTree(['/dashboard']);
  };
}
