import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogContent,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { NewsService } from '../../news.service';
import {
  UntypedFormControl,
  Validators,
  UntypedFormGroup,
  UntypedFormBuilder,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { News } from '../../news.model';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';

export interface DialogData {
  id: number;
  action: string;
  news: News;
}

@Component({
  selector: 'app-news-form',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.scss'],
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogContent,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatDatepickerModule,
    MatDialogClose,
    MatCheckboxModule,
    MatRadioModule,
  ],
})
export class NewsFormComponent {
  action: string;
  dialogTitle: string;
  newsForm: UntypedFormGroup;
  news: News;
  departments: any[] = [];
  roles: any[] = [];

  constructor(
  public dialogRef: MatDialogRef<NewsFormComponent>,
  @Inject(MAT_DIALOG_DATA) public data: DialogData,
  public newsService: NewsService,
  private fb: UntypedFormBuilder
) {
  // Set the defaults safely
  this.action = data?.action || 'new';
  this.news = this.action === 'edit' && data?.news ? data.news : new News({});
  this.dialogTitle = this.action === 'edit'
    ? this.news.title || 'Edit News'
    : 'New News';

  this.newsForm = this.createNewsForm();
}


  // createNewsForm(): UntypedFormGroup {
  //   return this.fb.group({
  //     id: [''],
  //     title: [this.news.title || '', [Validators.required]],
  //     sub_title: ['', [Validators.required]],
  //     author: [''],
  //     department: [ ''],
  //     role: [ ''],
  //     allDepartments: [false],
  //     allRoles: [false],
  //     pushNotification: [''],
  //     publicationTime: [''],
  //     publishDate: [ ''],
  //     content: ['', [Validators.required]],
  //   });
  // }
createNewsForm(): UntypedFormGroup {
  return this.fb.group({
    id: [this.news.news_id || ''],
    title: [this.news.title || '', [Validators.required]],
    sub_title: [this.news.news_sub_title || '', [Validators.required]],
    author: [this.news.owner_name || ''],
    department: [this.news.departments || ''],
    role: [this.news.user_roles || ''],
  
    pushNotification: [this.news.send_push || 'yes'],
    publicationTime: [this.news.create_date || 'direct'],
    publishDate: [this.news.is_scheduled || ''],
  });
}

  getErrorMessage(control: UntypedFormControl): string {
    if (control.hasError('required')) {
      return 'This field is required';
    } else if (control.hasError('email')) {
      return 'Please enter a valid email';
    }
    return '';
  }

  submit() {
    if (this.newsForm.valid) {
      const formData = this.newsForm.getRawValue();
      if (this.action === 'edit') {
        this.newsService.updateNews(this.news.news_id.toString(), formData).subscribe({
          next: (response: any) => {
            this.dialogRef.close(response);
          },
          error: (error: any) => {
            console.error('Update Error:', error);
          },
        });
      } else {
        this.newsService.addNews(formData).subscribe({
          next: (response: any) => {
            this.dialogRef.close(response);
          },
          error: (error: any) => {
            console.error('Add Error:', error);
          },
        });
      }
    }
  }

  onNoClick(): void {
    this.newsForm.reset();
    this.dialogRef.close();
  }

  onImageUpload(event: any) {}

  onFileUpload(event: any) {}
}