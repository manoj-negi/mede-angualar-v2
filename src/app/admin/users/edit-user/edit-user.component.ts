import { Component, OnInit } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsersService } from '../list-users/users.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-user',
  standalone: true,
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    BreadcrumbComponent,
    TranslateModule,
  ],
})
export class EditUserComponent implements OnInit {
  userForm: UntypedFormGroup;
  userId: number | null = null;
  businessUnits: any[] = [];
  departments: any[] = [];
  roles: any[] = [];
  countries: any[] = [];
  filteredDepartments: any[] = [];
  isLoading = false;
  isLoadingData = true;

  breadscrums: any[] = [];

  get editUserBreadcrumbLink(): string {
    const id = this.userId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/users/edit-user/${id}` : '/admin/users/edit-user';
  }

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private usersService: UsersService,
    private translate: TranslateService
  ) {
    this.breadscrums = [
      {
        title: this.translate.instant('USERS_FORM.EDIT.BREADCRUMB.TITLE'),
        items: [this.translate.instant('USERS_PAGE.TITLE')],
        active: this.translate.instant('USERS_FORM.EDIT.BREADCRUMB.ACTIVE'),
      },
    ];
    this.userForm = this.createUserForm();
  }

  ngOnInit(): void {
    // Get user ID from route
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.userId = parseInt(idParam, 10);
    }

    // Load dropdown data
    this.loadBusinessUnits();
    this.loadRoles();
    this.loadCountries();
    this.loadDepartments();

    // Load user data if ID is available
    if (this.userId) {
      this.loadUserData();
    } else {
      this.snackBar.open(
        this.translate.instant('USERS_FORM.MESSAGES.INVALID_USER_ID'),
        this.translate.instant('COMMON.CLOSE'),
        { duration: 3000 }
      );
      this.router.navigate(['/admin/users/list']);
    }

    // Filter departments when business unit changes
    this.userForm.get('business_unit_id')?.valueChanges.subscribe((businessUnitId: number) => {
      this.filterDepartmentsByBusinessUnit(businessUnitId);
    });
  }

  private createUserForm(): UntypedFormGroup {
    return this.fb.group({
      user_first_name: ['', [Validators.required]],
      user_last_name: ['', [Validators.required]],
      business_unit_id: ['', [Validators.required]],
      department_id: ['', [Validators.required]],
      user_role_id: ['', [Validators.required]],
      country_id: ['', [Validators.required]],
      company_id: [2],
      is_active: [1],
      user_id: [null],
    });
  }

  // Convert is_active toggle value (boolean) to number
  onActiveToggleChange(event: any): void {
    const newValue = event.checked ? 1 : 0;
    this.userForm.patchValue({
      is_active: newValue
    }, { emitEvent: false });
  }

  loadUserData(): void {
    if (!this.userId) {
      return;
    }

    this.isLoadingData = true;
    this.usersService.getUserById(this.userId).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          const userData = response.data;
          
          // Populate form with user data
          const isActive = userData.is_active !== undefined ? userData.is_active : 1;
          this.userForm.patchValue({
            user_first_name: userData.user_first_name || userData.first_name || '',
            user_last_name: userData.user_last_name || userData.last_name || '',
            business_unit_id: userData.business_unit_id || userData.bu_id || '',
            department_id: userData.department_id || userData.dept_id || '',
            user_role_id: userData.user_role_id || userData.role_id || '',
            country_id: userData.country_id || '',
            company_id: userData.company_id || 2,
            is_active: isActive,
            user_id: this.userId,
          });

          // Filter departments based on selected business unit
          if (userData.business_unit_id || userData.bu_id) {
            this.filterDepartmentsByBusinessUnit(userData.business_unit_id || userData.bu_id);
          }
        } else {
          this.snackBar.open(
            this.translate.instant('USERS_FORM.MESSAGES.LOAD_USER_ERROR'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          this.router.navigate(['/admin/users/list']);
        }
        this.isLoadingData = false;
      },
      error: (err) => {
        console.error('Error loading user data:', err);
        this.snackBar.open(
          this.translate.instant('USERS_FORM.MESSAGES.LOAD_USER_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
        this.isLoadingData = false;
        this.router.navigate(['/admin/users/list']);
      },
    });
  }

  loadBusinessUnits(): void {
    this.usersService.getBusinessUnits().subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          this.businessUnits = response.data;
        }
      },
      error: (err) => {
        console.error('Error loading business units:', err);
        this.snackBar.open(
          this.translate.instant('USERS_FORM.MESSAGES.LOAD_BUSINESS_UNITS_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
      },
    });
  }

  loadDepartments(): void {
    this.usersService.getDepartments().subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          this.departments = response.data;
          // Filter departments if business unit is already selected
          const businessUnitId = this.userForm.get('business_unit_id')?.value;
          if (businessUnitId) {
            this.filterDepartmentsByBusinessUnit(businessUnitId);
          }
        }
      },
      error: (err) => {
        console.error('Error loading departments:', err);
        this.snackBar.open(
          this.translate.instant('USERS_FORM.MESSAGES.LOAD_DEPARTMENTS_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
      },
    });
  }

  filterDepartmentsByBusinessUnit(businessUnitId: number): void {
    if (businessUnitId) {
      this.filteredDepartments = this.departments.filter(
        (dept) => dept.business_unit_id === businessUnitId
      );
      // Reset department selection if current selection is not in filtered list
      const currentDeptId = this.userForm.get('department_id')?.value;
      if (currentDeptId && !this.filteredDepartments.find(d => d.department_id === currentDeptId)) {
        this.userForm.get('department_id')?.setValue('');
      }
    } else {
      this.filteredDepartments = [];
      this.userForm.get('department_id')?.setValue('');
    }
  }

  loadRoles(): void {
    this.usersService.getRoles().subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          this.roles = response.data;
        }
      },
      error: (err) => {
        console.error('Error loading roles:', err);
        this.snackBar.open(
          this.translate.instant('USERS_FORM.MESSAGES.LOAD_ROLES_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
      },
    });
  }

  loadCountries(): void {
    this.usersService.getCountries().subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          this.countries = response.data;
        }
      },
      error: (err) => {
        console.error('Error loading countries:', err);
        this.snackBar.open(
          this.translate.instant('USERS_FORM.MESSAGES.LOAD_COUNTRIES_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
      },
    });
  }

  onSubmit(): void {
    if (this.userForm.valid && this.userId) {
      this.isLoading = true;
      const formValue = this.userForm.getRawValue();
      
      const payload = {
        user_first_name: formValue.user_first_name,
        user_last_name: formValue.user_last_name,
        business_unit_id: formValue.business_unit_id,
        department_id: formValue.department_id,
        country_id: formValue.country_id,
        company_id: formValue.company_id,
        is_active: formValue.is_active,
        user_id: this.userId,
        user_role_id: formValue.user_role_id,
      };

      console.log('Updating user data:', payload);

      this.usersService.updateUser(this.userId, payload).subscribe({
        next: (response) => {
          console.log('User update response:', response);
          this.isLoading = false;
          this.snackBar.open(
            this.translate.instant('USERS_FORM.MESSAGES.UPDATE_SUCCESS'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          this.router.navigate(['/admin/users/list']);
        },
        error: (err) => {
          console.error('Error updating user:', err);
          this.isLoading = false;
          this.snackBar.open(
            err?.error?.message || this.translate.instant('USERS_FORM.MESSAGES.UPDATE_ERROR'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
        },
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.userForm.controls).forEach((key) => {
        this.userForm.get(key)?.markAsTouched();
      });
      this.snackBar.open(
        this.translate.instant('USERS_FORM.MESSAGES.FORM_INVALID'),
        this.translate.instant('COMMON.CLOSE'),
        { duration: 3000 }
      );
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/users/list']);
  }

  getErrorMessage(controlName: string): string {
    const control = this.userForm.get(controlName);
    if (control?.hasError('required')) {
      return this.translate.instant('USERS_FORM.MESSAGES.FIELD_REQUIRED', { field: this.getFieldLabel(controlName) });
    }
    return '';
  }

  private getFieldLabel(controlName: string): string {
    const labels: { [key: string]: string } = {
      user_first_name: this.translate.instant('USERS_FORM.FIELDS.FIRST_NAME'),
      user_last_name: this.translate.instant('USERS_FORM.FIELDS.LAST_NAME'),
      business_unit_id: this.translate.instant('USERS_FORM.FIELDS.BUSINESS_UNIT'),
      department_id: this.translate.instant('USERS_FORM.FIELDS.DEPARTMENT'),
      user_role_id: this.translate.instant('USERS_FORM.FIELDS.ROLE'),
      country_id: this.translate.instant('USERS_FORM.FIELDS.COUNTRY'),
    };
    return labels[controlName] || controlName;
  }
}

