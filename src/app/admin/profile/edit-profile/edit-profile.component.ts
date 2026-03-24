import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-edit-profile',
    templateUrl: './edit-profile.component.html',
    styleUrls: ['./edit-profile.component.scss'],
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
export class EditProfileComponent {
  form: UntypedFormGroup;
  formdata = {
    name: 'Profile Name',
  };
  breadscrums = [
    {
      title: 'PROFILE_PAGE.EDIT_PROFILE.BREADCRUMB.TITLE',
      items: ['PROFILE_PAGE.EDIT_PROFILE.BREADCRUMB.ITEMS'],
      active: 'PROFILE_PAGE.EDIT_PROFILE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/edit-profile',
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
