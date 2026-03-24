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
import { KudosService } from '../kudos.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  kudo_id: number;
  kudo_name: string;
  kudo_description: string;
  kudo_icon: string;
  sort_order: number;
}

@Component({
  selector: 'app-edit-kudos',
  standalone: true,
  templateUrl: './edit-kudos.component.html',
  styleUrls: ['./edit-kudos.component.scss'],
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
    TranslateModule,
  ],
})
export class EditKudosComponent implements OnInit {
  kudoForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  selectedImage: string | null = null;
  imageUrl: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<EditKudosComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private kudosService: KudosService,
    private snackBar: MatSnackBar
  ) {
    this.kudoForm = this.createKudoForm();
  }

  ngOnInit(): void {
    this.loadKudoData();
  }

  private createKudoForm(): UntypedFormGroup {
    // Extract filename from URL if it's a full URL
    const initialImageValue = this.data?.kudo_icon || '';
    const initialImageFilename = initialImageValue.startsWith('http') 
      ? this.extractFilename(initialImageValue) 
      : initialImageValue;
    
    const form = this.fb.group({
      kudo_name: [this.data?.kudo_name || '', [Validators.required]],
      sort_order: [this.data?.sort_order || 1, [Validators.required, Validators.min(1)]],
      kudo_icon: [initialImageFilename],
    });

    // Sync description with name when name changes
    form.get('kudo_name')?.valueChanges.subscribe((name) => {
      // Description will be set to name in onSubmit
    });

    return form;
  }

  loadKudoData(): void {
    if (!this.data?.kudo_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    
    // Extract filename from URL if it's a full URL
    const imageValue = this.data.kudo_icon || '';
    const imageFilename = this.extractFilename(imageValue);
    
    this.kudoForm.patchValue({
      kudo_name: this.data.kudo_name || '',
      sort_order: this.data.sort_order || 1,
      kudo_icon: imageFilename,
    });

    // Set image preview if icon exists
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

    this.kudosService.uploadImage(formData).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          const imageName = response.data.name || '';
          if (imageName) {
            this.kudoForm.patchValue({ kudo_icon: imageName });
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
    return `https://emplex.s3.eu-west-2.amazonaws.com/beta/kudos/${filename}`;
  }

  removeImage(): void {
    this.imageUrl = null;
    this.selectedImage = null;
    this.kudoForm.patchValue({ kudo_icon: '' });
  }

  onSubmit(): void {
    if (this.kudoForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.kudoForm.value;

    const payload = {
      kudo_name: formValue.kudo_name,
      kudo_description: formValue.kudo_name, // Description same as name
      sort_order: formValue.sort_order || 1,
      kudo_icon: formValue.kudo_icon || '',
    };

    this.kudosService.updateKudo(this.data.kudo_id.toString(), payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Kudo updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update kudo', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating kudo:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating kudo';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.kudoForm.controls).forEach((key) => {
      const control = this.kudoForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
