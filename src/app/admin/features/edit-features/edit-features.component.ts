import { Component, OnInit, Inject } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
  FormsModule,
  ReactiveFormsModule,
  FormArray,
  FormControl,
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
import { FeaturesService } from '../list-features/features.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  app_id: number;
  app_name: string;
  app_description: string;
  app_banner_image: string;
  is_active: boolean;
}

interface LanguageField {
  language_id: number;
  language_name: string;
  app_name: string;
  description: string;
}

@Component({
  selector: 'app-edit-features',
  standalone: true,
  templateUrl: './edit-features.component.html',
  styleUrls: ['./edit-features.component.scss'],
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
    MatChipsModule,
    TranslateModule,
  ],
})
export class EditFeaturesComponent implements OnInit {
  featuresForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  languages: { id: number; name: string; code: string }[] = [
    { id: 1, name: 'English', code: 'en' },
    { id: 2, name: 'Nederlands', code: 'nl' },
  ];
  selectedImage: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<EditFeaturesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private featuresService: FeaturesService,
    private snackBar: MatSnackBar
  ) {
    this.featuresForm = this.createFeaturesForm();
  }

  ngOnInit(): void {
    // Initialize with data passed from dialog first
    if (this.data.app_banner_image) {
      this.selectedImage = this.getFullImageUrl(this.data.app_banner_image);
    }
    // Then load fresh data from API (but preserve any uploaded image)
    this.loadFeatureData();
  }

  getFullImageUrl(imagePath: string): string {
    if (!imagePath) return '';
    
    // If it's already a full URL, return it
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // If it's just the base path, return empty (no image)
    if (imagePath.endsWith('/') || imagePath === 'https://emplex.s3.eu-west-2.amazonaws.com/beta/apps/') {
      return '';
    }
    
    // If it's a relative path, construct the full URL
    const baseUrl = 'https://emplex.s3.eu-west-2.amazonaws.com/beta/apps/';
    if (imagePath.startsWith('/')) {
      return baseUrl + imagePath.substring(1);
    }
    return baseUrl + imagePath;
  }

  private createFeaturesForm(): UntypedFormGroup {
    const languageFields = this.fb.array([]);
    
    // Add default English language
    languageFields.push(
      this.fb.group({
        language_id: [1, Validators.required],
        language_name: ['English'],
        app_name: [this.data?.app_name || '', Validators.required],
        description: [this.data?.app_description || ''],
      })
    );

    return this.fb.group({
      app_id: [this.data?.app_id || '', [Validators.required]],
      is_active: [this.data?.is_active !== undefined ? this.data.is_active : true, [Validators.required]],
      banner_image: [this.data?.app_banner_image || ''],
      language_fields: languageFields,
    });
  }

  get languageFieldsArray(): FormArray {
    return this.featuresForm.get('language_fields') as FormArray;
  }

  addLanguageField(languageId: number = 2): void {
    const language = this.languages.find((l) => l.id === languageId);
    if (!language) return;

    // Check if language already exists
    const exists = this.languageFieldsArray.controls.some(
      (control) => control.get('language_id')?.value === languageId
    );
    if (exists) return;

    this.languageFieldsArray.push(
      this.fb.group({
        language_id: [languageId, Validators.required],
        language_name: [language.name],
        app_name: ['', Validators.required],
        description: [''],
      })
    );
  }

  removeLanguageField(index: number): void {
    if (this.languageFieldsArray.length > 1) {
      this.languageFieldsArray.removeAt(index);
    }
  }

  loadFeatureData(): void {
    if (!this.data?.app_id) {
      return;
    }

    this.loading = true;
    this.featuresService.getFeatureById(this.data.app_id).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data && response.data.length > 0) {
          // Clear existing language fields
          while (this.languageFieldsArray.length !== 0) {
            this.languageFieldsArray.removeAt(0);
          }

          // Add language fields from API response
          response.data.forEach((featureData: any) => {
            const language = this.languages.find((l) => l.id === featureData.language_id);
            this.languageFieldsArray.push(
              this.fb.group({
                language_id: [featureData.language_id, Validators.required],
                language_name: [language?.name || 'Unknown'],
                app_name: [featureData.company_app_name || featureData.app_name || this.data.app_name || '', Validators.required],
                description: [featureData.company_app_description || this.data.app_description || ''],
              })
            );
          });

          if (this.languageFieldsArray.length === 0) {
            // If no data, add default English
            this.languageFieldsArray.push(
              this.fb.group({
                language_id: [1, Validators.required],
                language_name: ['English'],
                app_name: [this.data.app_name || '', Validators.required],
                description: [this.data.app_description || ''],
              })
            );
          }

          // Preserve any currently uploaded image (don't overwrite with API data)
          const currentBannerImage = this.featuresForm.get('banner_image')?.value;
          const currentSelectedImage = this.selectedImage;
          
          // Use current uploaded image if exists, otherwise use API data
          const bannerImage = currentBannerImage || response.data[0].company_app_banner_image || this.data.app_banner_image || '';
          
          this.featuresForm.patchValue({
            app_id: response.data[0].app_id,
            is_active: this.data.is_active !== undefined ? this.data.is_active : true,
            banner_image: currentBannerImage || bannerImage, // Preserve uploaded image
          });

          // Only update selectedImage if we don't already have a newer uploaded one
          if (!currentBannerImage && !currentSelectedImage) {
            this.selectedImage = this.getFullImageUrl(bannerImage);
          }
          // If we have a current selected image (from upload), keep it
        } else {
          // If API returns no data, use the initial data from dialog
          this.featuresForm.patchValue({
            app_id: this.data.app_id,
            is_active: this.data.is_active !== undefined ? this.data.is_active : true,
            banner_image: this.data.app_banner_image || '',
          });
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading feature data:', err);
        // If API fails, use the initial data from dialog
        this.featuresForm.patchValue({
          app_id: this.data.app_id,
          is_active: this.data.is_active !== undefined ? this.data.is_active : true,
          banner_image: this.data.app_banner_image || '',
        });
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.featuresForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.featuresForm.value;

    // Build payload for each language
    const appFeatures = this.languageFieldsArray.controls.map((control) => {
      const langValue = control.value;
      return {
        app_id: formValue.app_id,
        app_name: langValue.app_name,
        is_active: formValue.is_active ? 1 : 0,
      };
    });

    // Send update for each language separately
    // For now, send the first language (or we could send all in one request)
    const primaryLanguage = this.languageFieldsArray.at(0).value;
    const bannerImage = formValue.banner_image || '';
    
    const payload = {
      app_features: [
        {
          app_id: formValue.app_id,
          app_name: primaryLanguage.app_name,
          app_description: primaryLanguage.description || '',
          app_banner_image: bannerImage,
          is_active: formValue.is_active ? 1 : 0,
        },
      ],
      language_id: primaryLanguage.language_id,
    };

    this.featuresService.updateFeatures(payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          // If there are multiple languages, update them one by one
          if (this.languageFieldsArray.length > 1) {
            this.updateRemainingLanguages(formValue, primaryLanguage.language_id);
          } else {
            this.snackBar.open('Feature updated successfully', 'Close', { duration: 2000 });
            this.dialogRef.close(response);
            this.submitting = false;
          }
        } else {
          this.snackBar.open(response.message || 'Failed to update feature', 'Close', {
            duration: 3000,
          });
          this.submitting = false;
        }
      },
      error: (err) => {
        console.error('Error updating feature:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating feature';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private updateRemainingLanguages(formValue: any, skipLanguageId: number): void {
    const remainingLanguages = this.languageFieldsArray.controls
      .map((control, index) => ({ control, index }))
      .filter(({ control }) => control.value.language_id !== skipLanguageId);

    if (remainingLanguages.length === 0) {
      this.snackBar.open('Feature updated successfully', 'Close', { duration: 2000 });
      this.dialogRef.close();
      this.submitting = false;
      return;
    }

    let completed = 0;
    const bannerImage = formValue.banner_image || '';
    
    remainingLanguages.forEach(({ control }) => {
      const langValue = control.value;
      const payload = {
        app_features: [
          {
            app_id: formValue.app_id,
            app_name: langValue.app_name,
            app_description: langValue.description || '',
            app_banner_image: bannerImage,
            is_active: formValue.is_active ? 1 : 0,
          },
        ],
        language_id: langValue.language_id,
      };

      this.featuresService.updateFeatures(payload).subscribe({
        next: (response) => {
          completed++;
          if (completed === remainingLanguages.length) {
            this.snackBar.open('Feature updated successfully', 'Close', { duration: 2000 });
            this.dialogRef.close(response);
            this.submitting = false;
          }
        },
        error: (err) => {
          console.error('Error updating language:', err);
          completed++;
          if (completed === remainingLanguages.length) {
            this.submitting = false;
          }
        },
      });
    });
  }

  onImageSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    // Upload the image
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    
    // Include app_id in the upload request so the server can associate it
    const appId = this.featuresForm.get('app_id')?.value;
    if (appId) {
      formData.append('app_id', appId.toString());
    }

    // Store previous image for rollback on error
    const previousImage = this.selectedImage;
    const previousBannerImage = this.featuresForm.get('banner_image')?.value || '';

    this.featuresService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.status_code === 200 && response.data) {
          // Use the URL from response for preview
          const imageUrl = response.data.url || '';
          const imageName = response.data.name || '';
          
          if (imageUrl && imageName) {
            // Update the form with the image filename
            this.featuresForm.patchValue({ banner_image: imageName });
            
            // Update the preview with the full URL from response
            this.selectedImage = imageUrl;
            
            // Reset file input to allow uploading again
            if (input) {
              input.value = '';
            }
            
            this.snackBar.open('Image uploaded successfully', 'Close', { duration: 2000 });
          } else {
            this.snackBar.open('Invalid response from server', 'Close', { duration: 2000 });
            this.selectedImage = previousImage;
          }
        } else {
          this.snackBar.open(response.message || 'Image upload failed', 'Close', { duration: 2000 });
          this.selectedImage = previousImage;
        }
      },
      error: (err) => {
        console.error('Upload error:', err);
        const errorMessage = err?.error?.message || err?.message || 'Image upload failed';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        // Reset preview on error
        this.selectedImage = previousImage;
        this.featuresForm.patchValue({ banner_image: previousBannerImage });
      },
    });
  }

  removeImage(): void {
    this.selectedImage = null;
    this.featuresForm.patchValue({ banner_image: '' });
  }

  isLanguageAlreadyAdded(languageId: number): boolean {
    return this.languageFieldsArray.controls.some(
      (control) => control.get('language_id')?.value === languageId
    );
  }

  private markFormGroupTouched(): void {
    Object.keys(this.featuresForm.controls).forEach((key) => {
      const control = this.featuresForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
