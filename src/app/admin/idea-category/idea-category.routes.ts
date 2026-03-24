import { Route } from '@angular/router';
import { ListIdeaCategoryComponent } from './list-idea-category/list-idea-category.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddIdeaCategoryComponent } from './add-idea-category/add-idea-category.component';

export const IDEACATEGORY_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListIdeaCategoryComponent,
  },
  {
    path: 'add-idea-category',
    component: AddIdeaCategoryComponent,
  },
  { path: '**', component: Page404Component },
];
