import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TagsService } from '../tags.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-tags',
  templateUrl: './add-tags.component.html',
  styleUrls: ['./add-tags.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    BreadcrumbComponent,
    TranslateModule,
  ]
})
export class AddTagsComponent implements OnInit {
  tagForm!: FormGroup;
  submitted = false;
  selectedImage: string | null = null;
  breadscrums = [
    {
      title: 'TAGS_PAGE.ADD.BREADCRUMB.TITLE',
      items: ['TAGS_PAGE.ADD.BREADCRUMB.ITEMS'],
      active: 'TAGS_PAGE.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/tags/list'],
      activeItemLink: '/admin/tags/add-tags',
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private tagsService: TagsService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.tagForm = this.formBuilder.group({
      name: ['', Validators.required],
      image: [''],
      active: [true]
    });
  }

  get f() {
    return this.tagForm.controls;
  }

  onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    this.selectedImage = file.name;
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    
    this.tagsService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.data && response.data.name) {
          const imageName = response.data.name;
          this.selectedImage = imageName;
          this.tagForm.patchValue({ image: imageName });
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
    if (this.tagForm.invalid) return;
    
    const name: string = this.tagForm.value.name.trim();
    const image: string = this.tagForm.value.image || '';
    const active: boolean = this.tagForm.value.active;
    
    const payload = {
      document_tag_name: name,
      document_tag_image: image,
      is_active: active ? 1 : 0
    };
    
    this.tagsService.addTag(payload as any).subscribe({
      next: () => {
        this.snackBar.open('Tag created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/tags/list']);
      },
      error: (err) => {
        console.error('Error creating tag:', err);
        this.snackBar.open('Error creating tag', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/tags/list']);
  }
}
