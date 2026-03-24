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
  selector: 'app-add-qualification',
  templateUrl: './add-qualification.component.html',
  styleUrls: ['./add-qualification.component.scss'],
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
export class AddQualificationComponent implements OnInit {
  qualificationForm!: FormGroup;
  submitted = false;
  breadscrums = [
    { 
      title: 'PROFILE_PAGE.ADD_QUALIFICATION.BREADCRUMB.TITLE', 
      items: ['PROFILE_PAGE.ADD_QUALIFICATION.BREADCRUMB.ITEMS'], 
      active: 'PROFILE_PAGE.ADD_QUALIFICATION.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/add-qualification'
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.qualificationForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      active: [true]
    });
  }

  get f() {
    return this.qualificationForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.qualificationForm.invalid) return;
    
    const name: string = this.qualificationForm.value.name.trim();
    const description: string = this.qualificationForm.value.description.trim();
    const active: boolean = this.qualificationForm.value.active;
    
    const payload = {
      qualification_name: name,
      qualification_description: description,
      is_active: active ? 1 : 0
    };
    
    this.profileService.addQualification(payload).subscribe({
      next: () => {
        this.snackBar.open('Qualification created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/profile/list']);
      },
      error: (err) => {
        console.error('Error creating qualification:', err);
        this.snackBar.open('Error creating qualification', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/profile/list']);
  }
}

