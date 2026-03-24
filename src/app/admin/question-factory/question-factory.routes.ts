import { Route } from '@angular/router';
import { ListQuestionFactoryComponent } from './list-question-factory/list-question-factory.component';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const QUESTIONFACTORY_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListQuestionFactoryComponent,
  },
  { path: '**', component: Page404Component },
];
