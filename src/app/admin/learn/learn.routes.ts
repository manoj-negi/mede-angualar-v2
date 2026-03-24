import { Route } from '@angular/router';
import { ListLearnComponent } from './list-learn/list-learn.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddLearnComponent } from './add-learn/add-learn.component';
import { EditLearnComponent } from './edit-learn/edit-learn.component';

export const LEARN_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListLearnComponent,
  },
  {
    path: 'add-learn',
    component: AddLearnComponent,
  },
  {
    path: 'edit-learn/:id',
    component: EditLearnComponent,
  },
  {
    path: 'create-learn',
    loadChildren: () => import('./create-learn/create-learn.routes').then(m => m.CREATE_LEARN_ROUTE)
  },
  {
    path: 'create-module',
    loadChildren: () => import('./create-module/create-module.routes').then(m => m.CREATE_MODULE_ROUTE)
  },
  {
    path: 'create-level',
    loadChildren: () => import('./create-level/create-level.routes').then(m => m.CREATE_LEVEL_ROUTE)
  },
  { path: '**', component: Page404Component },
];
