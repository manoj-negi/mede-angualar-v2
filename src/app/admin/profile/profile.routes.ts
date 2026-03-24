import { Route } from '@angular/router';
import { ListProfileComponent } from './list-profile/list-profile.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddProfileComponent } from './add-profile/add-profile.component';
import { EditProfileComponent } from './edit-profile/edit-profile.component';
import { AddExpertiseComponent } from './add-expertise/add-expertise.component';
import { AddQualificationComponent } from './add-qualification/add-qualification.component';
import { AddCertificationComponent } from './add-certification/add-certification.component';

export const PROFILE_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListProfileComponent,
  },
  {
    path: 'add-profile',
    component: AddProfileComponent,
  },
  {
    path: 'add-expertise',
    component: AddExpertiseComponent,
  },
  {
    path: 'add-qualification',
    component: AddQualificationComponent,
  },
  {
    path: 'add-certification',
    component: AddCertificationComponent,
  },
  {
    path: 'edit-profile',
    component: EditProfileComponent,
  },
  { path: '**', component: Page404Component },
];
