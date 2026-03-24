import { Component } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-add-kudos',
    templateUrl: './add-kudos.component.html',
    styleUrls: ['./add-kudos.component.scss'],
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
export class AddKudosComponent {
  form: UntypedFormGroup;
  breadscrums = [
    {
      title: 'KUDOS_PAGE.ADD.BREADCRUMB.TITLE',
      items: ['KUDOS_PAGE.ADD.BREADCRUMB.ITEMS'],
      active: 'KUDOS_PAGE.ADD.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/kudos/list'],
      activeItemLink: '/admin/kudos/add-kudos',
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
