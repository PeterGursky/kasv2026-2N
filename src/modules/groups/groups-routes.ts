import { Routes } from "@angular/router";
import { GroupsTable } from "./groups-table/groups-table";
import { GroupsMenu } from "./groups-menu/groups-menu";
import { GroupEdit } from "./group-edit/group-edit";

export const routes: Routes = [
  { path: '', 
    component: GroupsMenu,
    children: [
      {path: 'list', component: GroupsTable},
      {path: 'new', component: GroupEdit},
      {path: 'edit/:id', component: GroupEdit},
      {path: '', redirectTo: 'list', pathMatch : 'full'}
    ]
  }
]