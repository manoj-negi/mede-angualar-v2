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
import { ProfileService } from '../profile.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  certification_id: number;
  certification_name: string;
  certification_description: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-certification',
  standalone: true,
  templateUrl: './edit-certification.component.html',
  styleUrls: ['./edit-certification.component.scss'],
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
export class EditCertificationComponent implements OnInit {
  certificationForm: UntypedFormGroup;
  loading = false;
  submitting = false;

  constructor(
    public dialogRef: MatDialogRef<EditCertificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {
    this.certificationForm = this.createCertificationForm();
  }

  ngOnInit(): void {
    this.loadCertificationData();
  }

  private createCertificationForm(): UntypedFormGroup {
    // Map from model field names (certification_name) to form field names (certificate_name for API)
    const name = this.data?.certification_name || '';
    const description = this.data?.certification_description || '';
    
    return this.fb.group({
      certificate_name: [name, [Validators.required]],
      certificate_description: [description, [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadCertificationData(): void {
    if (!this.data?.certification_id || this.data.certification_id === 0) {
      console.error('Invalid certification_id:', this.data?.certification_id);
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    // Map from model field names (certification_name) to form field names (certificate_name for API)
    this.certificationForm.patchValue({
      certificate_name: this.data.certification_name || '',
      certificate_description: this.data.certification_description || '',
      is_active: this.data.is_active === 1,
    });
    
    console.log('Loaded certification data:', {
      id: this.data.certification_id,
      name: this.data.certification_name,
      description: this.data.certification_description,
      is_active: this.data.is_active
    });
  }

  onSubmit(): void {
    if (this.certificationForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.certificationForm.value;

    const certificationId = this.data.certification_id;
    if (!certificationId || certificationId === 0) {
      console.error('Invalid certification_id:', certificationId);
      this.snackBar.open('Invalid certification ID', 'Close', { duration: 3000 });
      this.submitting = false;
      return;
    }

    const payload = {
      certificate_name: formValue.certificate_name,
      certificate_description: formValue.certificate_description,
      is_active: formValue.is_active ? 1 : 0,
    };

    console.log('Updating certification with ID:', certificationId, 'Payload:', payload);

    this.profileService.updateCertification(certificationId, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Certification updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update certification', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating certification:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating certification';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.certificationForm.controls).forEach((key) => {
      const control = this.certificationForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

