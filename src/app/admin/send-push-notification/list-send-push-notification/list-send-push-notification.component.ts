import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Needed for ngModel
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

// Import necessary Angular Material modules for standalone components
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-send-push-notification',
  templateUrl: './list-send-push-notification.component.html',
  styleUrls: ['./list-send-push-notification.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BreadcrumbComponent,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatSlideToggleModule,
    MatButtonModule,
    TranslateModule
  ],
})
export class ListSendPushNotificationComponent implements OnInit {
  breadscrums: any[] = [];

  // Form data properties
  selectedType = ''; // Initialize as empty for placeholder
  title = '';
  sender = ''; // Initialize as empty for placeholder
  message = '';
  assignmentType = 'departments';
  assignToAll = false;
  selectedItems: string[] = [];

  // Data sources
  departments = ['Test_Sunday_23June', 'Geen_idee2', 'HR Department', 'IT Department', 'Finance Department'];
  roles = ['Admin', 'Manager', 'Developer', 'Designer', 'Analyst'];

  constructor(private translate: TranslateService) {
    this.breadscrums = [{
      title: this.translate.instant('PUSH_NOTIFICATION_PAGE.BREADCRUMB.TITLE'),
      items: [this.translate.instant('COMMON.ADMIN')],
      active: this.translate.instant('PUSH_NOTIFICATION_PAGE.BREADCRUMB.ACTIVE'),
      itemLinks: ['/admin/send-push-notification/list'],
      activeItemLink: '/admin/send-push-notification/list',
    }];
  }

  ngOnInit(): void {}

  // When the radio button changes, reset the selections
  onAssignmentTypeChange(): void {
    this.selectedItems = [];
    this.assignToAll = false;
  }

  // Gets the correct list for the dropdown
  getAvailableItems() {
    return this.assignmentType === 'departments' ? this.departments : this.roles;
  }

  // Get translated label for "All Departments" or "All Roles"
  getAllLabel(): string {
    return this.assignmentType === 'departments' 
      ? this.translate.instant('PUSH_NOTIFICATION_PAGE.FIELDS.ALL_DEPARTMENTS')
      : this.translate.instant('PUSH_NOTIFICATION_PAGE.FIELDS.ALL_ROLES');
  }

  // Get translated label for select dropdown
  getSelectLabel(): string {
    return this.assignmentType === 'departments'
      ? this.translate.instant('PUSH_NOTIFICATION_PAGE.FIELDS.SELECT_DEPARTMENTS')
      : this.translate.instant('PUSH_NOTIFICATION_PAGE.FIELDS.SELECT_ROLES');
  }

  onCancel() {
    // Reset all form fields to their initial state
    this.selectedType = '';
    this.title = '';
    this.sender = '';
    this.message = '';
    this.assignmentType = 'departments';
    this.assignToAll = false;
    this.selectedItems = [];
  }

  onSend() {
    console.log('Sending push notification:', {
      type: this.selectedType,
      title: this.title,
      sender: this.sender,
      message: this.message,
      assignmentType: this.assignmentType,
      assignToAll: this.assignToAll,
      // If 'assignToAll' is true, send the whole list, otherwise send the selected items
      targets: this.assignToAll ? this.getAvailableItems() : this.selectedItems,
    });
  }
}