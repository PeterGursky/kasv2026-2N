import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Group } from '../../../entities/group';
import { GroupEditChild } from '../../../components/group-edit-child/group-edit-child';

@Component({
  selector: 'app-group-edit',
  imports: [GroupEditChild],
  templateUrl: './group-edit.html',
  styleUrl: './group-edit.scss',
})
export class GroupEdit implements OnInit{
  route = inject(ActivatedRoute);
  group = signal<Group>(new Group('nova'));

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      if (data["group"]) {
        console.log("Editing group " + data["group"]["name"]);
        this.group.set(data["group"]);
      }
    })
  }
  saveGroup(group: Group) {
    console.log("Parent: saving " +group.name);
  }
}
