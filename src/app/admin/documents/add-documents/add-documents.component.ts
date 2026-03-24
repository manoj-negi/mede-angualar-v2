import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { DocumentsService } from '../list-documents/documents.service';
import { Document } from '../list-documents/documents.model';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-documents',
  templateUrl: './add-documents.component.html',
  styleUrls: ['./add-documents.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatRadioModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatCheckboxModule,
    MatCardModule,
    MatTabsModule,
    MatIconModule,
    BreadcrumbComponent,
    TranslateModule
  ],
})
export class AddDocumentsComponent implements OnInit {
  documentForm: FormGroup;
  departments: any[] = [];
  roles: any[] = [];
  tags: any[] = [];
  selectedAssignment: 'departments' | 'roles' = 'departments';
  selectedFileName = '';
  uploadedFileName = '';
  uploadedFilePath = '';
  selectedFile: File | null = null;

  breadscrums = [
    {
      title: 'DOCUMENTS_FORM.ADD.BREADCRUMB.TITLE',
      items: ['DOCUMENTS_FORM.ADD.BREADCRUMB.ITEMS'],
      active: 'DOCUMENTS_FORM.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/documents/list'],
      activeItemLink: '/admin/documents/add-documents',
    },
  ];

  constructor(
    private fb: FormBuilder,
    private documentsService: DocumentsService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {
    this.documentForm = this.createDocumentForm();
  }

  private createDocumentForm(): FormGroup {
    return this.fb.group({
      documentTitle: ['', [Validators.required, Validators.maxLength(150)]],
      documentDescription: ['', [Validators.required, Validators.maxLength(150)]],
      fileType: ['PDF', [Validators.required]],
      fileName: [''],
      documentStatus: ['information', [Validators.required]],
      tags: [[]],
      assignBy: ['departments'],
      allDepartments: [false],
      department: [[]],
      allRoles: [false],
      role: [[]],
      isActive: [true],
    });
  }

  ngOnInit(): void {
    this.loadDepartments();
    this.loadRoles();
    this.loadTags();
    this.setupFormSubscriptions();
  }

  loadDepartments(): void {
    this.documentsService.getDepartments().subscribe({
      next: (data) => {
        this.departments = data || [];
        this.applyDepartmentSelection(this.documentForm.get('allDepartments')?.value);
      },
      error: (err) => {
        console.error('Error loading departments:', err);
      }
    });
  }

  loadRoles(): void {
    this.documentsService.getRoles().subscribe({
      next: (data) => {
        this.roles = data || [];
        this.applyRoleSelection(this.documentForm.get('allRoles')?.value);
      },
      error: (err) => {
        console.error('Error loading roles:', err);
      }
    });
  }

  loadTags(): void {
    this.documentsService.getTags().subscribe({
      next: (data) => {
        this.tags = data || [];
      },
      error: (err) => {
        console.error('Error loading tags:', err);
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.selectedFile = file;
      this.selectedFileName = file.name;
      this.uploadedFileName = file.name;
      this.documentForm.patchValue({ fileName: file.name });
      
      // Upload the file immediately
      this.uploadFile(file);
    }
  }

  uploadFile(file: File): void {
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    
    this.documentsService.uploadFile(formData).subscribe({
      next: (response) => {
        console.log('File upload success:', response);
        if (response.data && response.data.name) {
          this.uploadedFilePath = response.data.name;
          this.snackBar.open(
            this.translate.instant('DOCUMENTS_FORM.MESSAGES.FILE_UPLOAD_SUCCESS'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 2000 }
          );
        } else if (response.name) {
          // Fallback if response structure is different
          this.uploadedFilePath = response.name;
          this.snackBar.open(
            this.translate.instant('DOCUMENTS_FORM.MESSAGES.FILE_UPLOAD_SUCCESS'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 2000 }
          );
        }
      },
      error: (err) => {
        console.error('File upload error:', err);
        this.snackBar.open(
          this.translate.instant('DOCUMENTS_FORM.MESSAGES.FILE_UPLOAD_ERROR'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 2000 }
        );
        this.selectedFile = null;
        this.selectedFileName = '';
        this.uploadedFileName = '';
        this.uploadedFilePath = '';
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/documents/list']);
  }

  onPublish(): void {
    if (this.documentForm.valid) {
      // Check if file is uploaded
      if (!this.uploadedFilePath && this.selectedFile) {
        this.snackBar.open(
          this.translate.instant('DOCUMENTS_FORM.MESSAGES.WAIT_FOR_UPLOAD'),
          this.translate.instant('COMMON.CLOSE'),
          { duration: 3000 }
        );
        return;
      }

      const formValue = this.documentForm.value;
      
      // Build department_id array
      const departmentIds: number[] = [];
      if (this.selectedAssignment === 'departments' && !formValue.allDepartments) {
        const deptValues = formValue.department || [];
        if (Array.isArray(deptValues) && deptValues.length > 0) {
          departmentIds.push(...deptValues);
        }
      }

      // Build user_role_id array
      const userRoleIds: number[] = [];
      if (this.selectedAssignment === 'roles' && !formValue.allRoles) {
        const roleValues = formValue.role || [];
        if (Array.isArray(roleValues) && roleValues.length > 0) {
          userRoleIds.push(...roleValues);
        }
      }

      // Extract tag IDs from selected tags
      const tagIds: number[] = [];
      const selectedTags = formValue.tags || [];
      if (Array.isArray(selectedTags) && selectedTags.length > 0) {
        selectedTags.forEach((tag: any) => {
          if (typeof tag === 'number') {
            tagIds.push(tag);
          } else if (tag && (tag.document_tag_id || tag.id)) {
            tagIds.push(tag.document_tag_id || tag.id);
          }
        });
      }

      // Build payload matching the exact structure
      const payload: any = {
        document_title: formValue.documentTitle,
        document_description: formValue.documentDescription,
        department_id: departmentIds,
        document_file_name: this.uploadedFileName || this.selectedFileName || '',
        document_file_path: this.uploadedFilePath || '',
        document_tag_id: tagIds,
        document_type: this.getDocumentTypeNumber(formValue.fileType),
        is_active: formValue.isActive ? 1 : 0,
        is_company_specific: 0,
        is_signed: 0,
        user_role_id: userRoleIds,
      };

      console.log('Submitting Document Data:', payload);

      this.documentsService.addDocument(payload).subscribe({
        next: (response) => {
          this.snackBar.open(
            this.translate.instant('DOCUMENTS_FORM.MESSAGES.CREATE_SUCCESS'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          this.router.navigate(['/admin/documents/list']);
        },
        error: (err) => {
          this.snackBar.open(
            this.translate.instant('DOCUMENTS_FORM.MESSAGES.CREATE_ERROR'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          console.error('Create document error:', err);
        }
      });
    } else {
      this.documentForm.markAllAsTouched();
      this.snackBar.open(
        this.translate.instant('DOCUMENTS_FORM.MESSAGES.FORM_INVALID'),
        this.translate.instant('COMMON.CLOSE'),
        { duration: 3000 }
      );
    }
  }

  private getDocumentTypeNumber(fileType: string): number {
    const typeMap: { [key: string]: number } = {
      'PDF': 1,
      'PPT': 2,
      'DOC': 3,
      'EXCEL': 4,
      'MOVIE': 5,
      'YOUTUBE': 6
    };
    return typeMap[fileType] || 1;
  }

  get summaryDepartments(): string {
    if (this.documentForm.get('allDepartments')?.value) {
      return this.translate.instant('DOCUMENTS_FORM.SUMMARY.ALL_DEPARTMENTS');
    }
    const selected: number[] = this.documentForm.get('department')?.value || [];
    if (!selected.length) {
      return this.translate.instant('COMMON.NONE');
    }
    const selectedNames = selected
      .map(id => this.departments.find(d => d.department_id === id)?.department_name)
      .filter(Boolean);
    return selectedNames.length > 0 
      ? selectedNames.join(', ') 
      : this.translate.instant('DOCUMENTS_FORM.SUMMARY.DEPARTMENTS_SELECTED', { count: selected.length });
  }

  get summaryRoles(): string {
    if (this.documentForm.get('allRoles')?.value) {
      return this.translate.instant('DOCUMENTS_FORM.SUMMARY.ALL_ROLES');
    }
    const selected: number[] = this.documentForm.get('role')?.value || [];
    if (!selected.length) {
      return this.translate.instant('COMMON.NONE');
    }
    const selectedNames = selected
      .map(id => this.roles.find(r => r.user_role_id === id)?.user_role_name)
      .filter(Boolean);
    return selectedNames.length > 0 
      ? selectedNames.join(', ') 
      : this.translate.instant('DOCUMENTS_FORM.SUMMARY.ROLES_SELECTED', { count: selected.length });
  }

  get summaryTags(): string {
    const selected: any[] = this.documentForm.get('tags')?.value || [];
    if (!selected.length) {
      return '-';
    }
    if (typeof selected[0] === 'object' && selected[0].tag_name) {
      return selected.map(t => t.tag_name).join(', ');
    }
    return selected.join(', ');
  }

  private setupFormSubscriptions(): void {
    this.selectedAssignment = this.documentForm.get('assignBy')?.value || 'departments';

    this.documentForm.get('assignBy')?.valueChanges.subscribe((value: 'departments' | 'roles') => {
      this.selectedAssignment = value;
      this.syncAssignmentControls(value);
    });

    this.documentForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      this.applyDepartmentSelection(checked);
    });

    this.documentForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      this.applyRoleSelection(checked);
    });

    this.syncAssignmentControls(this.selectedAssignment);
    this.applyDepartmentSelection(this.documentForm.get('allDepartments')?.value);
  }

  private syncAssignmentControls(value: 'departments' | 'roles'): void {
    const departmentControl = this.documentForm.get('department');
    const roleControl = this.documentForm.get('role');

    if (value === 'departments') {
      roleControl?.setValue([], { emitEvent: false });
      this.documentForm.get('allRoles')?.setValue(false, { emitEvent: false });
      roleControl?.enable({ emitEvent: false });
      departmentControl?.enable({ emitEvent: false });
      this.applyRoleSelection(false);
      this.applyDepartmentSelection(this.documentForm.get('allDepartments')?.value);
    } else {
      departmentControl?.setValue([], { emitEvent: false });
      this.documentForm.get('allDepartments')?.setValue(false, { emitEvent: false });
      departmentControl?.enable({ emitEvent: false });
      roleControl?.enable({ emitEvent: false });
      this.applyDepartmentSelection(false);
      this.applyRoleSelection(this.documentForm.get('allRoles')?.value);
    }
  }

  private applyDepartmentSelection(checked: boolean): void {
    const deptControl = this.documentForm.get('department');
    if (!deptControl) {
      return;
    }

    if (this.selectedAssignment !== 'departments') {
      deptControl.disable({ emitEvent: false });
      deptControl.setValue([], { emitEvent: false });
      return;
    }

    if (checked) {
      const allIds = this.departments.map((dept) => dept.department_id);
      deptControl.setValue(allIds, { emitEvent: false });
      deptControl.disable({ emitEvent: false });
    } else {
      deptControl.enable({ emitEvent: false });
      if (!Array.isArray(deptControl.value)) {
        deptControl.setValue([], { emitEvent: false });
      }
    }
  }

  private applyRoleSelection(checked: boolean): void {
    const roleControl = this.documentForm.get('role');
    if (!roleControl) {
      return;
    }

    if (this.selectedAssignment !== 'roles') {
      roleControl.disable({ emitEvent: false });
      roleControl.setValue([], { emitEvent: false });
      return;
    }

    if (checked) {
      const allIds = this.roles.map((role) => role.user_role_id);
      roleControl.setValue(allIds, { emitEvent: false });
      roleControl.disable({ emitEvent: false });
    } else {
      roleControl.enable({ emitEvent: false });
      if (!Array.isArray(roleControl.value)) {
        roleControl.setValue([], { emitEvent: false });
      }
    }
  }
}
