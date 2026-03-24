import { Route } from '@angular/router';
import { ListIdeaGeneratorComponent } from './list-idea-generator/list-idea-generator.component';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const IDEAGENERATOR_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListIdeaGeneratorComponent,
  },
  { path: '**', component: Page404Component },
];
