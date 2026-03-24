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
import { TagsService } from '../tags.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  document_tag_id: number;
  document_tag_name: string;
  document_tag_image: string;
  is_active: number;
}

@Component({
  selector: 'app-edit-tags',
  standalone: true,
  templateUrl: './edit-tags.component.html',
  styleUrls: ['./edit-tags.component.scss'],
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
export class EditTagsComponent implements OnInit {
  tagForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  selectedImage: string | null = null;
  imageUrl: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<EditTagsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private tagsService: TagsService,
    private snackBar: MatSnackBar
  ) {
    this.tagForm = this.createTagForm();
  }

  ngOnInit(): void {
    this.loadTagData();
  }

  private createTagForm(): UntypedFormGroup {
    // Extract filename from URL if it's a full URL
    const initialImageValue = this.data?.document_tag_image || '';
    const initialImageFilename = initialImageValue.startsWith('http') 
      ? this.extractFilename(initialImageValue) 
      : initialImageValue;
    
    return this.fb.group({
      document_tag_name: [this.data?.document_tag_name || '', [Validators.required]],
      document_tag_image: [initialImageFilename],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadTagData(): void {
    if (!this.data?.document_tag_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    
    // Extract filename from URL if it's a full URL, otherwise use as-is
    const imageValue = this.data.document_tag_image || '';
    const imageFilename = this.extractFilename(imageValue);
    
    this.tagForm.patchValue({
      document_tag_name: this.data.document_tag_name || '',
      document_tag_image: imageFilename,
      is_active: this.data.is_active === 1,
    });

    // Set image preview if tag image exists
    if (imageValue) {
      this.selectedImage = imageFilename;
      this.imageUrl = this.getFullImageUrl(imageFilename);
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

    this.tagsService.uploadImage(formData).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          const imageName = response.data.name || '';
          if (imageName) {
            this.tagForm.patchValue({ document_tag_image: imageName });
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

  extractFilename(imageValue: string): string {
    if (!imageValue) return '';
    // If it's already a full URL, extract just the filename
    if (imageValue.startsWith('http')) {
      // Extract filename from URL (last part after the last slash)
      const parts = imageValue.split('/');
      return parts[parts.length - 1];
    }
    // If it's already just a filename, return as-is
    return imageValue;
  }

  getFullImageUrl(filename: string): string {
    if (!filename) return '';
    // If it's already a full URL, return as-is
    if (filename.startsWith('http')) return filename;
    // Otherwise, construct the full URL
    return `https://emplex.s3.eu-west-2.amazonaws.com/beta/document_tags/${filename}`;
  }

  removeImage(): void {
    this.imageUrl = null;
    this.selectedImage = null;
    this.tagForm.patchValue({ document_tag_image: '' });
  }

  onSubmit(): void {
    if (this.tagForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.tagForm.value;

    const payload = {
      document_tag_name: formValue.document_tag_name,
      document_tag_image: formValue.document_tag_image || '',
      is_active: formValue.is_active ? 1 : 0,
    };

    this.tagsService.updateTag(this.data.document_tag_id.toString(), payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Tag updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update tag', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating tag:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating tag';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.tagForm.controls).forEach((key) => {
      const control = this.tagForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
