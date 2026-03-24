import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-add-profile',
    templateUrl: './add-profile.component.html',
    styleUrls: ['./add-profile.component.scss'],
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
export class AddProfileComponent {
  form: UntypedFormGroup;
  breadscrums = [
    {
      title: 'PROFILE_PAGE.ADD_PROFILE.BREADCRUMB.TITLE',
      items: ['PROFILE_PAGE.ADD_PROFILE.BREADCRUMB.ITEMS'],
      active: 'PROFILE_PAGE.ADD_PROFILE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/add-profile',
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
