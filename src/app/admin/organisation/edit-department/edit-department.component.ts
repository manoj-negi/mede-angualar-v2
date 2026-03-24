import { Component, OnInit, Inject } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogContent,
  MatDialogClose,
  MatDialogTitle,
  MatDialogActions,
} from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrganisationService } from '../list-organisation/organisation.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  department_id: number;
  department_name: string;
  department_description: string;
  business_unit_id: number;
  business_unit_name?: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-department',
  standalone: true,
  templateUrl: './edit-department.component.html',
  styleUrls: ['./edit-department.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDialogContent,
    MatDialogClose,
    MatDialogTitle,
    MatDialogActions,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
    MatSelectModule,
    TranslateModule,
  ],
})
export class EditDepartmentComponent implements OnInit {
  departmentForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  businessUnits: Array<{ business_unit_id: number; business_unit_name: string }> = [];

  constructor(
    public dialogRef: MatDialogRef<EditDepartmentComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private organisationService: OrganisationService,
    private snackBar: MatSnackBar
  ) {
    this.departmentForm = this.createDepartmentForm();
  }

  ngOnInit(): void {
    this.loadBusinessUnits();
    this.loadDepartmentData();
  }

  private createDepartmentForm(): UntypedFormGroup {
    const form = this.fb.group({
      department_name: [this.data?.department_name || '', [Validators.required]],
      department_description: [this.data?.department_description || this.data?.department_name || '', [Validators.required]],
      business_unit_id: [this.data?.business_unit_id || null, [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });

    // Sync description with name when name changes
    form.get('department_name')?.valueChanges.subscribe((name) => {
      if (name) {
        form.patchValue({ department_description: name }, { emitEvent: false });
      }
    });

    return form;
  }

  loadBusinessUnits(): void {
    this.organisationService.getBusinessUnits().subscribe({
      next: (res) => {
        if (res.status_code === 200) {
          this.businessUnits = res.data.map((b: any) => ({
            business_unit_id: b.business_unit_id,
            business_unit_name: b.business_unit_name,
          }));
        }
      },
      error: (err) => {
        console.error('Error loading business units:', err);
      },
    });
  }

  loadDepartmentData(): void {
    if (!this.data?.department_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    this.departmentForm.patchValue({
      department_name: this.data.department_name || '',
      department_description: this.data.department_name || this.data.department_description || '',
      business_unit_id: this.data.business_unit_id || null,
      is_active: this.data.is_active === 1,
    });
  }

  onSubmit(): void {
    if (this.departmentForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.departmentForm.value;

    const payload = {
      department_name: formValue.department_name,
      department_description: formValue.department_description,
      business_unit_id: formValue.business_unit_id,
      is_active: formValue.is_active ? 1 : 0,
    };

    this.organisationService.updateDepartment(this.data.department_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Department updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update department', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating department:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating department';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.departmentForm.controls).forEach((key) => {
      const control = this.departmentForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

