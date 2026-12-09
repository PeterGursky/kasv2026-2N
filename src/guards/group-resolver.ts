import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from "@angular/router";
import { Group } from "../entities/group";
import { EMPTY, Observable } from "rxjs";
import { inject } from "@angular/core";
import { UsersService } from "../services/users-service";

export const groupResolver: ResolveFn<Group> = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<Group> => {
  const usersService = inject(UsersService);
  const groupId = Number(route.paramMap.get('id'));
  console.log("resolving group with id " + groupId);
  if (groupId) {
    return usersService.getGroup(groupId)
  }
  return EMPTY;
}