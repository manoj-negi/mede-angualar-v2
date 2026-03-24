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
import { IdeaCategoryService } from '../list-idea-category/idea-category.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  idea_category_id: number;
  idea_category_name: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-idea-category',
  standalone: true,
  templateUrl: './edit-idea-category.component.html',
  styleUrls: ['./edit-idea-category.component.scss'],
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
export class EditIdeaCategoryComponent implements OnInit {
  ideaCategoryForm: UntypedFormGroup;
  loading = false;
  submitting = false;

  constructor(
    public dialogRef: MatDialogRef<EditIdeaCategoryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private ideaCategoryService: IdeaCategoryService,
    private snackBar: MatSnackBar
  ) {
    this.ideaCategoryForm = this.createIdeaCategoryForm();
  }

  ngOnInit(): void {
    this.loadIdeaCategoryData();
  }

  private createIdeaCategoryForm(): UntypedFormGroup {
    return this.fb.group({
      idea_category_name: [this.data?.idea_category_name || '', [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadIdeaCategoryData(): void {
    if (!this.data?.idea_category_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    this.ideaCategoryForm.patchValue({
      idea_category_name: this.data.idea_category_name || '',
      is_active: this.data.is_active === 1,
    });
  }

  onSubmit(): void {
    if (this.ideaCategoryForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.ideaCategoryForm.value;

    const payload = {
      idea_category_name: formValue.idea_category_name,
      is_active: formValue.is_active ? 1 : 0,
    };

    this.ideaCategoryService.updateIdeaCategory(this.data.idea_category_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Idea category updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update idea category', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating idea category:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating idea category';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.ideaCategoryForm.controls).forEach((key) => {
      const control = this.ideaCategoryForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
