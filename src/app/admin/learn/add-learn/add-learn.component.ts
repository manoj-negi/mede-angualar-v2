import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { LearnService } from '../learn.service';

@Component({
    selector: 'app-add-learn',
    templateUrl: './add-learn.component.html',
    styleUrls: ['./add-learn.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        BreadcrumbComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatSelectModule,
        MatSlideToggleModule,
        MatRadioModule,
        MatTabsModule,
        MatIconModule,
    ]
})
export class AddLearnComponent implements OnInit {
  form: UntypedFormGroup;
  departments: any[] = [];
  roles: any[] = [];
  compareById = (a: any, b: any) => a === b;
  breadscrums = [
    {
      title: 'Add Learn',
      items: ['Learn'],
      active: 'Add',
      itemLinks: ['/admin/learn/list'],
      activeItemLink: '/admin/learn/add-learn',
    },
  ];
  constructor(private fb: UntypedFormBuilder, private learnService: LearnService) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      userSelectionType: ['1'],
      allDepartments: [false],
      department: [[]],
      allRoles: [false],
      role: [[]],
    });
  }
  ngOnInit(): void {
    this.loadDepartments();
    this.loadRoles();
    this.form.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      const control = this.form.get('department');
      checked ? control?.disable({ emitEvent: false }) : control?.enable({ emitEvent: false });
    });
    this.form.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      const control = this.form.get('role');
      checked ? control?.disable({ emitEvent: false }) : control?.enable({ emitEvent: false });
    });
  }
  onSubmit() {
    console.log('Form Value', this.form.value);
  }
  private loadDepartments(): void {
    this.learnService.getDepartments().subscribe((res) => {
      this.departments = res?.data ?? res ?? [];
    });
  }
  private loadRoles(): void {
    this.learnService.getRoles().subscribe((res) => {
      this.roles = res?.data ?? res ?? [];
    });
  }
}
