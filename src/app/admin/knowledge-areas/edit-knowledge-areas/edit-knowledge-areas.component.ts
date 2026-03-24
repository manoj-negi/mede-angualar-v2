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
import { KnowledgeAreasService } from '../list-knowledge-areas/knowledge-areas.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  knowledge_area_id: number;
  knowledge_area_name: string;
  knowledge_area_description: string;
  knowledge_area_banner_icon: string;
  is_active: number;
  is_locked: number;
  sort_order: number;
}

@Component({
  selector: 'app-edit-knowledge-areas',
  standalone: true,
  templateUrl: './edit-knowledge-areas.component.html',
  styleUrls: ['./edit-knowledge-areas.component.scss'],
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
export class EditKnowledgeAreasComponent implements OnInit {
  knowledgeAreaForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  selectedImage: string | null = null;
  imageUrl: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<EditKnowledgeAreasComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private knowledgeAreasService: KnowledgeAreasService,
    private snackBar: MatSnackBar
  ) {
    this.knowledgeAreaForm = this.createKnowledgeAreaForm();
  }

  ngOnInit(): void {
    this.loadKnowledgeAreaData();
  }

  private createKnowledgeAreaForm(): UntypedFormGroup {
    return this.fb.group({
      knowledge_area_name: [this.data?.knowledge_area_name || '', [Validators.required]],
      knowledge_area_description: [this.data?.knowledge_area_description || '', [Validators.required]],
      knowledge_area_banner_icon: [this.data?.knowledge_area_banner_icon || ''],
      sort_order: [this.data?.sort_order || 1, [Validators.required, Validators.min(1)]],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
      is_locked: [this.data?.is_locked !== undefined ? (this.data.is_locked === 0) : false, [Validators.required]],
    });
  }

  loadKnowledgeAreaData(): void {
    if (!this.data?.knowledge_area_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    this.knowledgeAreaForm.patchValue({
      knowledge_area_name: this.data.knowledge_area_name || '',
      knowledge_area_description: this.data.knowledge_area_description || '',
      knowledge_area_banner_icon: this.data.knowledge_area_banner_icon || '',
      sort_order: this.data.sort_order || 1,
      is_active: this.data.is_active === 1,
      is_locked: this.data.is_locked === 0, // true when unlocked (is_locked = 0), false when locked (is_locked = 1)
    });

    // Set image preview if banner icon exists
    if (this.data.knowledge_area_banner_icon) {
      this.selectedImage = this.data.knowledge_area_banner_icon;
      this.imageUrl = this.getFullImageUrl(this.data.knowledge_area_banner_icon);
    }
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = (e: any) => {
      this.imageUrl = e.target.result;
    };
    reader.readAsDataURL(file);

    // Upload image
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);

    this.knowledgeAreasService.uploadImage(formData).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          const imageName = response.data.name || '';
          if (imageName) {
            this.knowledgeAreaForm.patchValue({ knowledge_area_banner_icon: imageName });
            this.selectedImage = imageName;
            this.imageUrl = response.data.url || this.getFullImageUrl(imageName);
            if (input) {
              input.value = '';
            }
            this.snackBar.open('Image uploaded successfully', 'Close', { duration: 2000 });
          }
        } else {
          this.snackBar.open('Failed to upload image', 'Close', { duration: 3000 });
        }
      },
      error: (err) => {
        console.error('Error uploading image:', err);
        this.snackBar.open('Error uploading image', 'Close', { duration: 3000 });
      },
    });
  }

  getFullImageUrl(filename: string): string {
    if (!filename) return '';
    if (filename.startsWith('http')) return filename;
    return `https://emplex.s3.eu-west-2.amazonaws.com/beta/knowledge_area_n_categories/${filename}`;
  }

  removeImage(): void {
    this.imageUrl = null;
    this.selectedImage = null;
    this.knowledgeAreaForm.patchValue({ knowledge_area_banner_icon: '' });
  }

  onSubmit(): void {
    if (this.knowledgeAreaForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.knowledgeAreaForm.value;

    const payload = {
      knowledge_area_name: formValue.knowledge_area_name,
      knowledge_area_description: formValue.knowledge_area_description,
      knowledge_area_banner_icon: formValue.knowledge_area_banner_icon || '',
      is_active: formValue.is_active ? 1 : 0,
      is_locked: formValue.is_locked ? 0 : 1,
      sort_order: formValue.sort_order || 1,
    };

    this.knowledgeAreasService.updateKnowledgeArea(this.data.knowledge_area_id, payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Knowledge area updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update knowledge area', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating knowledge area:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating knowledge area';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.knowledgeAreaForm.controls).forEach((key) => {
      const control = this.knowledgeAreaForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
