import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../shop.model';

/**
 * This service temporarily holds the product object when navigating
 * from the list page to the edit page.
 */
@Injectable({
  providedIn: 'root'
})
export class ShopDataService {
  // Use a BehaviorSubject to store the product data.
  private productDataSource = new BehaviorSubject<Product | null>(null);
  
  // Expose the data as an observable for the edit component to subscribe to.
  currentProduct = this.productDataSource.asObservable();

  constructor() { }

  /**
   * Called by the List Component to store the product that was clicked.
   */
  setProductForEdit(product: Product) {
    this.productDataSource.next(product);
  }
}


