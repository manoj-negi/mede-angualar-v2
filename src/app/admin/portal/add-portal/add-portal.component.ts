import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { PortalService } from '../portal.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-portal',
  templateUrl: './add-portal.component.html',
  styleUrls: ['./add-portal.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatRadioModule,
    MatSlideToggleModule,
    MatCheckboxModule,
    MatTabsModule,
    MatIconModule,
    BreadcrumbComponent,
    MatSnackBarModule,
    TranslateModule,
  ]
})
export class AddPortalComponent implements OnInit {
  portalForm: FormGroup;
  selectedImage: string | null = null;
  departments: any[] = [];
  roles: any[] = [];
  selectedAssignment: 'departments' | 'roles' = 'departments';

  breadscrums = [
    {
      title: 'PORTAL_FORM.BREADCRUMB.ROOT',
      items: ['PORTAL_FORM.BREADCRUMB.HOME'],
      active: 'PORTAL_FORM.BREADCRUMB.ADD_ACTIVE',
      itemLinks: ['/admin/portal/list'],
      activeItemLink: '/admin/portal/add-portal',
    },
  ];

  constructor(
    private fb: FormBuilder,
    private portalService: PortalService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {
    this.portalForm = this.fb.group({
      portalTitle: ['', [Validators.required, Validators.maxLength(150)]],
      portalDescription: ['', [Validators.required, Validators.maxLength(150)]],
      portalType: ['app', Validators.required],
      androidLink: [''],
      iosLink: [''],
      websiteLink: [''],
      assignBy: ['departments'],
      allDepartments: [true],
      department: [[]],
      allRoles: [false],
      role: [[]],
      allStaff: [true],
      isActive: [true],
    });
  }

  ngOnInit(): void {
    this.loadDepartments();
    this.loadRoles();
    this.setupFormSubscriptions();
  }

  onSubmit(): void {
    if (this.portalForm.valid) {
      const formValue = this.portalForm.value;

      const departmentIds =
        this.selectedAssignment === 'departments' && !formValue.allDepartments
          ? formValue.department || []
          : [];

      const userRoleIds =
        this.selectedAssignment === 'roles' && !formValue.allRoles
          ? formValue.role || []
          : [];

      const payload: any = {
        portal_name: formValue.portalTitle,
        portal_description: formValue.portalDescription,
        portal_icon: this.selectedImage || '',
        portal_type: formValue.portalType === 'website' ? 1 : 0,
        android_bundle: formValue.portalType === 'app' ? formValue.androidLink || '' : '',
        ios_bundle: formValue.portalType === 'app' ? formValue.iosLink || '' : '',
        website_link: formValue.websiteLink || '',
        is_active: formValue.isActive ? 1 : 0,
        is_company_specific: formValue.allStaff ? 0 : 1,
        department_id: departmentIds,
        user_role_id: userRoleIds,
      };

      this.portalService.createPortal(payload).subscribe({
        next: () => {
          this.showSnack('PORTAL_FORM.MESSAGES.CREATE_SUCCESS');
          this.router.navigate(['/admin/portal/list']);
        },
        error: (error) => {
          console.error('Error creating portal:', error);
          this.showSnack('PORTAL_FORM.MESSAGES.CREATE_ERROR', { error: error?.error?.message });
        },
      });
    } else {
      this.portalForm.markAllAsTouched();
      this.showSnack('PORTAL_FORM.MESSAGES.FORM_INVALID');
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/portal/list']);
  }

  onImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedImage = input.files[0].name;
    }
  }

  get isAppType(): boolean {
    return this.portalForm.get('portalType')?.value === 'app';
  }

  get summaryDepartments(): string {
    if (this.portalForm.get('allDepartments')?.value) {
      return this.translate.instant('PORTAL_FORM.SUMMARY.ALL_DEPARTMENTS');
    }
    const selected: number[] = this.portalForm.get('department')?.value || [];
    if (!selected.length) {
      return this.translate.instant('COMMON.NONE');
    }
    return this.translate.instant('PORTAL_FORM.SUMMARY.DEPARTMENTS_SELECTED', {
      count: selected.length,
    });
  }

  get summaryRoles(): string {
    if (this.portalForm.get('allRoles')?.value) {
      return this.translate.instant('PORTAL_FORM.SUMMARY.ALL_ROLES');
    }
    const selected: number[] = this.portalForm.get('role')?.value || [];
    if (!selected.length) {
      return this.translate.instant('COMMON.NONE');
    }
    return this.translate.instant('PORTAL_FORM.SUMMARY.ROLES_SELECTED', {
      count: selected.length,
    });
  }

