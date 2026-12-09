import { Routes } from "@angular/router";
import { GroupsTable } from "./groups-table/groups-table";
import { GroupsMenu } from "./groups-menu/groups-menu";
import { GroupEdit } from "./group-edit/group-edit";
import { authGuard, authMatchGuard } from "../../guards/auth-guard";
import { groupResolver } from "../../guards/group-resolver";

export const routes: Routes = [
  { path: '', 
    component: GroupsMenu,
    children: [
      {path: 'list', component: GroupsTable},
      {path: 'new', component: GroupEdit,
        canActivate:[authGuard]
      },
      {path: 'edit/:id', component: GroupEdit,
        // canActivate: [authGuard],
        canMatch: [authMatchGuard],
        resolve: {
          group: groupResolver
        }
      },
      {path: '', redirectTo: 'list', pathMatch : 'full'}
    ]
  }
]