import { Route } from '@angular/router';
import { ListPollsComponent } from './list-polls/list-polls.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddPollsComponent } from './add-polls/add-polls.component';
import { EditPollsComponent } from './edit-polls/edit-polls.component';
export const POLLS_ROUTE: Route[] = [
     {
    path: '',
    redirectTo: 'main',
    pathMatch: 'full',
  },
    {
    path: 'list',
    component: ListPollsComponent,
    },
  {
    path: 'add-polls',
    component: AddPollsComponent,
  },
  {
    path: 'edit-polls/:id',
    component: EditPollsComponent,
  },

    { path: '**', component: Page404Component },
];
