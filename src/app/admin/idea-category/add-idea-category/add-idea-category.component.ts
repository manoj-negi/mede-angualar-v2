import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IdeaCategoryService } from '../list-idea-category/idea-category.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-idea-category',
  templateUrl: './add-idea-category.component.html',
  styleUrls: ['./add-idea-category.component.scss'],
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
export class AddIdeaCategoryComponent implements OnInit {
  ideaCategoryForm!: FormGroup;
  submitted = false;
  breadscrums = [
    { 
      title: 'IDEA_CATEGORY_PAGE.ADD.BREADCRUMB.TITLE', 
      items: ['IDEA_CATEGORY_PAGE.ADD.BREADCRUMB.ITEMS'], 
      active: 'IDEA_CATEGORY_PAGE.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/idea-category/list'],
      activeItemLink: '/admin/idea-category/add-idea-category',
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private ideaCategoryService: IdeaCategoryService
  ) {}

  ngOnInit(): void {
    this.ideaCategoryForm = this.formBuilder.group({
      name: ['', Validators.required],
      active: [true]
    });
  }

  get f() {
    return this.ideaCategoryForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.ideaCategoryForm.invalid) return;
    const name: string = this.ideaCategoryForm.value.name.trim();
    const active: boolean = this.ideaCategoryForm.value.active;
    const payload = {
      idea_category_name: name,
      idea_category_image: '',
      is_active: active ? 1 : 0
    };
    this.ideaCategoryService.addIdeaCategory(payload).subscribe({
      next: () => this.router.navigate(['/admin/idea-category/list']),
      error: () => {}
    });
  }

  onCancel() {
    this.router.navigate(['/admin/idea-category/list']);
  }
}
