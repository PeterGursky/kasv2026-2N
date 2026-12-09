import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, PartialMatchRouteSnapshot, Route, Router, UrlSegment } from '@angular/router';
import { UsersService } from '../services/users-service';
import { MessageService } from '../services/message-service';

export const authGuard: CanActivateFn = (route, state) => {
  const usersService = inject(UsersService);
  const messageService = inject(MessageService);
  const router = inject(Router);
  if (usersService.isLoggedIn()) return true;
  usersService.navigateAfterLogin = state.url;
  messageService.infoMessage("Please log in to show this page.");
  router.navigateByUrl("/login");
  return false;
};

export const authMatchGuard: CanMatchFn = (route: Route, segments: UrlSegment[], currentSnapshot?: PartialMatchRouteSnapshot) => {
  const usersService = inject(UsersService);
  const messageService = inject(MessageService);
  const router = inject(Router);
  if (usersService.isLoggedIn()) return true;
  return false;
}