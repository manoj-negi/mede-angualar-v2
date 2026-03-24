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
import { EditorModule } from '@tinymce/tinymce-angular';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LearnService } from '../learn.service';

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

interface Module {
  module_id: number;
  course_id: number;
  course_name: string;
  module_type: number;
  module_name: string;
  module_description: string;
  module_icon: string;
  module_locked_icon: string;
  is_active: number;
  sort_order: number;
  score: number;
  score_count: number;
  pass_percentage: number;
  created_by: number;
  updated_by: number;
  creation_datetime: string;
  updation_datetime: string;
  module_banner_icon: string;
  is_show_result: number;
  is_feedback_required: number;
  tag_id: number;
  is_generic: number;
  levels: any[];
}

interface KnowledgeArea {
  knowledge_area_id: number;
  knowledge_area_name: string;
  knowledge_area_icon: string;
}

interface Poll {
  poll_id: number;
  poll_title: string;
  poll_description: string;
}

@Component({
  selector: 'app-create-level',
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
    EditorModule,
  ],
  templateUrl: './create-level.component.html',
  styleUrls: ['./create-level.component.scss']
})
export class CreateLevelComponent implements OnInit {
  levelForm: UntypedFormGroup;
  learningCourses: LearningCourse[] = [];
  modules: Module[] = [];
  knowledgeAreas: KnowledgeArea[] = [];
  polls: Poll[] = [];
  selectedCourseId: number | null = null;

  readonly contentTypes = [
    { value: 'content', label: 'Content' },
    { value: 'quiz', label: 'Quiz' },
    { value: 'poll', label: 'Poll' }
  ];

  readonly headerTypes = [
    { value: 'top-picture-text', label: 'Top Picture + Text' },
    { value: 'movie', label: 'Movie' },
    { value: 'free-format', label: 'Free Format' }
  ];

  editorInit = {
    height: 300,
    menubar: false,
    plugins: [
      'advlist autolink lists link image charmap print preview anchor',
      'searchreplace visualblocks code fullscreen',
      'insertdatetime media table paste code help wordcount'
    ],
    toolbar:
      'undo redo | formatselect | bold italic backcolor | ' +
      'alignleft aligncenter alignright alignjustify | ' +
      'bullist numlist outdent indent | removeformat | help',
    content_style: 'body { color: #96a2b4; }'
  };

