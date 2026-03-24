import { Route } from '@angular/router';
import { ListPortalComponent } from './list-portal/list-portal.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddPortalComponent } from './add-portal/add-portal.component';
import { EditPortalComponent } from './edit-portal/edit-portal.component';

export const PORTAL_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListPortalComponent,
  },
  {
    path: 'add-portal',
    component: AddPortalComponent,
  },
  {
    path: 'edit-portal/:id',
    component: EditPortalComponent,
  },
  { path: '**', component: Page404Component },
];
