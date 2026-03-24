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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LearnService } from '../learn.service';
import { LearnDataService } from '../learn-data.service';
import { Course } from '../learn.model';
import { take } from 'rxjs/operators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

interface KnowledgeArea {
  knowledge_area_id: number;
  knowledge_area_name: string;
}

interface Department {
  department_id: number;
  department_name: string;
}

interface Role {
  user_role_id: number;
  user_role_name: string;
}

@Component({
    selector: 'app-edit-learn',
    templateUrl: './edit-learn.component.html',
    styleUrls: ['./edit-learn.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        BreadcrumbComponent,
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
        MatProgressSpinnerModule,
        TranslateModule,
    ]
})
export class EditLearnComponent implements OnInit {
  learnForm: UntypedFormGroup;
  knowledgeAreas: KnowledgeArea[] = [];
  departments: Department[] = [];
  roles: Role[] = [];
  selectedImage: string | null = null;
  selectedValue = '1'; // Default to Departments
  courseId: number | null = null;
  isLoading = true; // Start with loading true to show loading state

  breadscrums = [
    {
      title: 'LEARN_FORM.EDIT.BREADCRUMB.TITLE',
      items: ['MENUITEMS.LEARN.TEXT'],
      active: 'LEARN_FORM.EDIT.BREADCRUMB.ACTIVE',
    },
  ];

