import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { BusinessUnit, Department } from './organisation.model';
import { OrganisationService } from './organisation.service';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule, MatTabChangeEvent } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditBusinessUnitComponent } from '../edit-business-unit/edit-business-unit.component';
import { EditDepartmentComponent } from '../edit-department/edit-department.component';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { BusinessUnitDeleteComponent } from './dialogs/delete-business-unit/delete-business-unit.component';
import { DepartmentDeleteComponent } from './dialogs/delete-department/delete-department.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-list-organisation',
  templateUrl: './list-organisation.component.html',
  styleUrls: ['./list-organisation.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatTabsModule, MatTableModule,
    MatPaginatorModule, MatSortModule, MatSlideToggleModule, MatTooltipModule, MatSelectModule,
    MatDialogModule, MatSnackBarModule, TranslateModule, BreadcrumbComponent]
})
export class ListOrganisationComponent implements OnInit {
  breadscrums = [
    {
      title: 'ORGANISATION_PAGE.TITLE',
      items: ['ORGANISATION_PAGE.TITLE'],
      active: 'ORGANISATION_PAGE.TITLE',
      itemLinks: ['/admin/organisation/list'],
      activeItemLink: '/admin/organisation/list',
    },
  ];
  displayedColumns: string[] = ['name', 'active', 'actions'];
  businessUnits: BusinessUnit[] = [];
  departments: Department[] = [];
  filteredData: (BusinessUnit | Department)[] = [];
  paginatedData: (BusinessUnit | Department)[] = [];

  activeTab: 'business-unit' | 'departments' = 'business-unit';
  searchTerm = '';
  itemsPerPage = 25;
  currentPage = 1;
  totalPages = 1;
  pages: number[] = [];

  sort = { field: 'name', direction: 'asc' };

  loading = true;
  error: string | null = null;

  // create handled via separate pages

