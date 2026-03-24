import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-add-organisation',
    templateUrl: './add-organisation.component.html',
    styleUrls: ['./add-organisation.component.scss'],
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
export class AddOrganisationComponent {
  form: UntypedFormGroup;
  breadscrums = [
    {
      title: 'ORGANISATION_PAGE.ADD_ORGANISATION.BREADCRUMB.TITLE',
      items: ['ORGANISATION_PAGE.ADD_ORGANISATION.BREADCRUMB.ITEMS'],
      active: 'ORGANISATION_PAGE.ADD_ORGANISATION.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/organisation/list'],
      activeItemLink: '/admin/organisation/add-organisation',
    },
  ];
  constructor(private fb: UntypedFormBuilder) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
    });
  }
  onSubmit() {
    console.log('Form Value', this.form.value);
  }
}
