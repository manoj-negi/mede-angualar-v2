import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule, MatTabChangeEvent } from '@angular/material/tabs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { ProfileService } from '../profile.service';
import { Expertise, Qualification, Certification } from '../profile.model';
import { EditExpertiseComponent } from '../edit-expertise/edit-expertise.component';
import { EditQualificationComponent } from '../edit-qualification/edit-qualification.component';
import { EditCertificationComponent } from '../edit-certification/edit-certification.component';
import { ExpertiseDeleteComponent } from './dialogs/delete-expertise/delete-expertise.component';
import { QualificationDeleteComponent } from './dialogs/delete-qualification/delete-qualification.component';
import { CertificationDeleteComponent } from './dialogs/delete-certification/delete-certification.component';
import { MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-profile',
  templateUrl: './list-profile.component.html',
  styleUrls: ['./list-profile.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    TranslateModule,
    BreadcrumbComponent
  ]
})
export class ListProfileComponent implements OnInit, OnDestroy, AfterViewInit {
  breadscrums = [
    {
      title: 'PROFILE_PAGE.BREADCRUMB.TITLE',
      items: ['PROFILE_PAGE.BREADCRUMB.TITLE'],
      active: 'PROFILE_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/profile/list'],
      activeItemLink: '/admin/profile/list',
    },
  ];

  // Expertise
  expertiseColumns: string[] = ['name', 'description', 'active', 'actions'];
  expertiseDataSource = new MatTableDataSource<Expertise>([]);
  expertiseLoading = true;
  expertiseError: string | null = null;

  @ViewChild('expertisePaginator') expertisePaginator!: MatPaginator;
  @ViewChild('expertiseSort') expertiseSort!: MatSort;

  // Qualification
  qualificationColumns: string[] = ['name', 'description', 'active', 'actions'];
  qualificationDataSource = new MatTableDataSource<Qualification>([]);
  qualificationLoading = true;
  qualificationError: string | null = null;

  @ViewChild('qualificationPaginator') qualificationPaginator!: MatPaginator;
  @ViewChild('qualificationSort') qualificationSort!: MatSort;

  // Certification
  certificationColumns: string[] = ['name', 'description', 'active', 'actions'];
  certificationDataSource = new MatTableDataSource<Certification>([]);
  certificationLoading = true;
  certificationError: string | null = null;

  @ViewChild('certificationPaginator') certificationPaginator!: MatPaginator;
  @ViewChild('certificationSort') certificationSort!: MatSort;

  activeTabIndex = 0;

  private destroy$ = new Subject<void>();

  constructor(
    private profileService: ProfileService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.setupFilters();
    this.loadExpertise();
    this.loadQualifications();
    this.loadCertifications();
  }

  setupFilters(): void {
    // Custom filter predicate for Expertise
    this.expertiseDataSource.filterPredicate = (data: Expertise, filter: string) => {
      const searchText = filter.toLowerCase();
      return data.expertise_name.toLowerCase().includes(searchText) ||
             data.expertise_description.toLowerCase().includes(searchText);
    };

    // Custom filter predicate for Qualification
    this.qualificationDataSource.filterPredicate = (data: Qualification, filter: string) => {
      const searchText = filter.toLowerCase();
      return data.qualification_name.toLowerCase().includes(searchText) ||
             data.qualification_description.toLowerCase().includes(searchText);
    };

    // Custom filter predicate for Certification
    this.certificationDataSource.filterPredicate = (data: Certification, filter: string) => {
      const searchText = filter.toLowerCase();
      return data.certification_name.toLowerCase().includes(searchText) ||
             data.certification_description.toLowerCase().includes(searchText);
    };
  }

  ngAfterViewInit(): void {
    if (this.expertisePaginator) {
      this.expertiseDataSource.paginator = this.expertisePaginator;
    }
    if (this.expertiseSort) {
      this.expertiseDataSource.sort = this.expertiseSort;
    }
    if (this.qualificationPaginator) {
      this.qualificationDataSource.paginator = this.qualificationPaginator;
    }
    if (this.qualificationSort) {
      this.qualificationDataSource.sort = this.qualificationSort;
    }
    if (this.certificationPaginator) {
      this.certificationDataSource.paginator = this.certificationPaginator;
    }
    if (this.certificationSort) {
      this.certificationDataSource.sort = this.certificationSort;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onTabChange(event: MatTabChangeEvent): void {
    this.activeTabIndex = event.index;
  }

  // Expertise methods
  loadExpertise(): void {
    this.expertiseLoading = true;
    this.profileService.getExpertise().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.expertiseDataSource.data = response.data.map((e) => new Expertise(e));
        } else {
          this.expertiseError = response.message || 'No data received';
        }
        this.expertiseLoading = false;
        this.refreshExpertiseTable();
      },
      error: (err) => {
        this.expertiseError = 'Failed to load expertise.';
        this.expertiseLoading = false;
        console.error(err);
      }
    });
  }

  refreshExpertiseTable(): void {
    if (this.expertiseSort) {
      this.expertiseDataSource.sort = this.expertiseSort;
    }
    if (this.expertisePaginator) {
      this.expertiseDataSource.paginator = this.expertisePaginator;
    }
  }

  applyExpertiseFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.expertiseDataSource.filter = filterValue;
  }

  createExpertise(): void {
    this.router.navigate(['/admin/profile/add-expertise']);
  }

  editExpertise(expertise: Expertise): void {
    this.openEditExpertiseDialog(expertise);
  }

  openEditExpertiseDialog(expertise: Expertise): void {
    const dialogRef = this.dialog.open(EditExpertiseComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        expertise_id: expertise.expertise_id,
        expertise_name: expertise.expertise_name,
        expertise_description: expertise.expertise_description || '',
        is_active: expertise.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadExpertise();
        this.snackBar.open('Expertise updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onExpertiseRowClick(item: Expertise): void {
    this.openEditExpertiseDialog(item);
  }

  deleteExpertise(expertise: Expertise): void {
    const dialogRef = this.dialog.open(ExpertiseDeleteComponent, {
      data: expertise,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Expertise deleted successfully');
        // Remove from local data source
        this.expertiseDataSource.data = this.expertiseDataSource.data.filter(
          (record) => record.expertise_id !== expertise.expertise_id
        );
        this.refreshExpertiseTable();
        this.showNotification(
          'snackbar-success',
          'Delete Record Successfully...!!!',
          'bottom',
          'center'
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          'Failed to delete record...!!!',
          'bottom',
          'center'
        );
      }
      // If result is undefined/null, user cancelled - no action needed
    });
  }

  // Qualification methods
  loadQualifications(): void {
    this.qualificationLoading = true;
    this.profileService.getQualifications().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.qualificationDataSource.data = response.data.map((q) => new Qualification(q));
        } else {
          this.qualificationError = response.message || 'No data received';
        }
        this.qualificationLoading = false;
        this.refreshQualificationTable();
      },
      error: (err) => {
        this.qualificationError = 'Failed to load qualifications.';
        this.qualificationLoading = false;
        console.error(err);
      }
    });
  }

  refreshQualificationTable(): void {
    if (this.qualificationSort) {
      this.qualificationDataSource.sort = this.qualificationSort;
    }
    if (this.qualificationPaginator) {
      this.qualificationDataSource.paginator = this.qualificationPaginator;
    }
  }

  applyQualificationFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.qualificationDataSource.filter = filterValue;
  }

  createQualification(): void {
    this.router.navigate(['/admin/profile/add-qualification']);
  }

  editQualification(qualification: Qualification): void {
    this.openEditQualificationDialog(qualification);
  }

  openEditQualificationDialog(qualification: Qualification): void {
    const dialogRef = this.dialog.open(EditQualificationComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        qualification_id: qualification.qualification_id,
        qualification_name: qualification.qualification_name,
        qualification_description: qualification.qualification_description || '',
        is_active: qualification.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadQualifications();
        this.snackBar.open('Qualification updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onQualificationRowClick(item: Qualification): void {
    this.openEditQualificationDialog(item);
  }

  deleteQualification(qualification: Qualification): void {
    const dialogRef = this.dialog.open(QualificationDeleteComponent, {
      data: qualification,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Qualification deleted successfully');
        // Remove from local data source
        this.qualificationDataSource.data = this.qualificationDataSource.data.filter(
          (record) => record.qualification_id !== qualification.qualification_id
        );
        this.refreshQualificationTable();
        this.showNotification(
          'snackbar-success',
          'Delete Record Successfully...!!!',
          'bottom',
          'center'
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          'Failed to delete record...!!!',
          'bottom',
          'center'
        );
      }
      // If result is undefined/null, user cancelled - no action needed
    });
  }

  // Certification methods
  loadCertifications(): void {
    this.certificationLoading = true;
    this.certificationError = null;
    this.profileService.getCertifications().subscribe({
      next: (response) => {
        console.log('Certifications API Response:', response);
        if (response.status_code === 200) {
          if (response.data && Array.isArray(response.data)) {
            this.certificationDataSource.data = response.data.map((c) => {
              console.log('Mapping certification:', c);
              return new Certification(c);
            });
          } else {
            this.certificationError = 'Invalid data format received';
            this.certificationDataSource.data = [];
          }
        } else {
          this.certificationError = response.message || 'No data received';
          this.certificationDataSource.data = [];
        }
        this.certificationLoading = false;
        this.refreshCertificationTable();
      },
      error: (err) => {
        console.error('Error loading certifications:', err);
        this.certificationError = err?.error?.message || 'Failed to load certifications.';
        this.certificationLoading = false;
        this.certificationDataSource.data = [];
      }
    });
  }

  refreshCertificationTable(): void {
    if (this.certificationSort) {
      this.certificationDataSource.sort = this.certificationSort;
    }
    if (this.certificationPaginator) {
      this.certificationDataSource.paginator = this.certificationPaginator;
    }
  }

  applyCertificationFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.certificationDataSource.filter = filterValue;
  }

  createCertification(): void {
    this.router.navigate(['/admin/profile/add-certification']);
  }

  editCertification(certification: Certification): void {
    this.openEditCertificationDialog(certification);
  }

  openEditCertificationDialog(certification: Certification): void {
    console.log('Opening edit dialog for certification:', certification);
    console.log('Certification ID:', certification.certification_id);
    
    if (!certification.certification_id || certification.certification_id === 0) {
      console.error('Invalid certification ID:', certification.certification_id);
      this.snackBar.open('Invalid certification ID', 'Close', { duration: 3000 });
      return;
    }
    
    const dialogRef = this.dialog.open(EditCertificationComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        certification_id: certification.certification_id,
        certification_name: certification.certification_name,
        certification_description: certification.certification_description || '',
        is_active: certification.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadCertifications();
        this.snackBar.open('Certification updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onCertificationRowClick(item: Certification): void {
    this.openEditCertificationDialog(item);
  }

  deleteCertification(certification: Certification): void {
    const dialogRef = this.dialog.open(CertificationDeleteComponent, {
      data: certification,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Certification deleted successfully');
        // Remove from local data source
        this.certificationDataSource.data = this.certificationDataSource.data.filter(
          (record) => record.certification_id !== certification.certification_id
        );
        this.refreshCertificationTable();
        this.showNotification(
          'snackbar-success',
          'Delete Record Successfully...!!!',
          'bottom',
          'center'
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          'Failed to delete record...!!!',
          'bottom',
          'center'
        );
      }
      // If result is undefined/null, user cancelled - no action needed
    });
  }

  showNotification(
    colorName: string,
    text: string,
    placementFrom: MatSnackBarVerticalPosition,
    placementAlign: MatSnackBarHorizontalPosition
  ) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }
}
