import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ShopService } from '../shop.service';
import { Product } from '../shop.model';
import { ShopDataService } from '../list-shop/shop-data.service';
import { take } from 'rxjs/operators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-shop',
  templateUrl: './edit-shop.component.html',
  styleUrls: ['./edit-shop.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BreadcrumbComponent,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatRadioModule,
    MatTabsModule,
    MatSlideToggleModule,
    TranslateModule,
  ],
})
export class EditShopComponent implements OnInit {
  productForm!: FormGroup;
  selectedFileName = '';
  uploadedImageName = '';
  productId: number | null = null;
  breadscrums = [
    {
      title: 'SHOP_FORM.EDIT.BREADCRUMB.TITLE',
      items: ['SHOP_FORM.EDIT.BREADCRUMB.ITEMS'],
      active: 'SHOP_FORM.EDIT.BREADCRUMB.ACTIVE',
    },
  ];

  get editShopBreadcrumbLink(): string {
    const id = this.productId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/shop/edit-shop/${id}` : '/admin/shop/edit-shop';
  }

  constructor(
    private fb: FormBuilder,
    private shopService: ShopService,
    private snackBar: MatSnackBar,
    private router: Router,
    private route: ActivatedRoute,
    private shopDataService: ShopDataService,
    private translate: TranslateService
  ) {
    this.productForm = this.fb.group({
      product_name: ['', [Validators.required]],
      product_price: ['', [Validators.required, Validators.min(0)]],
      total_stock_count: ['', [Validators.required, Validators.min(0)]],
      product_description: [''],
      is_active: ['active', [Validators.required]],
      is_generic: [true],
      product_image: [null],
    });
  }

  ngOnInit(): void {
    // Get the product data from the shared service
    this.shopDataService.currentProduct.pipe(take(1)).subscribe(product => {
      if (product) {
        this.productId = product.product_id;
        this.loadProductData(product);
      } else {
        // If no data in service (e.g., page refresh), navigate back to list
        this.router.navigate(['/admin/shop/list']);
      }
    });
  }

  loadProductData(product: Product): void {
    // Get the first product icon if available
    const firstIcon = product.product_icons && product.product_icons.length > 0 
      ? product.product_icons[0].product_icon 
      : '';

    if (firstIcon) {
      this.uploadedImageName = firstIcon;
      this.selectedFileName = firstIcon;
    }

    // Patch form with product data
    this.productForm.patchValue({
      product_name: product.product_name || '',
      product_description: product.product_description || '',
      product_price: product.product_price || 0,
      total_stock_count: product.total_stock_count || 0,
      is_active: product.is_active === 1 ? 'active' : 'inactive',
      is_generic: product.is_generic === 1,
      product_image: firstIcon || null,
    });
  }

  onSubmit(): void {
    if (this.productForm.valid && this.productId) {
      const formValue = this.productForm.value;
      
      // Build product_icons array
      const product_icons = [];
      if (this.uploadedImageName) {
        product_icons.push({
          product_icon: this.uploadedImageName,
          is_default: 1
        });
      }

      // Create payload matching the exact structure
      const payload = {
        product_name: formValue.product_name,
        product_description: formValue.product_description || '',
        product_price: Number(formValue.product_price),
        total_stock_count: Number(formValue.total_stock_count),
        is_active: formValue.is_active === 'active' ? 1 : 0,
        product_icons: product_icons
      };

      console.log('Updating Product Data:', payload);
      console.log('Product ID:', this.productId);
      console.log('API URL:', `https://stage-gastcmsapi.medewerker.app/api/v1/products/${this.productId}`);

      this.shopService.updateProduct(this.productId, payload).subscribe({
        next: (response) => {
          this.snackBar.open(
            this.translate.instant('SHOP_FORM.MESSAGES.UPDATE_SUCCESS'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          this.router.navigate(['/admin/shop/list']);
        },
        error: (error) => {
          this.snackBar.open(
            this.translate.instant('SHOP_FORM.MESSAGES.UPDATE_ERROR'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 3000 }
          );
          console.error('Update product error:', error);
        }
      });
    } else {
      this.snackBar.open(
        this.translate.instant('SHOP_FORM.MESSAGES.FORM_INVALID'),
        this.translate.instant('COMMON.CLOSE'),
        { duration: 3000 }
      );
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/shop/list']);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.selectedFileName = file.name;
      
      // Upload the image immediately
      const formData = new FormData();
      formData.append('name', file.name);
      formData.append('avatar', file);
      
      this.shopService.uploadImage(formData).subscribe({
        next: (response) => {
          console.log('Upload success:', response);
          if (response.data && response.data.name) {
            this.uploadedImageName = response.data.name;
            this.productForm.patchValue({ product_image: this.uploadedImageName });
            this.snackBar.open(
              this.translate.instant('SHOP_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS'),
              this.translate.instant('COMMON.CLOSE'),
              { duration: 2000 }
            );
          } else if (response.name) {
            // Fallback if response structure is different
            this.uploadedImageName = response.name;
            this.productForm.patchValue({ product_image: this.uploadedImageName });
            this.snackBar.open(
              this.translate.instant('SHOP_FORM.MESSAGES.IMAGE_UPLOAD_SUCCESS'),
              this.translate.instant('COMMON.CLOSE'),
              { duration: 2000 }
            );
          }
        },
        error: (err) => {
          console.error('Upload error:', err);
          this.snackBar.open(
            this.translate.instant('SHOP_FORM.MESSAGES.IMAGE_UPLOAD_ERROR'),
            this.translate.instant('COMMON.CLOSE'),
            { duration: 2000 }
          );
          this.selectedFileName = '';
          this.uploadedImageName = '';
        },
      });
    }
  }
}
