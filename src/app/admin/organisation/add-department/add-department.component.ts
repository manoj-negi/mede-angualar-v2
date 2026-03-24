import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { OrganisationService } from '../list-organisation/organisation.service';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-department',
  templateUrl: './add-department.component.html',
  styleUrls: ['./add-department.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    BreadcrumbComponent,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatSelectModule,
    TranslateModule,
  ]
})
export class AddDepartmentComponent implements OnInit {
  form: UntypedFormGroup;
  submitting = false;
  businessUnits: Array<{ business_unit_id: number; business_unit_name: string }>=[];
  breadscrums = [
    { 
      title: 'ORGANISATION_PAGE.ADD_DEPARTMENT.BREADCRUMB.TITLE', 
      items: ['ORGANISATION_PAGE.ADD_DEPARTMENT.BREADCRUMB.ITEMS'], 
      active: 'ORGANISATION_PAGE.ADD_DEPARTMENT.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/organisation/list'],
      activeItemLink: '/admin/organisation/add-department',
    },
  ];

  constructor(
    private fb: UntypedFormBuilder,
    private organisationService: OrganisationService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      businessUnitId: [null, [Validators.required]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.organisationService.getBusinessUnits().subscribe({
      next: (res) => {
        if (res.status_code === 200) {
          this.businessUnits = res.data.map((b: any)=> ({business_unit_id: b.business_unit_id, business_unit_name: b.business_unit_name}));
          if (this.businessUnits.length > 0 && !this.form.value.businessUnitId) {
            this.form.patchValue({ businessUnitId: this.businessUnits[0].business_unit_id });
          }
        }
      },
      error: () => {}
    });
  }

  onSubmit() {
    if (this.form.invalid || this.submitting) return;
    this.submitting = true;
    const name: string = this.form.value.name.trim();
    const active: boolean = this.form.value.active;
    const buId: number = this.form.value.businessUnitId;
    const payload = {
      department_name: name,
      department_description: name, // same as name
      business_unit_id: buId,
      is_active: active ? 1 : 0
    };
    this.organisationService.createDepartment(payload).subscribe({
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


