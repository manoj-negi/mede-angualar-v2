import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { KnowledgeAreasService } from '../list-knowledge-areas/knowledge-areas.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-knowledge-areas',
  templateUrl: './add-knowledge-areas.component.html',
  styleUrls: ['./add-knowledge-areas.component.scss'],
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
export class AddKnowledgeAreasComponent implements OnInit {
  knowledgeAreasForm!: FormGroup;
  submitted = false;
  selectedImage: string | null = null;
  breadscrums = [
    {
      title: 'KNOWLEDGE_AREAS_PAGE.ADD.BREADCRUMB.TITLE',
      items: ['KNOWLEDGE_AREAS_PAGE.ADD.BREADCRUMB.ITEMS'],
      active: 'KNOWLEDGE_AREAS_PAGE.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/knowledge-areas/list'],
      activeItemLink: '/admin/knowledge-areas/add-knowledge-areas',
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private knowledgeAreasService: KnowledgeAreasService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.knowledgeAreasForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      image: [''],
      active: [true],
      locked: [false]
    });
  }

  get f() {
    return this.knowledgeAreasForm.controls;
  }

  onImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    
    this.selectedImage = file.name;
    const formData = new FormData();
    formData.append('name', file.name);
    formData.append('avatar', file);
    
    this.knowledgeAreasService.uploadImage(formData).subscribe({
      next: (response) => {
        console.log('Upload success:', response);
        if (response.data && response.data.name) {
          const imageName = response.data.name;
          this.selectedImage = imageName;
          this.knowledgeAreasForm.patchValue({ image: imageName });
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
    if (this.knowledgeAreasForm.invalid) return;
    
    const name: string = this.knowledgeAreasForm.value.name.trim();
    const description: string = this.knowledgeAreasForm.value.description.trim();
    const image: string = this.knowledgeAreasForm.value.image || '';
    const active: boolean = this.knowledgeAreasForm.value.active;
    const locked: boolean = this.knowledgeAreasForm.value.locked;
    
    const payload = {
      knowledge_area_name: name,
      knowledge_area_description: description,
      knowledge_area_banner_icon: image,
      knowledge_area_icon: image,
      is_active: active ? 1 : 0,
      is_locked: locked ? 1 : 0
    };
    
    this.knowledgeAreasService.addKnowledgeArea(payload).subscribe({
      next: () => {
        this.snackBar.open('Knowledge area created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/knowledge-areas/list']);
      },
      error: (err) => {
        console.error('Error creating knowledge area:', err);
        this.snackBar.open('Error creating knowledge area', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/knowledge-areas/list']);
  }
}
