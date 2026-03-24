import { Route } from '@angular/router';
import { Page404Component } from 'app/authentication/page404/page404.component';

export const ADMIN_ROUTE: Route[] = [
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTE),
  },
   {
    path: 'news',
    loadChildren: () =>
      import('./news/news.routes').then((m) => m.NEWS_ROUTE),
  },
  {
    path: 'polls',
    loadChildren: () =>
      import('./polls/polls.routes').then((m) => m.POLLS_ROUTE),
  },
  {
    path: 'quiz',
    loadChildren: () =>
      import('./quiz/quiz.routes').then((m) => m.QUIZ_ROUTE),
  },
  {
    path: 'daily-dashboard',
    loadChildren: () =>
      import('./daily-dashboard/daily-dashboard.routes').then((m) => m.DAILYDASHBOARD_ROUTE),
  },
  {
    path: 'learn',
    loadChildren: () =>
      import('./learn/learn.routes').then((m) => m.LEARN_ROUTE),
  },
  {
    path: 'portal',
    loadChildren: () =>
      import('./portal/portal.routes').then((m) => m.PORTAL_ROUTE),
  },
  {
    path: 'idea-generator',
    loadChildren: () =>
      import('./idea-generator/idea-generator.routes').then((m) => m.IDEAGENERATOR_ROUTE),
  },
  {
    path: 'prikbord',
    loadChildren: () =>
      import('./prikbord/prikbord.routes').then((m) => m.PRIKBORD_ROUTE),
  },
  {
    path: 'question-factory',
    loadChildren: () =>
      import('./question-factory/question-factory.routes').then((m) => m.QUESTIONFACTORY_ROUTE),
  },
  {
    path: 'shop',
    loadChildren: () =>
      import('./shop/shop.routes').then((m) => m.SHOP_ROUTE),
  },
  {
    path: 'documents',
    loadChildren: () =>
      import('./documents/documents.routes').then((m) => m.DOCUMENTS_ROUTE),
  },
  {
    path: 'send-push-notification',
    loadChildren: () =>
      import('./send-push-notification/send-push-notification.routes').then((m) => m.SENDPUSHNOTIFICATION_ROUTE),
  },
  {
    path: 'users',
    loadChildren: () =>
      import('./users/users.routes').then((m) => m.USERS_ROUTE),
  },
  {
    path: 'features',
    loadChildren: () =>
      import('./features/features.routes').then((m) => m.FEATURES_ROUTE),
  },
  {
    path: 'organisation',
    loadChildren: () =>
      import('./organisation/organisation.routes').then((m) => m.ORGANISATION_ROUTE),
  },
  {
    path: 'idea-category',
    loadChildren: () =>
      import('./idea-category/idea-category.routes').then((m) => m.IDEACATEGORY_ROUTE),
  },
  {
    path: 'knowledge-areas',
    loadChildren: () =>
      import('./knowledge-areas/knowledge-areas.routes').then((m) => m.KNOWLEDGEAREAS_ROUTE),
  },
  {
    path: 'tags',
    loadChildren: () =>
      import('./tags/tags.routes').then((m) => m.TAGS_ROUTE),
  },
  {
    path: 'quiz-categories',
    loadChildren: () =>
      import('./quiz-categories/quiz-categories.routes').then((m) => m.QUIZCATEGORIES_ROUTE),
  },
  {
    path: 'kudos',
    loadChildren: () =>
      import('./kudos/kudos.routes').then((m) => m.KUDOS_ROUTE),
  },
  {
    path: 'profile',
    loadChildren: () =>
      import('./profile/profile.routes').then((m) => m.PROFILE_ROUTE),
  },
  { path: '**', component: Page404Component },
];