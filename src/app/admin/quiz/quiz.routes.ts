import { Route } from '@angular/router';
import { ListQuizComponent } from './list-quiz/list-quiz.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddQuizComponent } from './add-quiz/add-quiz.component';
import { EditQuizComponent } from './edit-quiz/edit-quiz.component';
export const QUIZ_ROUTE: Route[] = [
     {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
    {
    path: 'list',
    component: ListQuizComponent,
    },
  {
    path: 'add-quiz',
    component: AddQuizComponent,
  },
  {
    path: 'edit-quiz/:id',
    component: EditQuizComponent,
  },

    { path: '**', component: Page404Component },
];
