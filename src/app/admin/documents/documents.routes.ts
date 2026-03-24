import { Route } from '@angular/router';
import { ListDocumentsComponent } from './list-documents/list-documents.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddDocumentsComponent } from './add-documents/add-documents.component';
import { EditDocumentsComponent } from './edit-documents/edit-documents.component';

export const DOCUMENTS_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListDocumentsComponent,
  },
  {
    path: 'add-documents',
    component: AddDocumentsComponent,
  },
  {
    path: 'edit-documents/:id',
    component: EditDocumentsComponent,
  },
  { path: '**', component: Page404Component },
];
