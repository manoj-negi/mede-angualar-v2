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
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { EditorModule } from '@tinymce/tinymce-angular';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NewsService } from '../list-news/news.service';
import { News } from '../list-news/news.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-news',
  standalone: true,
  templateUrl: './add-news.component.html',
  styleUrls: ['./add-news.component.scss'],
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
    MatSlideToggleModule,
    MatRadioModule,
    MatTabsModule,
    MatIconModule,
    BreadcrumbComponent,
    EditorModule,
    TranslateModule,
  ],
})
export class AddNewsComponent implements OnInit {
  newsForm: UntypedFormGroup;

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
  imagePreviewUrl: string | null = null;
  selectedAttachments: File[] = [];
  attachmentPreviewUrls: (string | null)[] = []; // Preview URLs for attachments (images only)
  uploadedAttachments: any[] = [];
  selectedAttachmentNames: string[] = [];
  selectedValue: string = '1';

  constructor(
    private fb: UntypedFormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private newsService: NewsService,
    private translate: TranslateService
  ) {
    this.newsForm = this.createNewsForm();
  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadDepartments();

    this.newsForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      const deptControl = this.newsForm.get('department');
      if (checked) {
        const allDeptIds = this.departments.map(dept => dept.department_id);
        deptControl?.setValue(allDeptIds);
      } else {
        deptControl?.setValue([]);
      }
    });

    // Handle "All Roles" toggle
    this.newsForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      const roleControl = this.newsForm.get('role');
      if (checked) {
        // Select all roles
        const allRoleIds = this.roles.map(role => role.user_role_id);
        roleControl?.setValue(allRoleIds);
      } else {
        // Clear selection when toggle is off
        roleControl?.setValue([]);
      }
    });

    // Initialize validation based on default selection
    this.updateAudienceValidation('1');
  };

  private createNewsForm(): UntypedFormGroup {
    return this.fb.group({
      id: [''],
      title: ['', [Validators.required, Validators.maxLength(150)]],
      sub_title: ['', [Validators.required, Validators.maxLength(150)]],
      author: ['', [Validators.required, Validators.maxLength(150)]],
      department: [[]],
      role: [[]],
      allDepartments: [false],
      allRoles: [false],
      pushNotification: ['yes'],     // default
      publicationTime: ['direct'],   // default
      publishDate: [''],
      image: ['', [Validators.required]], // Add image form control
      // content: ['', [Validators.required]],
      description: ['', [Validators.required]]//change

    });
  }
  loadRoles() {
    this.newsService.getRoles().subscribe(response => {
      if (response.data) {
        this.roles = response.data;
      }
    });
  }

  loadDepartments() {
    this.newsService.getDepartments().subscribe(response => {
      if (response.data) {
        this.departments = response.data;
      }
    });
  }

  onSubmit(): void {
    if (this.newsForm.invalid) return;

    const formValue = this.newsForm.value;
    const isScheduled = formValue.publicationTime === 'scheduled';

    const payload: any = {
      title: formValue.title,
      description: formValue.description,
      html_description: formValue.description, // Use description as html_description
      image: formValue.image || 'default-news-image.png', // Provide default image
      send_push: formValue.pushNotification === 'yes' ? "1" : "0", // String values
      is_scheduled: isScheduled ? 1 : 0,
      scheduled_date: isScheduled ? formValue.publishDate : new Date().toISOString().slice(0, 19).replace('T', ' '), // Provide current date if not scheduled
      department_id: Array.isArray(formValue.department) ? formValue.department : [formValue.department].filter(Boolean),
      news_sub_title: formValue.sub_title,
      owner_name: formValue.author,
      news_attachments: this.uploadedAttachments || [],
      is_company_specific: 0,
      is_active: 1, // Required field
      user_role_id: Array.isArray(formValue.role) ? formValue.role : [formValue.role].filter(Boolean)
    };

    this.newsService.addNews(payload as any).subscribe({
      next: () => {
        this.showSnack('NEWS_FORM.MESSAGES.ADD_SUCCESS');
        this.router.navigate(['/admin/news/list']);
      },
      error: (err) => {
        this.showSnack('NEWS_FORM.MESSAGES.ADD_ERROR');
        console.error(err);
      },
    });
  }
  // onPublish(): void {
  //   if (this.newsForm.invalid) return;
  //   const getNews: News = this.newsForm.value;
  //   this.newsService.addNews(getNews).subscribe({
  //     next: (response) => {
  //       console.log('Data:', response); 
  //       this.snackBar.open('News added successfully', 'Close', { duration: 2000 });
  //       this.router.navigate(['/admin/news/list']);
  //     },
  //     error: (err) => {
  //       this.snackBar.open('Error adding news', 'Close', { duration: 2000 });
  //       console.error(err);
  //     },
  //   });
  // }



  onPublish() {
    if (this.newsForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    const formValue = this.newsForm.value;
    const isScheduled = formValue.publicationTime === 'scheduled';

    console.log('Form value:', formValue);
    console.log('Image field value:', formValue.image);
    console.log('Selected image:', this.selectedImage);

    // Determine the final image filename
    const finalImageName = formValue.image || this.selectedImage || 'default-news-image.png';
    console.log('Final image filename being sent:', finalImageName);

    const payload: any = {
      title: formValue.title,
      description: formValue.description,
      html_description: formValue.description, // Use description as html_description
      image: finalImageName, // Use the image filename instead of full URL
      send_push: formValue.pushNotification === 'yes' ? "1" : "0", // String values
      is_scheduled: isScheduled ? 1 : 0,
      scheduled_date: isScheduled ? formValue.publishDate : new Date().toISOString().slice(0, 19).replace('T', ' '), // Provide current date if not scheduled
      department_id: Array.isArray(formValue.department) ? formValue.department : [formValue.department].filter(Boolean),
      news_sub_title: formValue.sub_title,
      owner_name: formValue.author,
      news_attachments: this.uploadedAttachments || [],
      is_company_specific: 0,
      is_active: 1, // Required field
      user_role_id: Array.isArray(formValue.role) ? formValue.role : [formValue.role].filter(Boolean)
    };

    console.log('Sending payload to API:', payload);

    this.newsService.addNews(payload as any).subscribe({
      next: (response) => {
        console.log('News creation response:', response);
        this.showSnack('NEWS_FORM.MESSAGES.PUBLISH_SUCCESS');
        this.router.navigate(['/admin/news/list']);
      },
      error: (err) => {
        this.showSnack('NEWS_FORM.MESSAGES.PUBLISH_ERROR');
        console.error(err);
      }
    });
  }


  onCancel(): void {
    this.router.navigate(['/admin/news/list']);
  }

  private markFormGroupTouched() {
    Object.keys(this.newsForm.controls).forEach(key => {
      const control = this.newsForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Handle image upload with inline preview, simple center-crop and compression.
   */
  async onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    const MAX_BYTES = 1 * 1024 * 1024; // 1MB
    let processedFile = file;

    // If image is large, compress/resize it before upload.
    if (file.size > MAX_BYTES && file.type.startsWith('image/')) {
      try {
        processedFile = await this.compressImage(file, 1600, 1600, 0.8);
      } catch (err) {
        console.error('Image compression failed, using original file.', err);
      }
    }

    // Generate a local preview (cropped/compressed image)
    try {
      this.imagePreviewUrl = await this.readFileAsDataUrl(processedFile);
    } catch (err) {
      console.error('Failed to create image preview.', err);
      this.imagePreviewUrl = null;
    }

    this.selectedImage = processedFile.name;

    const formData = new FormData();
    formData.append('name', processedFile.name);
    formData.append('avatar', processedFile);

    this.newsService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.data && response.data.name) {
          // Use the filename returned by the API
          const imageName = response.data.name;
          this.selectedImage = imageName;
          this.newsForm.patchValue({ image: imageName });
          console.log('Updated form image field to:', imageName);
        }
        this.showSnack('NEWS_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS');
      },
      error: (err) => {
        console.error('Upload error:', err);
        this.showSnack('NEWS_FORM.MESSAGES.IMAGE_UPLOAD_ERROR');
      },
    });
  }

  /**
   * Clear current image selection and preview.
   */
  removeImage() {
    this.selectedImage = null;
    this.imagePreviewUrl = null;
    this.newsForm.patchValue({ image: '' });
    this.newsForm.get('image')?.markAsPristine();
    this.newsForm.get('image')?.markAsUntouched();
  }

  /**
   * Handle file uploads (attachments) with preview and compression for images.
   */
  async onFileUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);

    if (files.length === 0) return;

    const MAX_BYTES = 1 * 1024 * 1024; // 1MB
    const processedFiles: File[] = [];
    const previewUrls: (string | null)[] = [];

    // Process each file: compress images if needed, generate previews
    for (const file of files) {
      let processedFile = file;
      let previewUrl: string | null = null;

      // If it's an image, compress if large and generate preview
      if (file.type.startsWith('image/')) {
        if (file.size > MAX_BYTES) {
          try {
            processedFile = await this.compressImage(file, 1600, 1600, 0.8);
          } catch (err) {
            console.error('Image compression failed for attachment, using original:', err);
          }
        }

        // Generate preview for images
        try {
          previewUrl = await this.readFileAsDataUrl(processedFile);
        } catch (err) {
          console.error('Failed to create preview for attachment:', err);
        }
      }

      processedFiles.push(processedFile);
      previewUrls.push(previewUrl);
    }

    // Append to existing attachments (don't replace)
    this.selectedAttachments.push(...processedFiles);
    this.attachmentPreviewUrls.push(...previewUrls);
    this.selectedAttachmentNames.push(...processedFiles.map(f => f.name));

    // Upload files immediately
    if (processedFiles.length) {
      this.uploadFiles(processedFiles);
    }

    // Clear the input so the same file can be selected again
    input.value = '';
  }

  uploadFiles(files?: File[]) {
    const filesToUpload = files || this.selectedAttachments;
    if (filesToUpload.length === 0) return;

    filesToUpload.forEach(file => {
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

  removeAttachment(index: number) {
    const file = this.selectedAttachments[index];
    this.selectedAttachments.splice(index, 1);
    this.attachmentPreviewUrls.splice(index, 1);
    this.selectedAttachmentNames.splice(index, 1);

    // Remove from uploadedAttachments by original name so it is not sent on publish.
    if (file) {
      const uploadedIndex = this.uploadedAttachments.findIndex(
        (att: any) => att.original_name === file.name
      );
      if (uploadedIndex > -1) {
        this.uploadedAttachments.splice(uploadedIndex, 1);
      }
    }
  }

  formatFileSize(bytes: number): string {
    if (!bytes && bytes !== 0) {
      return '';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  /**
   * Simple client-side image compression + center-crop using canvas.
   * This is not a full-featured interactive cropper but ensures large
   * images are resized/compressed before upload.
   */
  private compressImage(
    file: File,
    maxWidth: number,
    maxHeight: number,
    quality: number
  ): Promise<File> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        image.src = e.target?.result as string;
      };

      reader.onerror = (err) => reject(err);

      image.onload = () => {
        let { width, height } = image;

        // Maintain aspect ratio while fitting within maxWidth / maxHeight.
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        const targetWidth = Math.round(width * ratio);
        const targetHeight = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('Canvas 2D context not available'));
          return;
        }

        ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Image compression failed'));
              return;
            }
            const compressedFile = new File([blob], file.name, {
              type: blob.type,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          file.type || 'image/jpeg',
          quality
        );
      };

      image.onerror = (err) => reject(err);

      reader.readAsDataURL(file);
    });
  }
  onSelectionChange(event: any) {
    console.log("Selected:", event.value);
    this.selectedValue = event.value;
    this.updateAudienceValidation(event.value);
  }

  // Navigation for tabs
  currentStep = 0;

  nextStep() {
    if (this.currentStep < 5) { // 6 tabs total (0-5)
      this.currentStep++;
    }
  }

  onTabChange(event: any) {
    this.currentStep = event.index;
  }

  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 2000 }
    );
  }

  // Helper to update validation based on selection
  updateAudienceValidation(type: string) {
    const deptControl = this.newsForm.get('department');
    const roleControl = this.newsForm.get('role');

    if (type === '1') { // Departments
      deptControl?.setValidators([Validators.required]);
      roleControl?.clearValidators();
    } else { // Roles
      roleControl?.setValidators([Validators.required]);
      deptControl?.clearValidators();
    }
    deptControl?.updateValueAndValidity();
    roleControl?.updateValueAndValidity();
  }

  isTabValid(index: number): boolean {
    const f = this.newsForm;
    switch (index) {
      case 0: // Title
        return !!(f.get('title')?.valid && f.get('sub_title')?.valid && f.get('author')?.valid);
      case 1: // Content
        return !!(f.get('description')?.valid);
      case 2: // Image
        return !!(f.get('image')?.valid);
      case 3: // Users
        const deptValid = f.get('department')?.valid;
        const roleValid = f.get('role')?.valid;
        if (this.selectedValue === '1') return !!deptValid;
        if (this.selectedValue === '2') return !!roleValid;
        return false;
      default:
        return true;
    }
  }
}