  private setupFormSubscriptions(): void {
    this.selectedAssignment = this.portalForm.get('assignBy')?.value || 'departments';

    this.portalForm
      .get('portalType')
      ?.valueChanges.subscribe((value: string) => this.updateLinkValidators(value));
    this.updateLinkValidators(this.portalForm.get('portalType')?.value);

    this.portalForm.get('assignBy')?.valueChanges.subscribe((value: 'departments' | 'roles') => {
      this.selectedAssignment = value;
      this.syncAssignmentControls(value);
    });

    this.portalForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      this.applyDepartmentSelection(checked);
    });

    this.portalForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      this.applyRoleSelection(checked);
    });

    this.syncAssignmentControls(this.selectedAssignment);
    this.applyDepartmentSelection(this.portalForm.get('allDepartments')?.value);
  }

  private updateLinkValidators(type: string): void {
    const androidCtrl = this.portalForm.get('androidLink');
    const iosCtrl = this.portalForm.get('iosLink');
    const websiteCtrl = this.portalForm.get('websiteLink');

    if (type === 'app') {
      websiteCtrl?.clearValidators();
      websiteCtrl?.setValue('', { emitEvent: false });
      websiteCtrl?.disable({ emitEvent: false });

      androidCtrl?.enable({ emitEvent: false });
      iosCtrl?.enable({ emitEvent: false });
    } else {
      websiteCtrl?.setValidators([Validators.required, Validators.maxLength(300)]);
      websiteCtrl?.enable({ emitEvent: false });

      androidCtrl?.clearValidators();
      iosCtrl?.clearValidators();
      androidCtrl?.setValue('', { emitEvent: false });
      iosCtrl?.setValue('', { emitEvent: false });
      androidCtrl?.disable({ emitEvent: false });
      iosCtrl?.disable({ emitEvent: false });
    }

    androidCtrl?.updateValueAndValidity({ emitEvent: false });
    iosCtrl?.updateValueAndValidity({ emitEvent: false });
    websiteCtrl?.updateValueAndValidity({ emitEvent: false });
  }

  private loadDepartments(): void {
    this.portalService.getDepartments().subscribe({
      next: (response) => {
        this.departments = response?.data || response || [];
        this.applyDepartmentSelection(this.portalForm.get('allDepartments')?.value);
      },
      error: (error) => {
        console.error('Error loading departments:', error);
        this.showSnack('PORTAL_FORM.MESSAGES.LOAD_DEPARTMENTS_ERROR');
      },
    });
  }

  private loadRoles(): void {
    this.portalService.getRoles().subscribe({
      next: (response) => {
        this.roles = response?.data || response || [];
        this.applyRoleSelection(this.portalForm.get('allRoles')?.value);
      },
      error: (error) => {
        console.error('Error loading roles:', error);
        this.showSnack('PORTAL_FORM.MESSAGES.LOAD_ROLES_ERROR');
      },
    });
  }

  private syncAssignmentControls(value: 'departments' | 'roles'): void {
    const departmentControl = this.portalForm.get('department');
    const roleControl = this.portalForm.get('role');

    if (value === 'departments') {
      roleControl?.setValue([], { emitEvent: false });
      this.portalForm.get('allRoles')?.setValue(false, { emitEvent: false });
      roleControl?.enable({ emitEvent: false });
      departmentControl?.enable({ emitEvent: false });
      this.applyRoleSelection(false);
      this.applyDepartmentSelection(this.portalForm.get('allDepartments')?.value);
    } else {
      departmentControl?.setValue([], { emitEvent: false });
      this.portalForm.get('allDepartments')?.setValue(false, { emitEvent: false });
      departmentControl?.enable({ emitEvent: false });
      roleControl?.enable({ emitEvent: false });
      this.applyDepartmentSelection(false);
      this.applyRoleSelection(this.portalForm.get('allRoles')?.value);
    }
  }

  private applyDepartmentSelection(checked: boolean): void {
    const deptControl = this.portalForm.get('department');
    if (!deptControl) {
      return;
    }

    if (this.selectedAssignment !== 'departments') {
      deptControl.disable({ emitEvent: false });
      deptControl.setValue([], { emitEvent: false });
      return;
    }

    if (checked) {
      const allIds = this.departments.map((dept) => dept.department_id);
      deptControl.setValue(allIds, { emitEvent: false });
      deptControl.disable({ emitEvent: false });
    } else {
      deptControl.enable({ emitEvent: false });
      if (!Array.isArray(deptControl.value)) {
        deptControl.setValue([], { emitEvent: false });
      }
    }
  }

  private applyRoleSelection(checked: boolean): void {
    const roleControl = this.portalForm.get('role');
    if (!roleControl) {
      return;
    }

    if (this.selectedAssignment !== 'roles') {
      roleControl.disable({ emitEvent: false });
      roleControl.setValue([], { emitEvent: false });
      return;
    }

    if (checked) {
      const allIds = this.roles.map((role) => role.user_role_id);
      roleControl.setValue(allIds, { emitEvent: false });
      roleControl.disable({ emitEvent: false });
    } else {
      roleControl.enable({ emitEvent: false });
      if (!Array.isArray(roleControl.value)) {
        roleControl.setValue([], { emitEvent: false });
      }
    }
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}