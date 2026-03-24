import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuizCategoriesService } from '../quiz-categories.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { KnowledgeArea } from '../quiz-categories.model';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-quiz-categories',
  templateUrl: './add-quiz-categories.component.html',
  styleUrls: ['./add-quiz-categories.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    BreadcrumbComponent,
    TranslateModule,
  ]
})
export class AddQuizCategoriesComponent implements OnInit {
  quizCategoryForm!: FormGroup;
  submitted = false;
  selectedImage: string | null = null;
  knowledgeAreas: KnowledgeArea[] = [];
  loading = false;
  breadscrums = [
    {
      title: 'QUIZ_CATEGORIES_PAGE.ADD.BREADCRUMB.TITLE',
      items: ['QUIZ_CATEGORIES_PAGE.ADD.BREADCRUMB.ITEMS'],
      active: 'QUIZ_CATEGORIES_PAGE.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/quiz-categories/list'],
      activeItemLink: '/admin/quiz-categories/add-quiz-categories',
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private quizCategoriesService: QuizCategoriesService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.quizCategoryForm = this.formBuilder.group({
      name: ['', Validators.required],
      knowledge_area_id: ['', Validators.required],
      image: [''],
      active: [true]
    });

    this.loadKnowledgeAreas();
  }

  get f() {
    return this.quizCategoryForm.controls;
  }

  loadKnowledgeAreas(): void {
    this.loading = true;
    this.quizCategoriesService.getKnowledgeAreas().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.knowledgeAreas = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading knowledge areas:', err);
        this.snackBar.open('Failed to load knowledge areas', 'Close', { duration: 2000 });
        this.loading = false;
      }
    });
  }

  onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    this.selectedImage = file.name;
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    
    this.quizCategoriesService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.data && response.data.name) {
          const imageName = response.data.name;
          this.selectedImage = imageName;
          this.quizCategoryForm.patchValue({ image: imageName });
        }
        this.snackBar.open('Image uploaded successfully', 'Close', { duration: 2000 });
      },
      error: (err) => {
        console.error('Upload error:', err);
        this.snackBar.open('Image upload failed', 'Close', { duration: 2000 });
      },
    });
  }

  onSubmit() {
    this.submitted = true;
    if (this.quizCategoryForm.invalid) return;
    
    const name: string = this.quizCategoryForm.value.name.trim();
    const knowledge_area_id: number = this.quizCategoryForm.value.knowledge_area_id;
    const image: string = this.quizCategoryForm.value.image || '';
    const active: boolean = this.quizCategoryForm.value.active;
    
    const payload = {
      quiz_category_name: name,
      quiz_category_banner_image: image,
      knowledge_area_id: [knowledge_area_id],
      is_active: active ? 1 : 0
    };
    
    this.quizCategoriesService.addQuizCategory(payload as any).subscribe({
      next: () => {
        this.snackBar.open('Quiz category created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/quiz-categories/list']);
      },
      error: (err) => {
        console.error('Error creating quiz category:', err);
        this.snackBar.open('Error creating quiz category', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/quiz-categories/list']);
  }
}
