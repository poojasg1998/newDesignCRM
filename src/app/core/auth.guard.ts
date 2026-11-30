import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** CRM screens: must be signed in (super admin goes to their console), and have the feature switched on if the route asks for one (data.perm). */
export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService), router = inject(Router);
  if (!auth.loggedIn()) return router.createUrlTree(['/login']);
  if (auth.isSuper()) return router.createUrlTree(['/superadmin']);
  const perm = route.data?.['perm'];
  if (perm && !auth.can(perm)) return router.createUrlTree(['/home']);
  return true;
};

/** Super admin console only. */
export const superGuard: CanActivateFn = () => {
  const auth = inject(AuthService), router = inject(Router);
  return auth.isSuper() ? true : router.createUrlTree([auth.loggedIn() ? '/home' : '/login']);
};
