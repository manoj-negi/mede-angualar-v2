// src/app/admin/features/list-features/list-features.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Feature } from './features.model';
import { FeaturesService } from './features.service';
import { CdkDragDrop, moveItemInArray, DragDropModule } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditFeaturesComponent } from '../edit-features/edit-features.component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-features',
  templateUrl: './list-features.component.html',
  styleUrls: ['./list-features.component.scss'],
  standalone: true,
  // --- 2. ADD the imported modules to this array ---
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    DragDropModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    TranslateModule,
    BreadcrumbComponent,
  ],
})
export class ListFeaturesComponent implements OnInit {
  features: Feature[] = [];
  filteredFeatures: Feature[] = [];
  searchTerm = '';
  loading = true;
  error: string | null = null;

  breadscrums = [
    {
      title: 'FEATURES_PAGE.BREADCRUMB.TITLE',
      items: ['FEATURES_PAGE.BREADCRUMB.DASHBOARD', 'FEATURES_PAGE.BREADCRUMB.TITLE'],
      active: 'FEATURES_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/dashboard/main', '/admin/features/list'],
      activeItemLink: '/admin/features/list',
    },
  ];

  constructor(
    private featuresService: FeaturesService,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.featuresService.getFeatures().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.features = response.data.map((feature) => {
            return {
              app_id: feature.app_id,
              app_name: feature.app_name,
              app_description: feature.app_description,
              app_banner_image: feature.app_banner_image,
              is_active: feature.is_active === 1,
              sort_order: feature.sort_order,
            };
          });
          this.filteredFeatures = this.features;
        } else {
          this.error = response.message;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load features.';
        this.loading = false;
        console.error(err);
      },
    });
  }

  filterFeatures(): void {
    const lowercasedTerm = this.searchTerm.toLowerCase();
    this.filteredFeatures = this.features.filter(
      (feature) =>
        feature.app_name.toLowerCase().includes(lowercasedTerm) ||
        feature.app_description.toLowerCase().includes(lowercasedTerm)
    );
  }

  toggleFeature(feature: Feature): void {
    feature.is_active = !feature.is_active;
    // Here you would typically call a service to update the feature on the backend
    console.log(
      `Feature ${feature.app_name} is now ${
        feature.is_active ? 'active' : 'inactive'
      }`
    );
  }

  getBackgroundClass(appName: string): string {
    if (appName.toLowerCase().includes('news')) {
      return 'news-bg';
    }
    if (appName.toLowerCase().includes('park')) {
      return 'park-bg';
    }
    if (appName.toLowerCase().includes('learn')) {
      return 'learn-bg';
    }
    return 'gradient-bg';
  }

  getModuleIcon(appName: string): string {
    const icons: { [key: string]: string } = {
      '2Daysmood':
        '<div style="color: white; font-size: 24px; font-weight: bold;">2DAYSMOOD</div>',
      News: '<div style="color: white; font-size: 16px; font-weight: bold;">EXCELLENT<br><small>Altijd en overal</small></div>',
    };
    return icons[appName] || '<div style="color: white;">📱</div>';
  }

  drop(event: CdkDragDrop<Feature[]>): void {
    // Reorder the items in the filteredFeatures array
    moveItemInArray(this.filteredFeatures, event.previousIndex, event.currentIndex);

    // Optional: Log the new order or call a service to save it
    console.log('New feature order:', this.filteredFeatures.map(f => f.app_name));
    // this.featuresService.updateOrder(this.filteredFeatures).subscribe();
  }

  openEditDialog(feature: Feature): void {
    const dialogRef = this.dialog.open(EditFeaturesComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: {
        app_id: feature.app_id,
        app_name: feature.app_name,
        app_description: feature.app_description,
        app_banner_image: feature.app_banner_image,
        is_active: feature.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the features list after successful update
        this.ngOnInit();
        this.snackBar.open('Feature updated successfully', 'Close', { duration: 2000 });
      }
    });
  }
}