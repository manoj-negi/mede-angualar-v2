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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { EditorModule } from '@tinymce/tinymce-angular';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NewsService } from '../list-news/news.service';
import { News } from '../list-news/news.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-news',
  standalone: true,
  templateUrl: './edit-news.component.html',
  styleUrls: ['./edit-news.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatSelectModule,
    MatRadioModule,
    MatTabsModule,
    MatIconModule,
    MatSlideToggleModule,
    BreadcrumbComponent,
    EditorModule,
    TranslateModule,
  ],
})
export class EditNewsComponent implements OnInit {
  newsForm: UntypedFormGroup;
  newsId: string | null;

  // ✅ TinyMCE config (moved outside methods)
  editorInit = {
    height: 400,
    menubar: false,
    plugins: [
      'advlist autolink lists link image charmap print preview anchor',
      'searchreplace visualblocks code fullscreen',
      'insertdatetime media table paste code help wordcount',
    ],
    toolbar:
      'undo redo | formatselect | bold italic backcolor | ' +
      'alignleft aligncenter alignright alignjustify | ' +
      'bullist numlist outdent indent | removeformat | help',
    content_style: 'body { color: #96a2b4; }'
  };
  departments: any[] = [];
  roles: any[] = [];
  news: News[] = [];
  selectedImage: string | null = null;
  selectedAttachments: File[] = [];
  uploadedAttachments: any[] = [];
  selectedAttachmentNames: string[] = [];
  selectedValue: string = '1';

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private newsService: NewsService,
    private translate: TranslateService
  ) {
    this.newsForm = this.createNewsForm();
    this.newsId = null;
  }

  /** Breadcrumb link for current edit page (used in template) */
  get editNewsBreadcrumbLink(): string | null {
    return this.newsId ? `/admin/news/edit-news/${this.newsId}` : null;
  }

  ngOnInit(): void {
    this.newsId = this.route.snapshot.paramMap.get('id');
    this.loadNewsData();
    this.loadRoles();
    this.loadDepartments();
    
    // Handle "All Departments" toggle
    this.newsForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      const deptControl = this.newsForm.get('department_id');
      if (checked) {
        // Select all departments
        const allDeptIds = this.departments.map(dept => dept.department_id);
        deptControl?.setValue(allDeptIds);
      } else {
        // Clear selection when toggle is off
        deptControl?.setValue([]);
      }
    });
    
    // Handle "All Roles" toggle
    this.newsForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      const roleControl = this.newsForm.get('user_role_id');
      if (checked) {
        // Select all roles
        const allRoleIds = this.roles.map(role => role.user_role_id);
        roleControl?.setValue(allRoleIds);
      } else {
        // Clear selection when toggle is off
        roleControl?.setValue([]);
      }
    });
  }

  private createNewsForm(): UntypedFormGroup {
    return this.fb.group({
      id: [''],
      title: ['', [Validators.required, Validators.maxLength(150)]],
      news_sub_title: ['', [Validators.required, Validators.maxLength(150)]],
      owner_name: ['', [Validators.required, Validators.maxLength(150)]],
      department_id: [[]],
      user_role_id: [[]],
      allDepartments: [false],
      allRoles: [false],
      description: ['', [Validators.required]],
      image: [''], // Add image form control
    });
  }

  loadNewsData() {
    if (!this.newsId) {
      console.log('No news ID provided for loading data');
      return;
    }
    
    console.log('Loading news data for ID:', this.newsId);
    this.newsService.getNewsById(this.newsId).subscribe(response => {
      console.log('News API response:', response);
      
      if (response.data) {
        const newsData = response.data;
        console.log('News data:', newsData);
        
        this.newsForm.patchValue({
          id: newsData.news_id,
          title: newsData.title,
          news_sub_title: newsData.news_sub_title,
          owner_name: newsData.owner_name,
          department_id: Array.isArray(newsData.department_id) ? newsData.department_id : (newsData.department_id ? [newsData.department_id] : []),
          user_role_id: Array.isArray(newsData.user_role_id) ? newsData.user_role_id : (newsData.user_role_id ? [newsData.user_role_id] : []),
          allDepartments: false, // Default to false
          allRoles: false, // Default to false
          description: newsData.description || newsData.html_description,
          image: newsData.image
        });
        
        console.log('Form patched with data:', this.newsForm.value);
        
        if (newsData.image) {
          this.selectedImage = newsData.image;
        }
      } else {
        console.log('No data in response');
      }
    }, error => {
      console.error('Error loading news data:', error);
    });
  }

  loadRoles() {
    this.newsService.getRoles().subscribe(response => {
      // Based on legacy CMS, the response structure is { data: [...] }
      if (response.data && Array.isArray(response.data)) {
        this.roles = response.data;
      } else if (Array.isArray(response)) {
        this.roles = response;
      } else {
        this.roles = [];
      }
    }, error => {
      console.error('Error loading roles:', error);
      this.roles = [];
    });
  }

  loadDepartments() {
    this.newsService.getDepartments().subscribe(response => {
      // Based on legacy CMS, the response structure is { data: [...] }
      if (response.data && Array.isArray(response.data)) {
        this.departments = response.data;
      } else if (Array.isArray(response)) {
        this.departments = response;
      } else {
        this.departments = [];
      }
    }, error => {
      console.error('Error loading departments:', error);
      this.departments = [];
    });
  }


  onSubmit(): void {
    if (this.newsForm.invalid) {
      this.markFormGroupTouched();
      return;
    }
    
    if (!this.newsId) {
      return;
    }

    const formValue = this.newsForm.value;
    const payload = {
      title: formValue.title,
      description: formValue.description,
      html_description: formValue.description,
      image: formValue.image || 'default-news-image.png',
      department_id: Array.isArray(formValue.department_id) ? formValue.department_id : [formValue.department_id].filter(Boolean),
      news_sub_title: formValue.news_sub_title,
      owner_name: formValue.owner_name,
      news_attachments: this.uploadedAttachments || [],
      is_company_specific: 0,
      is_active: 1,
      user_role_id: Array.isArray(formValue.user_role_id) ? formValue.user_role_id : [formValue.user_role_id].filter(Boolean)
    };

    this.newsService.updateNews(this.newsId, payload).subscribe({
      next: (response) => {
        this.showSnack('NEWS_FORM.MESSAGES.UPDATE_SUCCESS');
        this.router.navigate(['/admin/news/list']);
      },
      error: (err) => {
        this.showSnack('NEWS_FORM.MESSAGES.UPDATE_ERROR');
        console.error(err);
      },
    });
  }

  private markFormGroupTouched() {
    Object.keys(this.newsForm.controls).forEach(key => {
      const control = this.newsForm.get(key);
      control?.markAsTouched();
      
      if (control?.invalid) {
        console.log(`Field ${key} is invalid:`, control.errors);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/news/list']);
  }

  onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.selectedImage = file.name;
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    this.newsService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.data && response.data.name) {
          // Use the filename instead of the full URL
          const imageName = response.data.name;
          this.selectedImage = imageName;
          // Update the form control with the uploaded image filename
          this.newsForm.patchValue({ image: imageName });
          console.log('Updated form image field to:', imageName);
          console.log('Form image field after patch:', this.newsForm.get('image')?.value);
        }
        this.showSnack('NEWS_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS');
      },
      error: (err) => {
        console.error('Upload error:', err);
        this.showSnack('NEWS_FORM.MESSAGES.IMAGE_UPLOAD_ERROR');
      },
    });
  }

  onFileUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.selectedAttachments = files;
    this.selectedAttachmentNames = files.map(f => f.name);
    
    // Upload files immediately
    this.uploadFiles();
  }

  uploadFiles() {
    if (this.selectedAttachments.length === 0) return;
    
    this.selectedAttachments.forEach(file => {
      const formData = new FormData();
      formData.append('name', file.name);
      formData.append('avatar', file);
      
      this.newsService.uploadFile(formData).subscribe({
        next: (response: any) => {
          if (response.data) {
            this.uploadedAttachments.push({
              file_name: response.data.name,
              file_type: this.getFileType(file.name),
              original_name: file.name
            });
          }
        },
        error: (error: any) => {
          console.error('File upload failed:', error);
          this.showSnack('NEWS_FORM.MESSAGES.FILE_UPLOAD_ERROR', { filename: file.name });
        }
      });
    });
  }

  private getFileType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toUpperCase();
    return extension || 'FILE';
  }

  onSelectionChange(event: any) {
    console.log("Selected:", event.value);
    this.selectedValue = event.value;
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 2000 }
    );
  }
}
