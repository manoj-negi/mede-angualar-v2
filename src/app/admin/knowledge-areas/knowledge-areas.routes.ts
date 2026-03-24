import { Route } from '@angular/router';
import { ListKnowledgeAreasComponent } from './list-knowledge-areas/list-knowledge-areas.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddKnowledgeAreasComponent } from './add-knowledge-areas/add-knowledge-areas.component';

export const KNOWLEDGEAREAS_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListKnowledgeAreasComponent,
  },
  {
    path: 'add-knowledge-areas',
    component: AddKnowledgeAreasComponent,
  },
  { path: '**', component: Page404Component },
];
