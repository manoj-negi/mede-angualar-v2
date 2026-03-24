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
  selector: 'app-add-certification',
  templateUrl: './add-certification.component.html',
  styleUrls: ['./add-certification.component.scss'],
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
export class AddCertificationComponent implements OnInit {
  certificationForm!: FormGroup;
  submitted = false;
  breadscrums = [
    { 
      title: 'PROFILE_PAGE.ADD_CERTIFICATION.BREADCRUMB.TITLE', 
      items: ['PROFILE_PAGE.ADD_CERTIFICATION.BREADCRUMB.ITEMS'], 
      active: 'PROFILE_PAGE.ADD_CERTIFICATION.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/add-certification'
    },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private profileService: ProfileService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.certificationForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      active: [true]
    });
  }

  get f() {
    return this.certificationForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.certificationForm.invalid) return;
    
    const name: string = this.certificationForm.value.name.trim();
    const description: string = this.certificationForm.value.description.trim();
    const active: boolean = this.certificationForm.value.active;
    
    const payload = {
      certificate_name: name,
      certificate_description: description,
      is_active: active ? 1 : 0
    };
    
    this.profileService.addCertification(payload).subscribe({
      next: () => {
        this.snackBar.open('Certification created successfully', 'Close', { duration: 2000 });
        this.router.navigate(['/admin/profile/list']);
      },
      error: (err) => {
        console.error('Error creating certification:', err);
        this.snackBar.open('Error creating certification', 'Close', { duration: 2000 });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/admin/profile/list']);
  }
}

