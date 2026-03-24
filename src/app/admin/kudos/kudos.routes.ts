import { Route } from '@angular/router';
import { ListKudosComponent } from './list-kudos/list-kudos.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddKudosComponent } from './add-kudos/add-kudos.component';
import { EditKudosComponent } from './edit-kudos/edit-kudos.component';

export const KUDOS_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListKudosComponent,
  },
  {
    path: 'add-kudos',
    component: AddKudosComponent,
  },
  {
    path: 'edit-kudos',
    component: EditKudosComponent,
  },
  { path: '**', component: Page404Component },
];
