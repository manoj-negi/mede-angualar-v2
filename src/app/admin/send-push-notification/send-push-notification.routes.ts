import { Route } from '@angular/router';
import { ListSendPushNotificationComponent } from './list-send-push-notification/list-send-push-notification.component';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const SENDPUSHNOTIFICATION_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListSendPushNotificationComponent,
  },
  { path: '**', component: Page404Component },
];
