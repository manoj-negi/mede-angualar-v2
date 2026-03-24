import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../profile.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-expertise',
  templateUrl: './add-expertise.component.html',
  styleUrls: ['./add-expertise.component.scss'],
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
export class AddExpertiseComponent implements OnInit {
  expertiseForm!: FormGroup;
  submitted = false;
  breadscrums = [
    { 
      title: 'PROFILE_PAGE.ADD_EXPERTISE.BREADCRUMB.TITLE', 
      items: ['PROFILE_PAGE.ADD_EXPERTISE.BREADCRUMB.ITEMS'], 
      active: 'PROFILE_PAGE.ADD_EXPERTISE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/add-expertise'
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.expertiseForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      active: [true]
    });
  }

  get f() {
    return this.expertiseForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.expertiseForm.invalid) return;
    
    const name: string = this.expertiseForm.value.name.trim();
    const description: string = this.expertiseForm.value.description.trim();
    const active: boolean = this.expertiseForm.value.active;
    
    const payload = {
      expertise_name: name,
      expertise_description: description,
      is_active: active ? 1 : 0
    };
    
    this.profileService.addExpertise(payload).subscribe({
      next: () => {
        this.snackBar.open('Expertise created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/profile/list']);
      },
      error: (err) => {
        console.error('Error creating expertise:', err);
        this.snackBar.open('Error creating expertise', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/profile/list']);
  }
}

