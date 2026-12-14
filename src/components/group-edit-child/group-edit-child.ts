import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { Group } from '../../entities/group';
import { MatFormFieldModule } from '@angular/material/form-field';
import { form, FormField } from '@angular/forms/signals';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'group-edit-child',
  imports: [MatFormFieldModule, FormField, MatInputModule, MatButtonModule],
  templateUrl: './group-edit-child.html',
  styleUrl: './group-edit-child.scss',
})
export class GroupEditChild {
  group = input.required<Group>();
  groupChanged = output<Group>();
  groupModel = linkedSignal(() => ({
    name: this.group().name,
    perms: ''
  }));

  editForm = form(this.groupModel);

  sendEventToParent(event:any) {
    event.preventDefault();
    const changed = new Group(this.groupModel().name, this.group().permissions);
    this.groupChanged.emit(changed);
  }
}
