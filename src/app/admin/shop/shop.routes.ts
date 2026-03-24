import { Route } from '@angular/router';
import { ListShopComponent } from './list-shop/list-shop.component';
import { Page404Component } from 'app/authentication/page404/page404.component';
import { AddShopComponent } from './add-shop/add-shop.component';
import { EditShopComponent } from './edit-shop/edit-shop.component';

export const SHOP_ROUTE: Route[] = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    component: ListShopComponent,
  },
  {
    path: 'add-shop',
    component: AddShopComponent,
  },
  {
    path: 'edit-shop/:id',
    component: EditShopComponent,
  },
  { path: '**', component: Page404Component },
];
