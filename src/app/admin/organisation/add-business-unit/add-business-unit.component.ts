import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { OrganisationService } from '../list-organisation/organisation.service';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-business-unit',
  templateUrl: './add-business-unit.component.html',
  styleUrls: ['./add-business-unit.component.scss'],
  standalone: true,
  imports: [
    BreadcrumbComponent,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    TranslateModule,
  ]
})
export class AddBusinessUnitComponent {
  form: UntypedFormGroup;
  submitting = false;
  breadscrums = [
    { 
      title: 'ORGANISATION_PAGE.ADD_BUSINESS_UNIT.BREADCRUMB.TITLE', 
      items: ['ORGANISATION_PAGE.ADD_BUSINESS_UNIT.BREADCRUMB.ITEMS'], 
      active: 'ORGANISATION_PAGE.ADD_BUSINESS_UNIT.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/organisation/list'],
      activeItemLink: '/admin/organisation/add-business-unit',
    },
  ];

  constructor(
    private fb: UntypedFormBuilder,
    private organisationService: OrganisationService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      active: [true]
    });
  }

  onSubmit() {
    if (this.form.invalid || this.submitting) return;
    this.submitting = true;
    const name: string = this.form.value.name.trim();
    const active: boolean = this.form.value.active;
    const payload = {
      business_unit_name: name,
      business_unit_description: name, // description same as name
      is_active: active ? 1 : 0
    };
    this.organisationService.createBusinessUnit(payload).subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigate(['/admin/organisation/list']);
      },
      error: () => {
        this.submitting = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin/organisation/list']);
  }
}


