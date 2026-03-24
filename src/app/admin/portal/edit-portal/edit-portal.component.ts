import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { take } from 'rxjs/operators';
import { PortalService } from '../portal.service';
import { Portal } from '../portal.model';
import { PortalDataService } from '../portal-data.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-portal',
  templateUrl: './edit-portal.component.html',
  styleUrls: ['./edit-portal.component.scss'],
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
    MatSnackBarModule,
    MatProgressSpinnerModule,
    BreadcrumbComponent,
    TranslateModule,
  ],
})
export class EditPortalComponent implements OnInit {
  portalForm: FormGroup;
  selectedImage: string | null = null;
  departments: any[] = [];
  roles: any[] = [];
  selectedAssignment: 'departments' | 'roles' = 'departments';
  portalId: number | null = null;
  isLoading = true;
  private isInitializing = false;

  breadscrums = [
    {
      title: 'PORTAL_FORM.BREADCRUMB.ROOT',
      items: ['PORTAL_FORM.BREADCRUMB.HOME'],
      active: 'PORTAL_FORM.BREADCRUMB.EDIT_ACTIVE',
    },
  ];

  get editPortalBreadcrumbLink(): string {
    const id = this.portalId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/portal/edit-portal/${id}` : '/admin/portal/edit-portal';
  }

  constructor(
    private fb: FormBuilder,
    private portalService: PortalService,
    private portalDataService: PortalDataService,
    private snackBar: MatSnackBar,
    private router: Router,
    private route: ActivatedRoute,
    private translate: TranslateService
  ) {
    this.portalForm = this.buildForm();
  }

  ngOnInit(): void {
    this.setupFormSubscriptions();
    this.initializeData();
  }

  onSubmit(): void {
    if (!this.portalForm.valid || this.portalId === null) {
      this.portalForm.markAllAsTouched();
      this.showSnack('PORTAL_FORM.MESSAGES.FORM_INVALID');
      return;
    }

    const formValue = this.portalForm.getRawValue();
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

    this.portalService.updatePortal(this.portalId, payload).subscribe({
      next: () => {
        this.showSnack('PORTAL_FORM.MESSAGES.UPDATE_SUCCESS');
        this.router.navigate(['/admin/portal/list']);
      },
      error: (error) => {
        console.error('Error updating portal:', error);
        this.showSnack('PORTAL_FORM.MESSAGES.UPDATE_ERROR', { error: error?.error?.message });
      },
    });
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

  private buildForm(): FormGroup {
    return this.fb.group({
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

  private initializeData(): void {
    const loadData = Promise.all([this.loadDepartments(), this.loadRoles()]);
    loadData
      .then(() => {
        this.portalId = Number(this.route.snapshot.paramMap.get('id'));
        if (Number.isNaN(this.portalId)) {
          this.router.navigate(['/admin/portal/list']);
          return;
        }

        this.portalDataService.currentPortal.pipe(take(1)).subscribe((portal) => {
          if (portal && portal.portal_id === this.portalId) {
            this.populatePortal(portal);
            this.isLoading = false;
          } else {
            this.fetchPortalFromApi(this.portalId!);
          }
        });
      })
      .catch(() => {
        this.isLoading = false;
        this.showSnack('PORTAL_FORM.MESSAGES.LOAD_REFERENCE_ERROR');
      });
  }

  private fetchPortalFromApi(id: number): void {
    this.portalService.getPortalById(id).subscribe({
      next: (portal) => {
        if (portal) {
          this.populatePortal(portal);
        } else {
          this.showSnack('PORTAL_FORM.MESSAGES.NOT_FOUND');
          this.router.navigate(['/admin/portal/list']);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading portal:', error);
        this.isLoading = false;
        this.showSnack('PORTAL_FORM.MESSAGES.LOAD_DETAIL_ERROR');
        this.router.navigate(['/admin/portal/list']);
      },
    });
  }

  private populatePortal(portal: Portal): void {
    this.isInitializing = true;
    this.selectedImage = portal.portal_icon || null;

    const allStaff = portal.is_company_specific === 0;
    const portalType = portal.portal_type === 1 ? 'website' : 'app';

    const departmentIds =
      portal.company_portal_departments?.map((d: any) =>
        typeof d === 'object' && d !== null ? d.department_id : d
      ) || [];

    const roleIds =
      portal.company_portal_user_roles?.map((r: any) =>
        typeof r === 'object' && r !== null ? r.user_role_id : r
      ) || [];

    let assignBy: 'departments' | 'roles' = 'departments';
    if (!allStaff) {
      if (departmentIds.length > 0) {
        assignBy = 'departments';
      } else if (roleIds.length > 0) {
        assignBy = 'roles';
      }
    }

    const allDepartments = !allStaff && assignBy === 'departments' && departmentIds.length === 0;
    const allRoles = !allStaff && assignBy === 'roles' && roleIds.length === 0;

    this.portalForm.patchValue(
      {
        portalTitle: portal.portal_name || '',
        portalDescription: portal.portal_description || '',
        portalType,
        androidLink: portal.android_bundle || '',
        iosLink: portal.ios_bundle || '',
        websiteLink: portal.website_link || '',
        assignBy,
        allDepartments,
        department: departmentIds,
        allRoles,
        role: roleIds,
        allStaff,
        isActive: portal.is_active === 1,
      },
      { emitEvent: false }
    );

    this.selectedAssignment = assignBy;
    this.updateLinkValidators(portalType);
    this.syncAssignmentControls(assignBy, true);
    this.setDepartmentControls(departmentIds, allDepartments);
    this.setRoleControls(roleIds, allRoles);

    this.isInitializing = false;
    this.portalForm.markAsPristine();
  }

  private setupFormSubscriptions(): void {
    this.portalForm
      .get('portalType')
      ?.valueChanges.subscribe((value: string) => this.updateLinkValidators(value));

    this.portalForm.get('assignBy')?.valueChanges.subscribe((value: 'departments' | 'roles') => {
      this.selectedAssignment = value;
      if (this.isInitializing) {
        return;
      }
      this.syncAssignmentControls(value);
    });

    this.portalForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      if (this.isInitializing) {
        return;
      }
      this.applyDepartmentSelection(checked);
    });

    this.portalForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      if (this.isInitializing) {
        return;
      }
      this.applyRoleSelection(checked);
    });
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

  private loadDepartments(): Promise<void> {
    return new Promise((resolve) => {
      this.portalService.getDepartments().subscribe({
        next: (response) => {
          this.departments = response?.data || response || [];
          resolve();
        },
        error: (error) => {
          console.error('Error loading departments:', error);
          this.showSnack('PORTAL_FORM.MESSAGES.LOAD_DEPARTMENTS_ERROR');
          resolve();
        },
      });
    });
  }

  private loadRoles(): Promise<void> {
    return new Promise((resolve) => {
      this.portalService.getRoles().subscribe({
        next: (response) => {
          this.roles = response?.data || response || [];
          resolve();
        },
        error: (error) => {
          console.error('Error loading roles:', error);
          this.showSnack('PORTAL_FORM.MESSAGES.LOAD_ROLES_ERROR');
          resolve();
        },
      });
    });
  }

  private syncAssignmentControls(value: 'departments' | 'roles', skipReset = false): void {
    if (value === 'departments') {
      this.portalForm.get('role')?.disable({ emitEvent: false });
      if (!skipReset) {
        this.portalForm.get('role')?.setValue([], { emitEvent: false });
        this.portalForm.get('allRoles')?.setValue(false, { emitEvent: false });
      }
      this.portalForm.get('department')?.enable({ emitEvent: false });
    } else {
      this.portalForm.get('department')?.disable({ emitEvent: false });
      if (!skipReset) {
        this.portalForm.get('department')?.setValue([], { emitEvent: false });
        this.portalForm.get('allDepartments')?.setValue(false, { emitEvent: false });
      }
      this.portalForm.get('role')?.enable({ emitEvent: false });
    }
  }

  private setDepartmentControls(ids: number[], treatAsAll: boolean): void {
    const deptControl = this.portalForm.get('department');
    if (!deptControl) {
      return;
    }

    if (this.selectedAssignment !== 'departments') {
      deptControl.disable({ emitEvent: false });
      deptControl.setValue([], { emitEvent: false });
      return;
    }

    if (treatAsAll) {
      const allIds = this.departments.map((dept) => dept.department_id);
      deptControl.setValue(allIds, { emitEvent: false });
      deptControl.disable({ emitEvent: false });
    } else {
      deptControl.enable({ emitEvent: false });
      deptControl.setValue(ids, { emitEvent: false });
    }
  }

  private setRoleControls(ids: number[], treatAsAll: boolean): void {
    const roleControl = this.portalForm.get('role');
    if (!roleControl) {
      return;
    }

    if (this.selectedAssignment !== 'roles') {
      roleControl.disable({ emitEvent: false });
      roleControl.setValue([], { emitEvent: false });
      return;
    }

    if (treatAsAll) {
      const allIds = this.roles.map((role) => role.user_role_id);
      roleControl.setValue(allIds, { emitEvent: false });
      roleControl.disable({ emitEvent: false });
    } else {
      roleControl.enable({ emitEvent: false });
      roleControl.setValue(ids, { emitEvent: false });
    }
  }

  private applyDepartmentSelection(checked: boolean): void {
    this.setDepartmentControls([], checked);
  }

  private applyRoleSelection(checked: boolean): void {
    this.setRoleControls([], checked);
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}
