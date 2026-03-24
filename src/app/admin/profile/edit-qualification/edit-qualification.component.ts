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
  qualification_id: number;
  qualification_name: string;
  qualification_description: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-qualification',
  standalone: true,
  templateUrl: './edit-qualification.component.html',
  styleUrls: ['./edit-qualification.component.scss'],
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
export class EditQualificationComponent implements OnInit {
  qualificationForm: UntypedFormGroup;
  loading = false;
  submitting = false;

  constructor(
    public dialogRef: MatDialogRef<EditQualificationComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {
    this.qualificationForm = this.createQualificationForm();
  }

  ngOnInit(): void {
    this.loadQualificationData();
  }

  private createQualificationForm(): UntypedFormGroup {
    return this.fb.group({
      qualification_name: [this.data?.qualification_name || '', [Validators.required]],
      qualification_description: [this.data?.qualification_description || '', [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadQualificationData(): void {
    if (!this.data?.qualification_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    this.qualificationForm.patchValue({
      qualification_name: this.data.qualification_name || '',
      qualification_description: this.data.qualification_description || '',
      is_active: this.data.is_active === 1,
    });
  }

  onSubmit(): void {
    if (this.qualificationForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.qualificationForm.value;

    const payload = {
      qualification_name: formValue.qualification_name,
      qualification_description: formValue.qualification_description,
      is_active: formValue.is_active ? 1 : 0,
    };

    this.profileService.updateQualification(this.data.qualification_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Qualification updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update qualification', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating qualification:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating qualification';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.qualificationForm.controls).forEach((key) => {
      const control = this.qualificationForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

