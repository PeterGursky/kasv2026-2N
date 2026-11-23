import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import {MatTabsModule} from '@angular/material/tabs';

@Component({
  selector: 'app-groups-menu',
  imports: [RouterModule, MatTabsModule],
  templateUrl: './groups-menu.html',
  styleUrl: './groups-menu.scss',
})
export class GroupsMenu {}
