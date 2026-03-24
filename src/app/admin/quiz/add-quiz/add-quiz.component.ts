import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { QuizService } from '../list-quiz/quiz.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

// Updated interfaces to match API response
interface KnowledgeArea {
  knowledge_area_id: number;
  knowledge_area_name: string;
  knowledge_area_description: string;
  knowledge_area_banner_icon: string;
  knowledge_area_icon: string;
  is_active: number;
  is_locked: number;
  is_generic: number;
  sort_order: number;
  categories: Category[];
}

interface Category {
  knowledge_area_id: number;
  quiz_category_id: number;
  quiz_category_name: string;
  quiz_category_banner_image: string;
  is_active: number;
}

@Component({
  selector: 'app-add-quiz',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    BreadcrumbComponent,
    TranslateModule
  ],
  templateUrl: './add-quiz.component.html',
  styleUrls: ['./add-quiz.component.scss']
})
export class AddQuizComponent implements OnInit {
  quizForm: FormGroup;
  knowledgeAreas: KnowledgeArea[] = [];
  categories: Category[] = [];
  selectedImage: string | null = null;

  constructor(private fb: FormBuilder,
     private quizService: QuizService,
     private snackBar: MatSnackBar,
     private router: Router,
     private translate: TranslateService,
  ) {
    this.quizForm = this.fb.group({
      question: ['', Validators.required],
      knowledgeArea: ['', Validators.required],
      category: ['', Validators.required],
      question_type: [1], // 1 for text, 0 for image
      option_type: [0], // 0 for text options
      answersCount: [2],
      correct_answer: ['', Validators.required],
      wrong_answer1: ['', Validators.required],
      wrong_answer2: [''],
      wrong_answer3: [''],
      answer_explanation: [''],
      question_path: [''],
      correct_option_path: [''],
      wrong_option_path1: [''],
      wrong_option_path2: [''],
      wrong_option_path3: [''],
      is_active: [1],
      status: [1]
    });
  }

  ngOnInit(): void {
    this.loadKnowledgeAreas();
    // Adjust validators based on selected answers count
    this.quizForm.get('answersCount')?.valueChanges.subscribe((count: number) => {
      const wa2 = this.quizForm.get('wrong_answer2');
      const wa3 = this.quizForm.get('wrong_answer3');
      if (count >= 3) {
        wa2?.setValidators([Validators.required]);
      } else {
        wa2?.clearValidators();
        wa2?.setValue('');
      }
      if (count >= 4) {
        wa3?.setValidators([Validators.required]);
      } else {
        wa3?.clearValidators();
        wa3?.setValue('');
      }
      wa2?.updateValueAndValidity();
      wa3?.updateValueAndValidity();
    });
  }

  loadKnowledgeAreas(): void {
    this.quizService.getKnowledgeAreas().subscribe({
      next: (response) => {
        if (response.data) {
          this.knowledgeAreas = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading knowledge areas:', error);
        this.showSnack('QUIZ_FORM.MESSAGES.KNOWLEDGE_LOAD_ERROR');
      }
    });
  }

  onKnowledgeAreaChange(): void {
    const selectedKnowledgeAreaId = this.quizForm.get('knowledgeArea')?.value;
    if (selectedKnowledgeAreaId) {
      const selectedKnowledgeArea = this.knowledgeAreas.find(ka => ka.knowledge_area_id === selectedKnowledgeAreaId);
      if (selectedKnowledgeArea && selectedKnowledgeArea.categories) {
        this.categories = selectedKnowledgeArea.categories;
        // Clear the category selection when knowledge area changes
        this.quizForm.get('category')?.setValue('');
      } else {
        this.categories = [];
      }
    } else {
      this.categories = [];
    }
  }


  onSubmit(): void {
    if (this.quizForm.valid) {
      const formValue = this.quizForm.value;
      
      const payload = {
        question: formValue.question,
        knowledge_area_id: [formValue.knowledgeArea], // Array as required by API
        quiz_category_id: formValue.category,
        time_available: 30, // Default value
        diff_level: 1, // Default value
        status: formValue.status,
        answer_explanation: formValue.answer_explanation || '',
        correct_answer: formValue.correct_answer,
        wrong_answer1: formValue.wrong_answer1,
        wrong_answer2: formValue.answersCount >= 3 ? (formValue.wrong_answer2 || '') : '',
        wrong_answer3: formValue.answersCount >= 4 ? (formValue.wrong_answer3 || '') : '',
        question_type: formValue.question_type,
        option_type: formValue.option_type,
        is_active: formValue.is_active,
        correct_option_path: formValue.correct_option_path || '',
        wrong_option_path1: formValue.wrong_option_path1 || '',
        wrong_option_path2: formValue.wrong_option_path2 || '',
        wrong_option_path3: formValue.wrong_option_path3 || '',
        question_path: formValue.question_path || ''
      };

      this.quizService.createQuiz(payload).subscribe({
        next: (response) => {
          console.log('Quiz created successfully:', response);
          this.showSnack('QUIZ_FORM.MESSAGES.CREATE_SUCCESS');
          // Navigate to quiz list
          this.router.navigate(['/admin/quiz/list']);
        },
        error: (error) => {
          console.error('Error creating quiz:', error);
          this.showSnack('QUIZ_FORM.MESSAGES.CREATE_ERROR');
        }
      });
    } else {
      this.markFormGroupTouched();
      this.showSnack('QUIZ_FORM.MESSAGES.FORM_INVALID');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.quizForm.controls).forEach(key => {
      const control = this.quizForm.get(key);
      control?.markAsTouched();
    });
  }

  onImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const formData = new FormData();
      formData.append('name', file.name);
      formData.append('avatar', file);

      this.quizService.uploadImage(formData).subscribe({
        next: (response) => {
          console.log('Image upload success:', response);
          this.selectedImage = response.data.name;
          this.quizForm.patchValue({ question_path: response.data.name });
          this.showSnack('QUIZ_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS');
        },
        error: (error) => {
          console.error('Image upload error:', error);
          this.showSnack('QUIZ_FORM.MESSAGES.IMAGE_UPLOAD_ERROR');
        }
      });
    }
  }

  onCancel(): void {
    // Logic to navigate away or reset the form
    this.quizForm.reset();
  }


  getAreaName(id: number): string {
    const area = this.knowledgeAreas.find(a => a.knowledge_area_id === id);
    return area ? area.knowledge_area_name : '';
  }

  getCategoryName(id: number): string {
    const category = this.categories.find(c => c.quiz_category_id === id);
    return category ? category.quiz_category_name : '';
  }

  private showSnack(messageKey: string) {
    this.snackBar.open(
      this.translate.instant(messageKey),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}