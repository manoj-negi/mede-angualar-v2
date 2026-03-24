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
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  business_unit_id: number;
  business_unit_name: string;
  business_unit_description: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-business-unit',
  standalone: true,
  templateUrl: './edit-business-unit.component.html',
  styleUrls: ['./edit-business-unit.component.scss'],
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
    TranslateModule,
  ],
})
export class EditBusinessUnitComponent implements OnInit {
  businessUnitForm: UntypedFormGroup;
  loading = false;
  submitting = false;

  constructor(
    public dialogRef: MatDialogRef<EditBusinessUnitComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private organisationService: OrganisationService,
    private snackBar: MatSnackBar
  ) {
    this.businessUnitForm = this.createBusinessUnitForm();
  }

  ngOnInit(): void {
    this.loadBusinessUnitData();
  }

  private createBusinessUnitForm(): UntypedFormGroup {
    const form = this.fb.group({
      business_unit_name: [this.data?.business_unit_name || '', [Validators.required]],
      business_unit_description: [this.data?.business_unit_description || this.data?.business_unit_name || '', [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });

    // Sync description with name when name changes
    form.get('business_unit_name')?.valueChanges.subscribe((name) => {
      if (name) {
        form.patchValue({ business_unit_description: name }, { emitEvent: false });
      }
    });

    return form;
  }

  loadBusinessUnitData(): void {
    if (!this.data?.business_unit_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    // Optionally, we can fetch fresh data from API if needed
    this.loading = false;
    this.businessUnitForm.patchValue({
      business_unit_name: this.data.business_unit_name || '',
      business_unit_description: this.data.business_unit_name || this.data.business_unit_description || '',
      is_active: this.data.is_active === 1,
    });
  }

  onSubmit(): void {
    if (this.businessUnitForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.businessUnitForm.value;

    const payload = {
      business_unit_name: formValue.business_unit_name,
      business_unit_description: formValue.business_unit_description,
      is_active: formValue.is_active ? 1 : 0,
    };

    this.organisationService.updateBusinessUnit(this.data.business_unit_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Business unit updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update business unit', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating business unit:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating business unit';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.businessUnitForm.controls).forEach((key) => {
      const control = this.businessUnitForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

