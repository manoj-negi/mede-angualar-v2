import { Route } from '@angular/router';
import { ListFeaturesComponent } from './list-features/list-features.component';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const FEATURES_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListFeaturesComponent,
  },
  { path: '**', component: Page404Component },
];
