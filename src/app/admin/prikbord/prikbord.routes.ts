import { Route } from '@angular/router';
import { ListPrikbordComponent } from './list-prikbord/list-prikbord.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
export const PRIKBORD_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListPrikbordComponent,
  },
  { path: '**', component: Page404Component },
];
