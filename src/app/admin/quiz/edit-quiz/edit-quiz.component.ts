import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, UntypedFormArray, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { ActivatedRoute, Router } from '@angular/router';
import { QuizService } from '../list-quiz/quiz.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Quiz } from '../list-quiz/quiz.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
    selector: 'app-edit-quiz',
    templateUrl: './edit-quiz.component.html',
    styleUrls: ['./edit-quiz.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        BreadcrumbComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatRadioModule,
        MatSlideToggleModule,
        MatButtonModule,
        TranslateModule,
    ]
})
export class EditQuizComponent implements OnInit {
  quizForm: UntypedFormGroup;
  quizId: number | null = null;
  quizData: any = null;
  isLoading = true;
  knowledgeAreas: any[] = [];
  categories: any[] = [];
  breadscrums = [
    {
      title: 'Edit Quiz',
      items: ['Quiz'],
      active: 'Edit',
    },
  ];

  /** Breadcrumb link for current edit page (used in template) */
  get editQuizBreadcrumbLink(): string | null {
    const id = this.quizId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/quiz/edit-quiz/${id}` : null;
  }
  constructor(
    private fb: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private quizService: QuizService,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) {
    this.quizForm = this.fb.group({
      question: ['', Validators.required],
      knowledgeArea: [null],
      category: [null],
      question_type: [1],
      answersCount: [2],
      correct_answer: [''],
      wrong_answer1: [''],
      wrong_answer2: [''],
      wrong_answer3: [''],
      answer_explanation: [''],
      is_active: [1],
      option_type: [0],
      question_path: [''],
      correct_option_path: [''],
      wrong_option_path1: [''],
      wrong_option_path2: [''],
      wrong_option_path3: [''],
      status: [1],
      options: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.loadKnowledgeAreas();
    const idParam = this.route.snapshot.paramMap.get('id');
    this.quizId = idParam ? Number(idParam) : null;
    if (!this.quizId) {
      this.router.navigate(['/admin/quiz/list']);
      return;
    }
    const navState: any = history.state || {};
    if (navState && navState.quiz) {
      this.populateFormFromQuiz(navState.quiz);
      this.isLoading = false;
    } else {
      this.loadQuiz(this.quizId);
    }

    // React to answersCount changes to toggle validators on wrong answers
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

  get optionsArray(): UntypedFormArray {
    return this.quizForm.get('options') as UntypedFormArray;
  }

  private loadQuiz(id: number): void {
    this.isLoading = true;
    this.quizService.getQuizById(id).subscribe({
      next: (quiz: any) => {
        this.populateFormFromQuiz(quiz);
        this.isLoading = false;
      },
      error: () => {
        const navState: any = history.state || {};
        if (navState && navState.quiz) {
          this.populateFormFromQuiz(navState.quiz);
          this.isLoading = false;
        } else {
          this.isLoading = false;
          this.showSnack('QUIZ_FORM.MESSAGES.UPDATE_ERROR');
          this.router.navigate(['/admin/quiz/list']);
        }
      }
    });
  }

  private populateFormFromQuiz(quiz: any): void {
    this.quizData = quiz;
    this.quizForm.patchValue({
      question: quiz.question,
      is_active: quiz.is_active ?? 1,
      answer_explanation: quiz.answer_explanation ?? '',
      question_type: quiz.question_type ?? 1,
      knowledgeArea: quiz.knowledge_area_id ?? null,
      category: quiz.quiz_category_id ?? null,
      question_path: quiz.question_path || '',
    });
    // Map existing options into correct/wrong answer fields for simple editing
    const options: any[] = Array.isArray(quiz.options) ? quiz.options : [];
    const correct = options.find((o: any) => (o.is_correct === 1 || o.is_correct === '1'));
    const wrongs = options.filter((o: any) => !(o.is_correct === 1 || o.is_correct === '1'));
    this.quizForm.patchValue({
      correct_answer: correct ? correct.option_name : '',
      wrong_answer1: wrongs[0]?.option_name || '',
      wrong_answer2: wrongs[1]?.option_name || '',
      wrong_answer3: wrongs[2]?.option_name || '',
    });
    // Set answers count from existing options length (min 2, max 4)
    const count = Math.min(Math.max(options.length || 2, 2), 4);
    this.quizForm.patchValue({ answersCount: count });
    // If knowledge areas already loaded, set categories for the selected area
    if (this.knowledgeAreas && this.knowledgeAreas.length > 0 && quiz.knowledge_area_id) {
      const selectedKA = this.knowledgeAreas.find((ka: any) => ka.knowledge_area_id === quiz.knowledge_area_id);
      this.categories = selectedKA?.categories || [];
    }
    this.optionsArray.clear();
    (quiz.options || []).forEach((opt: any) => {
      this.optionsArray.push(
        this.fb.group({
          option_id: [opt.option_id],
          option_name: [opt.option_name, Validators.required],
          is_correct: [opt.is_correct ? 1 : 0, Validators.required],
          option_type: [String(opt.option_type ?? 0)],
          option_path: [opt.option_path || ''],
          option_color: [opt.option_color || '#A9A9A9'],
        })
      );
    });
  }

  onKnowledgeAreaChange(): void {
    const selectedKnowledgeAreaId = this.quizForm.get('knowledgeArea')?.value;
    if (selectedKnowledgeAreaId) {
      const selectedKnowledgeArea = this.knowledgeAreas.find((ka: any) => ka.knowledge_area_id === selectedKnowledgeAreaId);
      if (selectedKnowledgeArea && selectedKnowledgeArea.categories) {
        this.categories = selectedKnowledgeArea.categories;
        this.quizForm.get('category')?.setValue('');
      } else {
        this.categories = [];
      }
    } else {
      this.categories = [];
    }
  }

  onImageUpload(_event: Event): void {
    // Optionally handle image selection
  }

  private loadKnowledgeAreas(): void {
    this.quizService.getKnowledgeAreas().subscribe({
      next: (response: any) => {
        if (response.data) {
          this.knowledgeAreas = response.data;
          // If quiz already loaded and knowledgeArea set, populate categories accordingly
          const currentKA = this.quizForm.get('knowledgeArea')?.value;
          if (currentKA) {
            const selectedKA = this.knowledgeAreas.find((ka: any) => ka.knowledge_area_id === currentKA);
            this.categories = selectedKA?.categories || [];
          }
        }
      },
      error: (error: any) => {
        console.error('Error loading knowledge areas:', error);
        this.showSnack('QUIZ_FORM.MESSAGES.KNOWLEDGE_LOAD_ERROR');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/quiz/list']);
  }

  onSubmit() {
    if (!this.quizId || this.quizForm.invalid) {
      this.showSnack('QUIZ_FORM.MESSAGES.FORM_INVALID');
      return;
    }

    const raw = this.quizForm.getRawValue();
    // Build flat payload (no nested options), matching requested structure
    const payload: any = {
      answer_explanation: raw.answer_explanation || '',
      correct_answer: raw.correct_answer || '',
      correct_option_path: raw.correct_option_path || '',
      diff_level: 5,
      is_active: Number(raw.is_active ?? 1),
      knowledge_area_id: raw.knowledgeArea ? [raw.knowledgeArea] : [],
      option_type: Number(raw.option_type ?? 0),
      question: raw.question,
      question_path: raw.question_path || '',
      question_type: Number(raw.question_type ?? 0),
      quiz_category_id: raw.category ?? null,
      status: Number(raw.status ?? 1),
      time_available: 30,
      wrong_answer1: raw.wrong_answer1 || '',
      wrong_answer2: raw.answersCount >= 3 ? (raw.wrong_answer2 || '') : '',
      wrong_answer3: raw.answersCount >= 4 ? (raw.wrong_answer3 || '') : '',
      wrong_option_path1: raw.wrong_option_path1 || '',
      wrong_option_path2: raw.wrong_option_path2 || '',
      wrong_option_path3: raw.wrong_option_path3 || '',
    };

    this.quizService.updateQuiz(this.quizId, payload).subscribe({
      next: () => {
        this.showSnack('QUIZ_FORM.MESSAGES.UPDATE_SUCCESS');
        this.router.navigate(['/admin/quiz/list']);
      },
      error: (err) => {
        console.error('Update quiz error:', err);
        this.showSnack('QUIZ_FORM.MESSAGES.UPDATE_ERROR');
      }
    });
  }

  getAreaName(id: number): string {
    const area = this.knowledgeAreas.find((a: any) => a.knowledge_area_id === id);
    return area ? area.knowledge_area_name : '';
  }

  getCategoryName(id: number): string {
    const cat = this.categories.find((c: any) => c.quiz_category_id === id);
    return cat ? cat.quiz_category_name : '';
  }

  private showSnack(messageKey: string) {
    this.snackBar.open(
      this.translate.instant(messageKey),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}