  constructor(
    private organisationService: OrganisationService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.organisationService.getAllOrganisationData().subscribe({
      next: (response) => {
        if (response.businessUnits.status_code === 200 && response.departments.status_code === 200) {
          this.businessUnits = response.businessUnits.data;
          this.departments = response.departments.data;
          this.filterData();
        } else {
          this.error = 'Failed to load organisation data';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load organisations.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  filterData(): void {
    const data = (this.activeTab === 'business-unit' ? this.businessUnits : this.departments) as (BusinessUnit | Department)[];
    let filtered = data;

    if (this.searchTerm) {
      const lowercasedTerm = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item => this.getItemName(item).toLowerCase().includes(lowercasedTerm));
    }

    this.filteredData = filtered;
    this.sortData();
  }

  sortData(): void {
    this.filteredData.sort((a, b) => {
      const aValue = this.getItemName(a).toLowerCase();
      const bValue = this.getItemName(b).toLowerCase();
      const direction = this.sort.direction === 'asc' ? 1 : -1;

      if (aValue < bValue) return -1 * direction;
      if (aValue > bValue) return 1 * direction;
      return 0;
    });

    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
    this.paginate();
  }

  paginate(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedData = this.filteredData.slice(startIndex, startIndex + this.itemsPerPage);
  }

  goToPage(page: number | 'first' | 'previous' | 'next' | 'last'): void {
    if (typeof page === 'number') {
      this.currentPage = page;
    } else {
      switch (page) {
        case 'first': this.currentPage = 1; break;
        case 'previous': if (this.currentPage > 1) this.currentPage--; break;
        case 'next': if (this.currentPage < this.totalPages) this.currentPage++; break;
        case 'last': this.currentPage = this.totalPages; break;
      }
    }
    this.paginate();
  }

  getItemName(item: BusinessUnit | Department): string {
    if ('departments' in item) {
      return item.business_unit_name;
    } else {
      return item.department_name;
    }
  }

  isItemActive(item: BusinessUnit | Department): boolean {
    return item.is_active === 1;
  }

  toggleActive(item: BusinessUnit | Department): void {
    item.is_active = item.is_active === 1 ? 0 : 1;
    console.log(`Toggled active for ${this.getItemName(item)}`);
  }

  deleteItem(item: BusinessUnit | Department): void {
    if (this.activeTab === 'business-unit' && 'business_unit_id' in item) {
      const dialogRef = this.dialog.open(BusinessUnitDeleteComponent, {
        data: item as BusinessUnit,
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result === true) {
          // The dialog component successfully deleted the item
          console.log('Business unit deleted successfully');
          // Remove from local data source
          this.businessUnits = this.businessUnits.filter(
            (bu) => bu.business_unit_id !== (item as BusinessUnit).business_unit_id
          );
          this.filterData();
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
    } else if (this.activeTab === 'departments' && 'department_id' in item) {
      const dialogRef = this.dialog.open(DepartmentDeleteComponent, {
        data: item as Department,
      });
      dialogRef.afterClosed().subscribe((result) => {
        if (result === true) {
          // The dialog component successfully deleted the item
          console.log('Department deleted successfully');
          // Remove from local data source
          this.departments = this.departments.filter(
            (d) => d.department_id !== (item as Department).department_id
          );
          this.filterData();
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

  createBU(): void {
    this.router.navigate(['/admin/organisation/add-business-unit']);
  }

  createDept(): void {
    this.router.navigate(['/admin/organisation/add-department']);
  }

  sortTable(field: string): void {
    if (this.sort.field === field) {
      this.sort.direction = this.sort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      this.sort.field = field;
      this.sort.direction = 'asc';
    }
    this.sortData();
  }

  getSortIcon(field: string): string {
    if (this.sort.field === field) {
      return this.sort.direction === 'asc' ? '▲' : '▼';
    }
    return '⬍';
  }

  switchTab(event: MatTabChangeEvent): void {
    this.activeTab = event.index === 0 ? 'business-unit' : 'departments';
    this.currentPage = 1;
    this.filterData();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchTerm = filterValue.trim();
    this.currentPage = 1;
    this.filterData();
  }

  get paginationInfo(): string {
    const start = this.filteredData.length > 0 ? (this.currentPage - 1) * this.itemsPerPage + 1 : 0;
    const end = Math.min(this.currentPage * this.itemsPerPage, this.filteredData.length);
    return `Showing ${start} to ${end} of ${this.filteredData.length} entries`;
  }

  // removed inline create handlers

  private reloadData(): void {
    this.organisationService.getAllOrganisationData().subscribe({
      next: (response) => {
        if (response.businessUnits.status_code === 200 && response.departments.status_code === 200) {
          this.businessUnits = response.businessUnits.data;
          this.departments = response.departments.data;
          this.error = null;
          this.filterData();
        } else {
          this.error = 'Failed to refresh organisation data';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to refresh organisations.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  openEditBusinessUnitDialog(businessUnit: BusinessUnit): void {
    const dialogRef = this.dialog.open(EditBusinessUnitComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: {
        business_unit_id: businessUnit.business_unit_id,
        business_unit_name: businessUnit.business_unit_name,
        business_unit_description: businessUnit.business_unit_description || '',
        is_active: businessUnit.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.reloadData();
        this.snackBar.open('Business unit updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onRowClick(item: BusinessUnit | Department): void {
    if (this.activeTab === 'business-unit' && 'business_unit_id' in item) {
      this.openEditBusinessUnitDialog(item as BusinessUnit);
    } else if (this.activeTab === 'departments' && 'department_id' in item) {
      this.openEditDepartmentDialog(item as Department);
    }
  }

  openEditDepartmentDialog(department: Department): void {
    const dialogRef = this.dialog.open(EditDepartmentComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: {
        department_id: department.department_id,
        department_name: department.department_name,
        department_description: department.department_description || '',
        business_unit_id: department.business_unit_id,
        business_unit_name: department.business_unit_name,
        is_active: department.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.reloadData();
        this.snackBar.open('Department updated successfully', 'Close', { duration: 2000 });
      }
    });
  }
}