  headerImageFile: File | null = null;
  headerImageName: string | null = null;
  movieFile: File | null = null;
  movieFileName: string | null = null;

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private learnService: LearnService
  ) {
    this.levelForm = this.createLevelForm();
  }

  ngOnInit(): void {
    this.loadLearningCourses();
    this.loadKnowledgeAreas();
    this.loadPolls();
    this.handleContentTypeChanges();
    this.handleHeaderTypeChanges();
    this.handleMovieSourceChanges();
    console.log('Create Level Component initialized');
  }

  private createLevelForm(): UntypedFormGroup {
    return this.fb.group({
      selectedLearn: ['', [Validators.required]],
      selectedModule: ['', [Validators.required]],
      levelName: ['', [Validators.required, Validators.maxLength(150)]],
      contentType: ['content', [Validators.required]],
      headerType: ['top-picture-text', [Validators.required]],
      knowledgeArea: [''],
      category: [''],
      numberOfQuestions: [0, [Validators.min(0)]],
      poll: [''],
      status: [true],
      headerImage: [null],
      htmlAbove: [''],
      htmlBelow: [''],
      movieSource: ['upload'],
      movieExternalLink: [''],
      movieFileName: [null],
      freeFormatContent: ['']
    });
  }

  private handleContentTypeChanges(): void {
    this.levelForm.get('contentType')?.valueChanges.subscribe((type) => {
      this.updateValidatorsForContentType(type);
    });
    // Initialize validators based on default value
    const currentType = this.levelForm.get('contentType')?.value;
    this.updateValidatorsForContentType(currentType);
  }

  private handleHeaderTypeChanges(): void {
    this.levelForm.get('headerType')?.valueChanges.subscribe((type) => {
      this.updateValidatorsForHeaderType(type);
    });
    const currentHeaderType = this.levelForm.get('headerType')?.value;
    this.updateValidatorsForHeaderType(currentHeaderType);
  }

  private handleMovieSourceChanges(): void {
    this.levelForm.get('movieSource')?.valueChanges.subscribe((source) => {
      this.updateMovieSourceValidators(source);
    });
    const currentSource = this.levelForm.get('movieSource')?.value;
    this.updateMovieSourceValidators(currentSource);
  }

  private updateValidatorsForContentType(type: string): void {
    const headerTypeControl = this.levelForm.get('headerType');
    const knowledgeAreaControl = this.levelForm.get('knowledgeArea');
    const categoryControl = this.levelForm.get('category');
    const numberOfQuestionsControl = this.levelForm.get('numberOfQuestions');
    const pollControl = this.levelForm.get('poll');

    if (type === 'content') {
      headerTypeControl?.setValidators([Validators.required]);
      if (!headerTypeControl?.value) {
        headerTypeControl?.setValue('top-picture-text', { emitEvent: false });
      }
      knowledgeAreaControl?.clearValidators();
      categoryControl?.clearValidators();
      pollControl?.clearValidators();
      knowledgeAreaControl?.setValue(null, { emitEvent: false });
      categoryControl?.setValue(null, { emitEvent: false });
      pollControl?.setValue(null, { emitEvent: false });
      numberOfQuestionsControl?.setValue(0, { emitEvent: false });
      this.updateValidatorsForHeaderType(this.levelForm.get('headerType')?.value);
    }

    if (type === 'quiz') {
      headerTypeControl?.clearValidators();
      headerTypeControl?.setValue(null);
      knowledgeAreaControl?.setValidators([Validators.required]);
      categoryControl?.setValidators([Validators.required]);
      numberOfQuestionsControl?.setValidators([Validators.required, Validators.min(1)]);
      pollControl?.clearValidators();
      pollControl?.setValue(null);
      this.updateValidatorsForHeaderType(null);
    }

    if (type === 'poll') {
      headerTypeControl?.clearValidators();
      headerTypeControl?.setValue(null);
      knowledgeAreaControl?.clearValidators();
      knowledgeAreaControl?.setValue(null);
      categoryControl?.clearValidators();
      categoryControl?.setValue(null);
      numberOfQuestionsControl?.clearValidators();
      numberOfQuestionsControl?.setValue(0);
      pollControl?.setValidators([Validators.required]);
      pollControl?.setValue(null, { emitEvent: false });
      this.updateValidatorsForHeaderType(null);
    }

    headerTypeControl?.updateValueAndValidity({ emitEvent: false });
    knowledgeAreaControl?.updateValueAndValidity({ emitEvent: false });
    categoryControl?.updateValueAndValidity({ emitEvent: false });
    numberOfQuestionsControl?.updateValueAndValidity({ emitEvent: false });
    pollControl?.updateValueAndValidity({ emitEvent: false });
  }

  private updateValidatorsForHeaderType(type: string | null): void {
    const contentType = this.levelForm.get('contentType')?.value;
    const headerImageControl = this.levelForm.get('headerImage');
    const movieSourceControl = this.levelForm.get('movieSource');
    const movieExternalLinkControl = this.levelForm.get('movieExternalLink');
    const movieFileNameControl = this.levelForm.get('movieFileName');
    const freeFormatControl = this.levelForm.get('freeFormatContent');

    headerImageControl?.clearValidators();
    movieSourceControl?.clearValidators();
    movieExternalLinkControl?.clearValidators();
    movieFileNameControl?.clearValidators();
    freeFormatControl?.clearValidators();

    if (contentType !== 'content') {
      movieSourceControl?.setValue('upload', { emitEvent: false });
      headerImageControl?.setValue(null, { emitEvent: false });
      movieExternalLinkControl?.setValue('', { emitEvent: false });
      movieFileNameControl?.setValue(null, { emitEvent: false });
      freeFormatControl?.setValue('', { emitEvent: false });
      this.headerImageFile = null;
      this.headerImageName = null;
      this.movieFile = null;
      this.movieFileName = null;

      headerImageControl?.updateValueAndValidity({ emitEvent: false });
      movieSourceControl?.updateValueAndValidity({ emitEvent: false });
      movieExternalLinkControl?.updateValueAndValidity({ emitEvent: false });
      movieFileNameControl?.updateValueAndValidity({ emitEvent: false });
      freeFormatControl?.updateValueAndValidity({ emitEvent: false });
      return;
    }

    if (type === 'top-picture-text') {
      headerImageControl?.setValidators([Validators.required]);
    }

    if (type === 'movie') {
      movieSourceControl?.setValidators([Validators.required]);
      const currentSource = movieSourceControl?.value || 'upload';
      this.updateMovieSourceValidators(currentSource);
    }

    if (type === 'free-format') {
      freeFormatControl?.setValidators([Validators.required]);
    }

    if (type !== 'top-picture-text') {
      this.headerImageFile = null;
      this.headerImageName = null;
      headerImageControl?.setValue(null, { emitEvent: false });
    }

    if (type !== 'movie') {
      this.movieFile = null;
      this.movieFileName = null;
      movieSourceControl?.setValue('upload', { emitEvent: false });
      movieFileNameControl?.setValue(null, { emitEvent: false });
      movieExternalLinkControl?.setValue('', { emitEvent: false });
    }

    if (type !== 'free-format') {
      freeFormatControl?.setValue('', { emitEvent: false });
    }

    headerImageControl?.updateValueAndValidity({ emitEvent: false });
    movieSourceControl?.updateValueAndValidity({ emitEvent: false });
    movieExternalLinkControl?.updateValueAndValidity({ emitEvent: false });
    movieFileNameControl?.updateValueAndValidity({ emitEvent: false });
    freeFormatControl?.updateValueAndValidity({ emitEvent: false });
  }

  private updateMovieSourceValidators(source: string): void {
    const isMovieHeader = this.levelForm.get('headerType')?.value === 'movie';
    const isContent = this.levelForm.get('contentType')?.value === 'content';
    const movieExternalLinkControl = this.levelForm.get('movieExternalLink');
    const movieFileNameControl = this.levelForm.get('movieFileName');

    if (!isMovieHeader || !isContent) {
      movieExternalLinkControl?.clearValidators();
      movieFileNameControl?.clearValidators();
      movieExternalLinkControl?.updateValueAndValidity({ emitEvent: false });
      movieFileNameControl?.updateValueAndValidity({ emitEvent: false });
      return;
    }

    if (source === 'upload') {
      movieFileNameControl?.setValidators([Validators.required]);
      movieExternalLinkControl?.clearValidators();
      movieExternalLinkControl?.setValue('', { emitEvent: false });
    } else {
      movieExternalLinkControl?.setValidators([Validators.required]);
      movieFileNameControl?.clearValidators();
      movieFileNameControl?.setValue(null, { emitEvent: false });
      this.movieFile = null;
      this.movieFileName = null;
    }

    movieExternalLinkControl?.updateValueAndValidity({ emitEvent: false });
    movieFileNameControl?.updateValueAndValidity({ emitEvent: false });
  }

  loadLearningCourses() {
    this.learnService.getLearningCourses().subscribe({
      next: (courses) => {
        this.learningCourses = courses;
      },
      error: (err) => {
        this.snackBar.open('Error loading learning courses', 'Close', { duration: 2000 });
        console.error(err);
      }
    });
  }

  loadKnowledgeAreas() {
    this.learnService.getAllKnowledgeAreas().subscribe({
      next: (areas) => {
        this.knowledgeAreas = areas;
      },
      error: (err) => {
        this.snackBar.open('Error loading knowledge areas', 'Close', { duration: 2000 });
        console.error(err);
      }
    });
  }

  loadPolls() {
    this.learnService.getPolls().subscribe({
      next: (polls) => {
        this.polls = polls;
      },
      error: (err) => {
        this.snackBar.open('Error loading polls', 'Close', { duration: 2000 });
        console.error(err);
      }
    });
  }

  onCourseSelectionChange(courseId: number) {
    console.log('Course selected:', courseId);
    this.selectedCourseId = courseId;
    this.levelForm.get('selectedModule')?.setValue(null);
    this.modules = []; // Clear existing modules
    this.loadModulesForCourse(courseId);
  }

  loadModulesForCourse(courseId: number) {
    this.learnService.getModulesForCourse(courseId).subscribe({
      next: (response) => {
        console.log('Modules API response:', response);
        // The response structure is { status_code: 200, message: "Success", data: { modules: [...] } }
        if (response && response.data && response.data.modules) {
          this.modules = response.data.modules;
          console.log('Loaded modules:', this.modules);
        } else {
          this.modules = [];
          console.log('No modules found in response');
        }
      },
      error: (err) => {
        this.snackBar.open('Error loading modules', 'Close', { duration: 2000 });
        console.error('Error loading modules:', err);
      }
    });
  }

  onSubmit(): void {
    if (this.levelForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const formValue = this.levelForm.getRawValue();
    const contentType = formValue.contentType;
    
    const payload = {
      course_id: formValue.selectedLearn,
      module_id: formValue.selectedModule,
      level_name: formValue.levelName,
      content_type: contentType,
      status: formValue.status ? 1 : 0,
      header_type: contentType === 'content' ? formValue.headerType : null,
      knowledge_area_id: contentType === 'quiz' ? formValue.knowledgeArea : null,
      category: contentType === 'quiz' ? formValue.category : null,
      number_of_questions:
        contentType === 'quiz' ? Number(formValue.numberOfQuestions) || 0 : null,
      poll_id: contentType === 'poll' ? formValue.poll : null,
      html_above: contentType === 'content' ? formValue.htmlAbove : null,
      html_below: contentType === 'content' ? formValue.htmlBelow : null,
      movie_source: contentType === 'content' && formValue.headerType === 'movie' ? formValue.movieSource : null,
      movie_external_link:
        contentType === 'content' && formValue.headerType === 'movie' && formValue.movieSource === 'external'
          ? formValue.movieExternalLink
          : null,
      free_format_content:
        contentType === 'content' && formValue.headerType === 'free-format'
          ? formValue.freeFormatContent
          : null,
      header_image: null as File | null,
      movie_file: null as File | null
    };

    if (contentType === 'content') {
      if (formValue.headerType === 'top-picture-text') {
        payload.header_image = this.headerImageFile;
      }

      if (formValue.headerType === 'movie' && formValue.movieSource === 'upload') {
        payload.movie_file = this.movieFile;
      }
    }

    console.log('Level creation payload:', payload);
    
    // TODO: Implement actual API call when endpoint is available
    this.snackBar.open('Level created successfully', 'Close', { duration: 2000 });
    this.router.navigate(['/admin/learn/list']);
  }

  onHeaderTypeSelect(type: string): void {
    this.levelForm.get('headerType')?.setValue(type);
  }

  get contentTypeIndex(): number {
    const currentType = this.levelForm.get('contentType')?.value;
    const index = this.contentTypes.findIndex(type => type.value === currentType);
    return index >= 0 ? index : 0;
  }

  onContentTypeTabChange(index: number): void {
    const selectedType = this.contentTypes[index]?.value;
    if (selectedType) {
      this.levelForm.get('contentType')?.setValue(selectedType);
    }
  }

  onHeaderImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.headerImageFile = file;
    this.headerImageName = file ? file.name : null;
    this.levelForm.get('headerImage')?.setValue(file ? file.name : null);
  }

  onMovieFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    this.movieFile = file;
    this.movieFileName = file ? file.name : null;
    this.levelForm.get('movieFileName')?.setValue(file ? file.name : null);
  }

  isContentTypeSelected(type: string): boolean {
    return this.levelForm.get('contentType')?.value === type;
  }

  isHeaderTypeSelected(type: string): boolean {
    return this.levelForm.get('headerType')?.value === type;
  }

  getSelectedCourseName(): string {
    const courseId = this.levelForm.get('selectedLearn')?.value;
    const course = this.learningCourses.find(c => c.course_id === courseId);
    return course ? course.course_name : '-';
  }

  getSelectedModuleName(): string {
    const moduleId = this.levelForm.get('selectedModule')?.value;
    const module = this.modules.find(m => m.module_id === moduleId);
    return module ? module.module_name : '-';
  }

  getSelectedKnowledgeAreaName(): string {
    const areaId = this.levelForm.get('knowledgeArea')?.value;
    const area = this.knowledgeAreas.find(a => a.knowledge_area_id === areaId);
    return area ? area.knowledge_area_name : '-';
  }

  getSelectedPollTitle(): string {
    const pollId = this.levelForm.get('poll')?.value;
    const poll = this.polls.find(p => p.poll_id === pollId);
    return poll ? poll.poll_title : '-';
  }

  getContentTypeLabel(): string {
    const type = this.levelForm.get('contentType')?.value;
    const contentType = this.contentTypes.find(c => c.value === type);
    return contentType ? contentType.label : '-';
  }

  getHeaderTypeLabel(): string {
    const headerType = this.levelForm.get('headerType')?.value;
    if (!headerType) {
      return '-';
    }
    const header = this.headerTypes.find(h => h.value === headerType);
    return header ? header.label : '-';
  }

  getNumberOfQuestions(): number {
    return this.levelForm.get('numberOfQuestions')?.value || 0;
  }

  isStatusActive(): boolean {
    return this.levelForm.get('status')?.value === true;
  }

  onCancel(): void {
    this.router.navigate(['/admin/learn/list']);
  }

  private markFormGroupTouched() {
    Object.keys(this.levelForm.controls).forEach(key => {
      const control = this.levelForm.get(key);
      control?.markAsTouched();
    });
  }
}