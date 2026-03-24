import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { ShopService } from '../shop.service';
import { Order, Product } from '../shop.model';
import { Router } from '@angular/router';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ShopDataService } from './shop-data.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-shop',
  templateUrl: './list-shop.component.html',
  styleUrls: ['./list-shop.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatTooltipModule,
    BreadcrumbComponent,
    TranslateModule,
    FeatherIconsComponent,
  ],
})
export class ListShopComponent implements OnInit, AfterViewInit {
  @ViewChild('ordersPaginator') ordersPaginator!: MatPaginator;
  @ViewChild('productsPaginator') productsPaginator!: MatPaginator;
  @ViewChild('ordersSort') ordersSort!: MatSort;
  @ViewChild('productsSort') productsSort!: MatSort;

  ordersDataSource = new MatTableDataSource<Order>([]);
  productsDataSource = new MatTableDataSource<Product>([]);

  ordersDisplayedColumns: string[] = ['order_id', 'product_name', 'ordered_by', 'order_price', 'order_status', 'creation_datetime', 'order_actions'];
  productsDisplayedColumns: string[] = ['product_id', 'product_name', 'product_price', 'total_stock_count', 'stock_left_count', 'is_active', 'actions'];

  isLoading = true;
  activeTabIndex = 0;

  breadscrums = [
    {
      title: 'SHOP_PAGE.BREADCRUMB.TITLE',
      items: ['SHOP_PAGE.BREADCRUMB.TITLE'],
      active: 'SHOP_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/shop/list'],
      activeItemLink: '/admin/shop/list',
    },
  ];

  constructor(
    private shopService: ShopService,
    private router: Router,
    private snackBar: MatSnackBar,
    private shopDataService: ShopDataService,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadProducts();
  }

  ngAfterViewInit(): void {
    this.ordersDataSource.paginator = this.ordersPaginator;
    this.ordersDataSource.sort = this.ordersSort;
    this.productsDataSource.paginator = this.productsPaginator;
    this.productsDataSource.sort = this.productsSort;
  }

  onTabChanged(event: any): void {
    this.activeTabIndex = event.index;
    if (this.activeTabIndex === 0) {
      this.loadProducts();
    } else {
      this.loadOrders();
    }
  }

  loadOrders(): void {
    this.isLoading = true;
    this.shopService.getOrders().subscribe((response) => {
      this.ordersDataSource.data = response.data;
      this.isLoading = false;
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.shopService.getProducts().subscribe((response) => {
      this.productsDataSource.data = response.data;
      this.isLoading = false;
    });
  }

  applyOrdersFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.ordersDataSource.filter = filterValue.trim().toLowerCase();
  }

  applyProductsFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.productsDataSource.filter = filterValue.trim().toLowerCase();
  }

  addProduct(): void {
    this.router.navigate(['/admin/shop/add-shop']);
  }

  toggleProductStatus(product: Product, isChecked: boolean): void {
    const previousValue = product.is_active;
    product.is_active = isChecked ? 1 : 0;

    this.shopService.updateProductStatus(product.product_id, product.is_active).subscribe({
      next: () => this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.PRODUCT_UPDATE_SUCCESS')),
      error: () => {
        product.is_active = previousValue;
        this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.PRODUCT_UPDATE_ERROR'));
      },
    });
  }

  deleteProduct(product: Product): void {
    const shouldDelete = confirm(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_PRODUCT_CONFIRM', { name: product.product_name }));
    if (!shouldDelete) {
      return;
    }

    this.shopService.deleteProduct(product.product_id).subscribe({
      next: () => {
        this.productsDataSource.data = this.productsDataSource.data.filter(
          (p) => p.product_id !== product.product_id
        );
        this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_PRODUCT_SUCCESS'));
      },
      error: () => this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_PRODUCT_ERROR')),
    });
  }

  deleteOrder(order: Order): void {
    const shouldDelete = confirm(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_ORDER_CONFIRM', { id: order.order_id }));
    if (!shouldDelete) {
      return;
    }

    this.shopService.deleteOrder(order.order_id).subscribe({
      next: () => {
        this.ordersDataSource.data = this.ordersDataSource.data.filter(
          (o) => o.order_id !== order.order_id
        );
        this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_ORDER_SUCCESS'));
      },
      error: () => this.showNotification(this.translate.instant('SHOP_PAGE.MESSAGES.DELETE_ORDER_ERROR')),
    });
  }

  editProduct(product: Product): void {
    // Store the product data in the shared service
    this.shopDataService.setProductForEdit(product);

    // Navigate to the edit page
    this.router.navigate(['/admin/shop/edit-shop', product.product_id]);
  }

  getOrderStatusText(status: number): string {
    return status === 1
      ? this.translate.instant('SHOP_PAGE.ORDER_STATUS.COMPLETED')
      : this.translate.instant('SHOP_PAGE.ORDER_STATUS.PENDING');
  }

  private showNotification(message: string): void {
    this.snackBar.open(message, this.translate.instant('COMMON.CLOSE'), {
      duration: 2500,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
    });
  }
}