import { Component, OnInit } from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormBuilder,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LearnService } from '../learn.service';
import { Course } from '../learn.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

interface LearningCourse {
  course_id: number;
  course_name: string;
  course_description: string;
  course_icon: string;
  course_type: number;
  is_active: number;
  sort_order: number;
  is_locked: number;
  is_generic: number;
  creation_datetime: string | null;
  updation_datetime: string;
  knowledge_area_id: number;
  knowledge_area_name: string;
  knowledge_area_icon: string;
  departments: any[];
  user_roles: any[];
  modules: any[];
}

@Component({
  selector: 'app-create-module',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatRadioModule,
    MatTabsModule,
    MatIconModule,
    BreadcrumbComponent,
    TranslateModule,
  ],
  templateUrl: './create-module.component.html',
  styleUrls: ['./create-module.component.scss']
})
export class CreateModuleComponent implements OnInit {
  moduleForm: UntypedFormGroup;
  learningCourses: LearningCourse[] = [];
  selectedModuleImage: string | null = null;
  selectedBadgeImage: string | null = null;
  moduleImageFile: File | null = null;
  badgeImageFile: File | null = null;

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private learnService: LearnService,
    private translate: TranslateService
  ) {
    this.moduleForm = this.createModuleForm();
  }

  ngOnInit(): void {
    this.loadLearningCourses();
    this.updateTotalLevels();
    this.moduleForm.valueChanges.subscribe(() => {
      this.updateTotalLevels();
    });
  }

  private createModuleForm(): UntypedFormGroup {
    return this.fb.group({
      selectedLearn: ['', [Validators.required]],
      moduleTitle: ['', [Validators.required, Validators.maxLength(150)]],
      moduleDescription: ['', [Validators.required, Validators.maxLength(150)]],
      introLevel: [1, [Validators.required, Validators.min(0)]],
      contentLevels: [0, [Validators.required, Validators.min(0)]],
      closureLevel: [1, [Validators.required, Validators.min(0)]],
      totalLevels: [{ value: 2, disabled: true }],
      status: ['active'],
      testPass: [false],
      showResults: [true],
      feedbackRequired: [true]
    });
  }

  loadLearningCourses() {
    this.learnService.getLearningCourses().subscribe({
      next: (courses) => {
        this.learningCourses = courses;
      },
      error: (err) => {
        this.showSnack('MODULE_FORM.MESSAGES.LOAD_COURSES_ERROR');
        console.error(err);
      }
    });
  }

  updateTotalLevels(): void {
    const intro = Number(this.moduleForm.get('introLevel')?.value) || 0;
    const content = Number(this.moduleForm.get('contentLevels')?.value) || 0;
    const closure = Number(this.moduleForm.get('closureLevel')?.value) || 0;
    const total = intro + content + closure;
    this.moduleForm.patchValue({ totalLevels: total }, { emitEvent: false });
  }

  onPublish(): void {
    if (this.moduleForm.invalid) {
      this.markFormGroupTouched();
      this.showSnack('MODULE_FORM.MESSAGES.FORM_INVALID');
      return;
    }

    const formValue = this.moduleForm.getRawValue();
    const courseId = Number(formValue.selectedLearn);

    if (!courseId) {
      this.showSnack('MODULE_FORM.MESSAGES.SELECT_COURSE');
      return;
    }
    
    const introLevel = Number(formValue.introLevel) || 0;
    const contentLevels = Number(formValue.contentLevels) || 0;
    const closureLevel = Number(formValue.closureLevel) || 0;

    const payload = {
      course_id: courseId,
      module_title: formValue.moduleTitle,
      module_description: formValue.moduleDescription,
      intro_level: introLevel,
      content_levels: contentLevels,
      closure_level: closureLevel,
      total_levels: introLevel + contentLevels + closureLevel,
      status: formValue.status === 'active' ? 1 : 0,
      test_pass: formValue.testPass ? 1 : 0,
      show_results: formValue.showResults ? 1 : 0,
      feedback_required: formValue.feedbackRequired ? 1 : 0,
      module_image: this.moduleImageFile || null,
      badge_image: this.badgeImageFile || null
    };

    console.log('Module creation payload:', payload);
    
    this.learnService.createModule(payload).subscribe({
      next: () => {
        this.showSnack('MODULE_FORM.MESSAGES.CREATE_SUCCESS');
        this.router.navigate(['/admin/learn/list']);
      },
      error: (error) => {
        console.error('Error creating module:', error);
        const errorMessage = error?.error?.message || error?.message || 'Failed to create module. Please try again.';
        this.showSnack('MODULE_FORM.MESSAGES.CREATE_ERROR', { error: errorMessage });
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/learn/list']);
  }

  onModuleImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.match(/image\/jpeg|image\/jpg/)) {
      this.showSnack('MODULE_FORM.MESSAGES.MODULE_IMAGE_FORMAT');
      return;
    }
    
    this.moduleImageFile = file;
    this.selectedModuleImage = file.name;
    // TODO: Implement actual image upload when endpoint is available
    this.showSnack('MODULE_FORM.MESSAGES.MODULE_IMAGE_SUCCESS');
  }

  onBadgeImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.match(/image\/png|image\/svg\+xml/) && !file.name.toLowerCase().endsWith('.svg')) {
      this.showSnack('MODULE_FORM.MESSAGES.BADGE_IMAGE_FORMAT');
      return;
    }
    
    this.badgeImageFile = file;
    this.selectedBadgeImage = file.name;
    // TODO: Implement actual image upload when endpoint is available
    this.showSnack('MODULE_FORM.MESSAGES.BADGE_IMAGE_SUCCESS');
  }

  removeModuleImage(): void {
    this.moduleImageFile = null;
    this.selectedModuleImage = null;
  }

  removeBadgeImage(): void {
    this.badgeImageFile = null;
    this.selectedBadgeImage = null;
  }

  private markFormGroupTouched() {
    Object.keys(this.moduleForm.controls).forEach(key => {
      const control = this.moduleForm.get(key);
      control?.markAsTouched();
    });
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}