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
  expertise_id: number;
  expertise_name: string;
  expertise_description: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-expertise',
  standalone: true,
  templateUrl: './edit-expertise.component.html',
  styleUrls: ['./edit-expertise.component.scss'],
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
export class EditExpertiseComponent implements OnInit {
  expertiseForm: UntypedFormGroup;
  loading = false;
  submitting = false;

  constructor(
    public dialogRef: MatDialogRef<EditExpertiseComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {
    this.expertiseForm = this.createExpertiseForm();
  }

  ngOnInit(): void {
    this.loadExpertiseData();
  }

  private createExpertiseForm(): UntypedFormGroup {
    return this.fb.group({
      expertise_name: [this.data?.expertise_name || '', [Validators.required]],
      expertise_description: [this.data?.expertise_description || '', [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadExpertiseData(): void {
    if (!this.data?.expertise_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    this.expertiseForm.patchValue({
      expertise_name: this.data.expertise_name || '',
      expertise_description: this.data.expertise_description || '',
      is_active: this.data.is_active === 1,
    });
  }

  onSubmit(): void {
    if (this.expertiseForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.expertiseForm.value;

    const payload = {
      expertise_name: formValue.expertise_name,
      expertise_description: formValue.expertise_description,
      is_active: formValue.is_active ? 1 : 0,
    };

    this.profileService.updateExpertise(this.data.expertise_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Expertise updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update expertise', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating expertise:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating expertise';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.expertiseForm.controls).forEach((key) => {
      const control = this.expertiseForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

