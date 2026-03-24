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
  selector: 'app-create-learn',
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
  templateUrl: './create-learn.component.html',
  styleUrls: ['./create-learn.component.scss']
})
export class CreateLearnComponent implements OnInit {
  learnForm: UntypedFormGroup;
  knowledgeAreas: KnowledgeArea[] = [];
  departments: Department[] = [];
  roles: Role[] = [];
  selectedImage: string | null = null;
  selectedValue = '1'; // Default to Departments
  allDepartments = false;
  allRoles = false;

  constructor(
    private fb: UntypedFormBuilder,
    private learnService: LearnService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {
    this.learnForm = this.createLearnForm();
  }

  ngOnInit(): void {
    this.loadKnowledgeAreas();
    this.loadDepartments();
    this.loadRoles();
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
        this.showSnack('LEARN_FORM.MESSAGES.LOAD_KNOWLEDGE_ERROR');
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
        this.showSnack('LEARN_FORM.MESSAGES.LOAD_DEPARTMENTS_ERROR');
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
        this.showSnack('LEARN_FORM.MESSAGES.LOAD_ROLES_ERROR');
      }
    });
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
    
    this.learnService.createCourse(payload).subscribe({
      next: () => {
        this.showSnack('LEARN_FORM.MESSAGES.CREATE_SUCCESS');
        this.router.navigate(['/admin/learn/list']);
      },
      error: () => {
        this.showSnack('LEARN_FORM.MESSAGES.CREATE_ERROR');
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

  private showSnack(messageKey: string) {
    this.snackBar.open(
      this.translate.instant(messageKey),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}