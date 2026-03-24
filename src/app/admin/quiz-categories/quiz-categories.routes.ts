import { Route } from '@angular/router';
import { ListQuizCategoriesComponent } from './list-quiz-categories/list-quiz-categories.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddQuizCategoriesComponent } from './add-quiz-categories/add-quiz-categories.component';
import { EditQuizCategoriesComponent } from './edit-quiz-categories/edit-quiz-categories.component';

export const QUIZCATEGORIES_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListQuizCategoriesComponent,
  },
  {
    path: 'add-quiz-categories',
    component: AddQuizCategoriesComponent,
  },
  {
    path: 'edit-quiz-categories',
    component: EditQuizCategoriesComponent,
  },
  { path: '**', component: Page404Component },
];