  get editLearnBreadcrumbLink(): string {
    const id = this.courseId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/learn/edit-learn/${id}` : '/admin/learn/edit-learn';
  }

  constructor(
    private fb: UntypedFormBuilder,
    private learnService: LearnService,
    private snackBar: MatSnackBar,
    private router: Router,
    private route: ActivatedRoute,
    private learnDataService: LearnDataService,
    private translate: TranslateService
  ) {
    this.learnForm = this.createLearnForm();
  }

  ngOnInit(): void {
    // Load dropdowns first
    this.loadKnowledgeAreas();
    this.loadDepartments();
    this.loadRoles();
    
    // Load dropdown data first, then load course data
    this.loadDropdownData().then(() => {
      // Get the data from the shared service
      this.learnDataService.currentCourse.pipe(take(1)).subscribe(course => {
        if (course) {
          this.courseId = course.course_id;
          this.loadCourseData(course); // Populate form with the data
        } else {
          // This happens if the user refreshes the edit page or lands on it directly.
          // Try to get course ID from route and load from API as fallback
          this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if (id) {
              this.courseId = +id;
              console.log('Course ID from route (fallback):', this.courseId);
              // Try to load from API as fallback
              this.loadCourseDataFromAPI();
            } else {
              console.error('No course ID found in route');
              this.showSnack('LEARN_FORM.MESSAGES.MISSING_ID');
              this.router.navigate(['/admin/learn/list']);
            }
          });
        }
      });
    });
  }

  loadDropdownData(): Promise<void> {
    return new Promise((resolve) => {
      let knowledgeAreasLoaded = false;
      let deptLoaded = false;
      let roleLoaded = false;
      
      const checkComplete = () => {
        if (knowledgeAreasLoaded && deptLoaded && roleLoaded) {
          resolve();
        }
      };
      
      this.learnService.getAllKnowledgeAreas().subscribe({
        next: (response) => {
          this.knowledgeAreas = response;
          knowledgeAreasLoaded = true;
          checkComplete();
        },
        error: () => {
          knowledgeAreasLoaded = true;
          checkComplete();
        }
      });
      
      this.learnService.getDepartments().subscribe({
        next: (response) => {
          if (response.data) {
            this.departments = response.data;
          } else {
            this.departments = response;
          }
          deptLoaded = true;
          checkComplete();
        },
        error: () => {
          deptLoaded = true;
          checkComplete();
        }
      });
      
      this.learnService.getRoles().subscribe({
        next: (response) => {
          if (response.data) {
            this.roles = response.data;
          } else {
            this.roles = response;
          }
          roleLoaded = true;
          checkComplete();
        },
        error: () => {
          roleLoaded = true;
          checkComplete();
        }
      });
    });
  }

  private createLearnForm(): UntypedFormGroup {
    return this.fb.group({
      courseTitle: ['', [Validators.required, Validators.maxLength(150)]],
      courseDescription: ['', [Validators.required, Validators.maxLength(150)]],
      knowledgeArea: ['', Validators.required],
      status: ['active'],
      isLocked: ['0'], // 0 = Unlocked, 1 = Locked
      sortOrder: [0, [Validators.required, Validators.min(0)]],
      allStaff: [false],
      allDepartments: [false],
      allRoles: [false],
      department: [[]],
      role: [[]],
      userSelectionType: ['1']
    });
  }

  loadKnowledgeAreas(): void {
    this.learnService.getAllKnowledgeAreas().subscribe({
      next: (response) => {
        this.knowledgeAreas = response;
      },
      error: (error) => {
        console.error('Error loading knowledge areas:', error);
      }
    });
  }

  loadDepartments(): void {
    this.learnService.getDepartments().subscribe({
      next: (response) => {
        if (response.data) {
          this.departments = response.data;
        } else {
          this.departments = response;
        }
      },
      error: (error) => {
        console.error('Error loading departments:', error);
      }
    });
  }

  loadRoles(): void {
    this.learnService.getRoles().subscribe({
      next: (response) => {
        if (response.data) {
          this.roles = response.data;
        } else {
          this.roles = response;
        }
      },
      error: (error) => {
        console.error('Error loading roles:', error);
      }
    });
  }

  /**
   * Populates the form with the data passed from the list component.
   */
  loadCourseData(course: Course): void {
    this.isLoading = true;
    console.log('Loading course data from service:', course);
    this.populateForm(course);
    this.isLoading = false;
  }

  /**
   * Fallback method to load course data from API if service doesn't have it
   */
  loadCourseDataFromAPI(): void {
    if (!this.courseId) {
      console.error('Course ID is null or undefined');
      this.isLoading = false;
      return;
    }
    
    console.log('Loading course data from API for ID:', this.courseId);
    this.isLoading = true;
    this.learnService.getCourseById(this.courseId).subscribe({
      next: (course) => {
        console.log('Course data loaded from API:', course);
        if (course) {
          this.populateForm(course);
          this.isLoading = false;
        } else {
          console.error('Course data is null or undefined');
          this.showSnack('LEARN_FORM.MESSAGES.DATA_NOT_FOUND');
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Error loading course:', error);
        const errorMessage = error?.error?.message || error?.message || 'Unknown error';
        this.showSnack('LEARN_FORM.MESSAGES.LOAD_ERROR', { error: errorMessage });
        this.isLoading = false;
      }
    });
  }

  populateForm(course: any): void {
    // Populate basic fields
    this.learnForm.patchValue({
      courseTitle: course.course_name || course.course_title || '',
      courseDescription: course.course_description || '',
      knowledgeArea: course.knowledge_area_id || '',
      status: course.is_active === 1 ? 'active' : 'inactive',
      isLocked: course.is_locked?.toString() || '0',
      sortOrder: course.sort_order || 0,
      course_icon: course.course_icon || ''
    });

    // Set selected image
    this.selectedImage = course.course_icon || null;

    // Handle departments and roles
    let departmentIds: number[] = [];
    if (course.departments && course.departments.length > 0) {
      departmentIds = course.departments.map((d: any) => 
        typeof d === 'object' && d.department_id ? d.department_id : d
      );
    }

    let roleIds: number[] = [];
    if (course.user_roles && course.user_roles.length > 0) {
      roleIds = course.user_roles.map((r: any) => 
        typeof r === 'object' && r.user_role_id ? r.user_role_id : r
      );
    }

    if (departmentIds.length > 0) {
      this.selectedValue = '1';
      this.learnForm.patchValue({
        userSelectionType: '1',
        department: departmentIds,
        allDepartments: false
      });
    } else if (roleIds.length > 0) {
      this.selectedValue = '2';
      this.learnForm.patchValue({
        userSelectionType: '2',
        role: roleIds,
        allRoles: false
      });
    }
  }

  onSelectionChange(value: string): void {
    this.selectedValue = value;
    // Clear the opposite selection
    if (value === '1') {
      this.learnForm.get('role')?.setValue([]);
    } else {
      this.learnForm.get('department')?.setValue([]);
    }
  }

  compareById = (a: any, b: any) => a === b;

  ngAfterViewInit(): void {
    // Mirror toggle behavior: when selecting all, disable the respective select
    this.learnForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      const control = this.learnForm.get('department');
      if (checked) {
        control?.disable({ emitEvent: false });
      } else {
        control?.enable({ emitEvent: false });
      }
    });
    this.learnForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      const control = this.learnForm.get('role');
      if (checked) {
        control?.disable({ emitEvent: false });
      } else {
        control?.enable({ emitEvent: false });
      }
    });
  }

  onSubmit(): void {
    if (this.learnForm.invalid) {
      this.markFormGroupTouched();
      this.showSnack('LEARN_FORM.MESSAGES.FORM_INVALID');
      return;
    }

    if (!this.courseId) {
      this.showSnack('LEARN_FORM.MESSAGES.MISSING_ID');
      return;
    }

    const formValue = this.learnForm.getRawValue();
    
    // Construct department_ids array
    const departmentIds: any[] = [];
    const deptValues = formValue.department || [];
    if (Array.isArray(deptValues) && deptValues.length > 0 && !formValue.allDepartments) {
      departmentIds.push(...deptValues.map((id: number) => ({ department_id: id })));
    }

    // Construct user_role_ids array
    const userRoleIds: any[] = [];
    const roleValues = formValue.role || [];
    if (Array.isArray(roleValues) && roleValues.length > 0 && !formValue.allRoles) {
      userRoleIds.push(...roleValues.map((id: number) => ({ user_role_id: id })));
    }
    
    const payload: any = {
      course_name: formValue.courseTitle,
      course_description: formValue.courseDescription,
      course_icon: this.selectedImage || '',
      knowledge_area_id: formValue.knowledgeArea,
      is_active: formValue.status === 'active' ? 1 : 0,
      is_locked: parseInt(formValue.isLocked) || 0,
      sort_order: parseInt(formValue.sortOrder) || 0,
      // department_ids: departmentIds,
      // user_role_ids: userRoleIds
    };

    console.log('Learn update payload:', payload);
    
    this.isLoading = true;
    this.learnService.updateCourse(this.courseId, payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.showSnack('LEARN_FORM.MESSAGES.UPDATE_SUCCESS');
        this.router.navigate(['/admin/learn/list']);
      },
      error: (error) => {
        console.error('Error updating course:', error);
        this.isLoading = false;
        this.showSnack('LEARN_FORM.MESSAGES.UPDATE_ERROR');
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/learn/list']);
  }

  onImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    this.selectedImage = file.name;
    this.showSnack('LEARN_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS');
  }

  private markFormGroupTouched() {
    Object.keys(this.learnForm.controls).forEach(key => {
      const control = this.learnForm.get(key);
      control?.markAsTouched();
    });
  }

  getSelectedKnowledgeAreaName(): string {
    const knowledgeAreaId = this.learnForm.get('knowledgeArea')?.value;
    if (!knowledgeAreaId) return '-';
    const area = this.knowledgeAreas.find(a => a.knowledge_area_id === knowledgeAreaId);
    return area ? area.knowledge_area_name : '-';
  }

  getSelectedDepartmentsCount(): number {
    const deptValues = this.learnForm.get('department')?.value || [];
    return Array.isArray(deptValues) ? deptValues.length : 0;
  }

  getSelectedRolesCount(): number {
    const roleValues = this.learnForm.get('role')?.value || [];
    return Array.isArray(roleValues) ? roleValues.length : 0;
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}
