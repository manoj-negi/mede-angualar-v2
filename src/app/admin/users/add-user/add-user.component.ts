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
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsersService } from '../list-users/users.service';
import { UserSuccessDialogComponent } from './user-success-dialog/user-success-dialog.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-user',
  standalone: true,
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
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
    MatDialogModule,
    BreadcrumbComponent,
    TranslateModule,
  ],
})
export class AddUserComponent implements OnInit {
  userForm: UntypedFormGroup;
  businessUnits: any[] = [];
  departments: any[] = [];
  roles: any[] = [];
  countries: any[] = [];
  filteredDepartments: any[] = [];
  isLoading = false;

  breadscrums: any[] = [];

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private usersService: UsersService,
    private dialog: MatDialog,
    private translate: TranslateService
  ) {
    this.breadscrums = [
      {
        title: this.translate.instant('USERS_FORM.ADD.BREADCRUMB.TITLE'),
        items: [this.translate.instant('USERS_PAGE.TITLE')],
        active: this.translate.instant('USERS_FORM.ADD.BREADCRUMB.ACTIVE'),
        itemLinks: ['/admin/users/list'],
        activeItemLink: '/admin/users/add-user',
      },
    ];
    this.userForm = this.createUserForm();
  }

  ngOnInit(): void {
    this.loadBusinessUnits();
    this.loadRoles();
    this.loadCountries();
    this.loadDepartments();
    
    // Filter departments when business unit changes
    this.userForm.get('business_unit_id')?.valueChanges.subscribe((businessUnitId: number) => {
      this.filterDepartmentsByBusinessUnit(businessUnitId);
    });
  }

  private createUserForm(): UntypedFormGroup {
    return this.fb.group({
      user_email_id: ['', [Validators.required, Validators.email]],
      user_first_name: ['', [Validators.required]],
      user_last_name: ['', [Validators.required]],
      business_unit_id: ['', [Validators.required]],
      department_id: ['', [Validators.required]],
      user_role_id: ['', [Validators.required]],
      country_id: ['', [Validators.required]],
      company_id: [2], // Default company_id, can be made configurable
      is_active: [1],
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
          this.filterDepartmentsByBusinessUnit(this.userForm.get('business_unit_id')?.value);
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
          // Set default to Netherlands if available
          const netherlands = this.countries.find(
            (country) =>
              country.country_name?.toLowerCase().includes('netherlands') ||
              country.name?.toLowerCase().includes('netherlands')
          );
          if (netherlands) {
            this.userForm.get('country_id')?.setValue(netherlands.country_id || netherlands.id);
          }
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
    if (this.userForm.valid) {
      this.isLoading = true;
      const formValue = this.userForm.getRawValue();
      
      const payload = {
        user_email_id: formValue.user_email_id,
        user_first_name: formValue.user_first_name,
        user_last_name: formValue.user_last_name,
        business_unit_id: formValue.business_unit_id,
        department_id: formValue.department_id,
        country_id: formValue.country_id,
        company_id: formValue.company_id,
        is_active: formValue.is_active,
        user_role_id: formValue.user_role_id,
      };

      console.log('Submitting user data:', payload);

      this.usersService.createUser(payload).subscribe({
        next: (response) => {
          console.log('User creation response:', response);
          this.isLoading = false;
          
          // Open success dialog
          const dialogRef = this.dialog.open(UserSuccessDialogComponent, {
            width: '400px',
            disableClose: true,
          });

          dialogRef.afterClosed().subscribe(() => {
            this.router.navigate(['/admin/users/list']);
          });
        },
        error: (err) => {
          console.error('Error creating user:', err);
          this.isLoading = false;
          this.snackBar.open(
            err?.error?.message || this.translate.instant('USERS_FORM.MESSAGES.CREATE_ERROR'),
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
    if (control?.hasError('email')) {
      return this.translate.instant('USERS_FORM.MESSAGES.INVALID_EMAIL');
    }
    return '';
  }

  private getFieldLabel(controlName: string): string {
    const labels: { [key: string]: string } = {
      user_email_id: this.translate.instant('USERS_FORM.FIELDS.EMAIL_ADDRESS'),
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

