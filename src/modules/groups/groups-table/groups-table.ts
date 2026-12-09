import { Component, inject, OnInit, signal } from '@angular/core';
import {MatTableModule} from '@angular/material/table';
import { Group } from '../../../entities/group';
import { UsersService } from '../../../services/users-service';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-groups-table',
  imports: [MatTableModule, MatIconModule, RouterLink],
  templateUrl: './groups-table.html',
  styleUrl: './groups-table.scss',
})
export class GroupsTable implements OnInit {
  usersService = inject(UsersService);
  groups = signal<Group[]>([]);
  displayedColumns = signal<string[]>(["id","name","perms","actions"]); 
  
  ngOnInit(): void {
    this.usersService.getGroups().subscribe(g => this.groups.set(g));
  }
}
