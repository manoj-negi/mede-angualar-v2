import { Route } from '@angular/router';
import { ListOrganisationComponent } from './list-organisation/list-organisation.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddOrganisationComponent } from './add-organisation/add-organisation.component';
import { AddBusinessUnitComponent } from './add-business-unit/add-business-unit.component';
import { AddDepartmentComponent } from './add-department/add-department.component';
import { EditOrganisationComponent } from './edit-organisation/edit-organisation.component';

export const ORGANISATION_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListOrganisationComponent,
  },
  {
    path: 'add-organisation',
    component: AddOrganisationComponent,
  },
  {
    path: 'add-business-unit',
    component: AddBusinessUnitComponent,
  },
  {
    path: 'add-department',
    component: AddDepartmentComponent,
  },
  {
    path: 'edit-organisation',
    component: EditOrganisationComponent,
  },
  { path: '**', component: Page404Component },
];
