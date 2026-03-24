import { Route } from '@angular/router';
import { ListTagsComponent } from './list-tags/list-tags.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddTagsComponent } from './add-tags/add-tags.component';
import { EditTagsComponent } from './edit-tags/edit-tags.component';

export const TAGS_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListTagsComponent,
  },
  {
    path: 'add-tags',
    component: AddTagsComponent,
  },
  {
    path: 'edit-tags',
    component: EditTagsComponent,
  },
  { path: '**', component: Page404Component },
];
