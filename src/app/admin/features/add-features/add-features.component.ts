import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-features',
  templateUrl: './add-features.component.html',
  styleUrls: ['./add-features.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    BreadcrumbComponent,
    TranslateModule,
  ]
})
export class AddFeaturesComponent implements OnInit {
  featuresForm!: FormGroup;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.featuresForm = this.formBuilder.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      status: ['active', Validators.required],
      priority: ['medium', Validators.required]
    });
  }

  get f() {
    return this.featuresForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    if (this.featuresForm.valid) {
      // Handle form submission
      console.log('Form submitted:', this.featuresForm.value);
    }
  }

  onCancel() {
    this.router.navigate(['/admin/features/list']);
  }
}
