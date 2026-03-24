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
import { QuizCategoriesService } from '../quiz-categories.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { KnowledgeArea } from '../quiz-categories.model';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  quiz_category_id: number;
  quiz_category_name: string;
  quiz_category_banner_image: string;
  is_active: number;
  knowledge_areas: KnowledgeArea[];
}

@Component({
  selector: 'app-edit-quiz-categories',
  standalone: true,
  templateUrl: './edit-quiz-categories.component.html',
  styleUrls: ['./edit-quiz-categories.component.scss'],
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
export class EditQuizCategoriesComponent implements OnInit {
  quizCategoryForm: UntypedFormGroup;
  loading = false;
  submitting = false;
  selectedImage: string | null = null;
  imageUrl: string | null = null;
  knowledgeAreas: KnowledgeArea[] = [];
  loadingKnowledgeAreas = false;

  constructor(
    public dialogRef: MatDialogRef<EditQuizCategoriesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: UntypedFormBuilder,
    private quizCategoriesService: QuizCategoriesService,
    private snackBar: MatSnackBar
  ) {
    this.quizCategoryForm = this.createQuizCategoryForm();
  }

  ngOnInit(): void {
    this.loadKnowledgeAreas();
    this.loadQuizCategoryData();
  }

  private createQuizCategoryForm(): UntypedFormGroup {
    // Extract filename from URL if it's a full URL
    const initialImageValue = this.data?.quiz_category_banner_image || '';
    const initialImageFilename = initialImageValue.startsWith('http') 
      ? this.extractFilename(initialImageValue) 
      : initialImageValue;
    
    // Get selected knowledge area IDs from the data
    const selectedKnowledgeAreaIds = this.data?.knowledge_areas?.map(ka => ka.knowledge_area_id) || [];
    
    return this.fb.group({
      quiz_category_name: [this.data?.quiz_category_name || '', [Validators.required]],
      knowledge_area_id: [selectedKnowledgeAreaIds, [Validators.required]],
      quiz_category_banner_image: [initialImageFilename],
      is_active: [this.data?.is_active !== undefined ? (this.data.is_active === 1) : true, [Validators.required]],
    });
  }

  loadKnowledgeAreas(): void {
    this.loadingKnowledgeAreas = true;
    this.quizCategoriesService.getKnowledgeAreas().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.knowledgeAreas = response.data;
        }
        this.loadingKnowledgeAreas = false;
      },
      error: (err) => {
        console.error('Error loading knowledge areas:', err);
        this.snackBar.open('Failed to load knowledge areas', 'Close', { duration: 2000 });
        this.loadingKnowledgeAreas = false;
      },
    });
  }

  loadQuizCategoryData(): void {
    if (!this.data?.quiz_category_id) {
      return;
    }

    // Use the data passed from dialog directly (it's already loaded from the list)
    this.loading = false;
    
    // Extract filename from URL if it's a full URL
    const imageValue = this.data.quiz_category_banner_image || '';
    const imageFilename = this.extractFilename(imageValue);
    
    // Get selected knowledge area IDs
    const selectedKnowledgeAreaIds = this.data.knowledge_areas?.map(ka => ka.knowledge_area_id) || [];
    
    this.quizCategoryForm.patchValue({
      quiz_category_name: this.data.quiz_category_name || '',
      knowledge_area_id: selectedKnowledgeAreaIds,
      quiz_category_banner_image: imageFilename,
      is_active: this.data.is_active === 1,
    });

    // Set image preview if banner image exists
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

    this.quizCategoriesService.uploadImage(formData).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          const imageName = response.data.name || '';
          if (imageName) {
            this.quizCategoryForm.patchValue({ quiz_category_banner_image: imageName });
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
    return `https://emplex.s3.eu-west-2.amazonaws.com/beta/knowledge_area_n_categories/${filename}`;
  }

  removeImage(): void {
    this.imageUrl = null;
    this.selectedImage = null;
    this.quizCategoryForm.patchValue({ quiz_category_banner_image: '' });
  }

  onSubmit(): void {
    if (this.quizCategoryForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.submitting = true;
    const formValue = this.quizCategoryForm.value;

    // Ensure knowledge_area_id is an array
    const knowledgeAreaIds = Array.isArray(formValue.knowledge_area_id) 
      ? formValue.knowledge_area_id 
      : [formValue.knowledge_area_id];

    const payload = {
      quiz_category_name: formValue.quiz_category_name,
      knowledge_area_id: knowledgeAreaIds,
      quiz_category_banner_image: formValue.quiz_category_banner_image || '',
      is_active: formValue.is_active ? 1 : 0,
    };

    this.quizCategoriesService.updateQuizCategory(this.data.quiz_category_id.toString(), payload).subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.snackBar.open('Quiz category updated successfully', 'Close', { duration: 2000 });
          this.dialogRef.close(response);
        } else {
          this.snackBar.open(response.message || 'Failed to update quiz category', 'Close', {
            duration: 3000,
          });
        }
        this.submitting = false;
      },
      error: (err) => {
        console.error('Error updating quiz category:', err);
        const errorMessage = err?.error?.message || err?.message || 'Error updating quiz category';
        this.snackBar.open(errorMessage, 'Close', { duration: 3000 });
        this.submitting = false;
      },
    });
  }

  private markFormGroupTouched(): void {
    Object.keys(this.quizCategoryForm.controls).forEach((key) => {
      const control = this.quizCategoryForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
