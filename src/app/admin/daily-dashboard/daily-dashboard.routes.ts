import { Route } from '@angular/router';
import { DailyDashboardComponent } from './daily-dashboard.component';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const DAILYDASHBOARD_ROUTE: Route[] = [
  {
    path: 'list',
    component: DailyDashboardComponent,
  },
  {
    path: 'add',
    loadChildren: () => import('./add-daily-dashboard/add-daily-dashboard.routes').then(m => m.ADD_DAILY_DASHBOARD_ROUTE)
  },
  { path: '**', component: Page404Component },
];
