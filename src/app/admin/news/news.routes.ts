import { Route } from '@angular/router';
import { ListNewsComponent } from './list-news/list-news.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddNewsComponent } from './add-news/add-news.component';
import { EditNewsComponent } from './edit-news/edit-news.component';
export const NEWS_ROUTE: Route[] = [
     {
    path: '',
    redirectTo: 'main',
    pathMatch: 'full',
  },
    {
    path: 'list',
    component: ListNewsComponent,
    },
  {
    path: 'add-news',
    component: AddNewsComponent,
  },
  {
    path: 'edit-news/:id',
    component: EditNewsComponent,
  },

    { path: '**', component: Page404Component },
];
