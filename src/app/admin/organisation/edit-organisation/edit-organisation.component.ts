import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-edit-organisation',
    templateUrl: './edit-organisation.component.html',
    styleUrls: ['./edit-organisation.component.scss'],
    standalone: true,
    imports: [
        BreadcrumbComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        TranslateModule,
    ]
})
export class EditOrganisationComponent {
  form: UntypedFormGroup;
  formdata = {
    name: 'Organisation Name',
  };
  breadscrums = [
    {
      title: 'ORGANISATION_PAGE.EDIT_ORGANISATION.BREADCRUMB.TITLE',
      items: ['ORGANISATION_PAGE.EDIT_ORGANISATION.BREADCRUMB.ITEMS'],
      active: 'ORGANISATION_PAGE.EDIT_ORGANISATION.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/organisation/list'],
      activeItemLink: '/admin/organisation/edit-organisation',
    },
  ];
  constructor(private fb: UntypedFormBuilder) {
    this.form = this.createContactForm();
  }
  onSubmit() {
    console.log('Form Value', this.form.value);
  }
  createContactForm(): UntypedFormGroup {
    return this.fb.group({
      name: [this.formdata.name, [Validators.required]],
    });
  }
}
