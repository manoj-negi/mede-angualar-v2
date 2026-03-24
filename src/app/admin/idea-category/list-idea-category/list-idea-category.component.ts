import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { IdeaCategory } from './idea-category.model';
import { IdeaCategoryService } from './idea-category.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditIdeaCategoryComponent } from '../edit-idea-category/edit-idea-category.component';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { IdeaCategoryDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
@Component({
  selector: 'app-list-idea-category',
  templateUrl: './list-idea-category.component.html',
  styleUrls: ['./list-idea-category.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatSlideToggleModule, MatTooltipModule, MatProgressSpinnerModule,
    MatDialogModule, MatSnackBarModule, TranslateModule, BreadcrumbComponent
  ]
})
export class ListIdeaCategoryComponent implements OnInit {
  breadscrums = [
    {
      title: 'IDEA_CATEGORY_PAGE.TITLE',
      items: ['IDEA_CATEGORY_PAGE.TITLE'],
      active: 'IDEA_CATEGORY_PAGE.TITLE',
      itemLinks: ['/admin/idea-category/list'],
      activeItemLink: '/admin/idea-category/list',
    },
  ];

  displayedColumns: string[] = ['name', 'active', 'actions'];
  ideaCategories: IdeaCategory[] = [];
  filteredData: IdeaCategory[] = [];
  paginatedData: IdeaCategory[] = [];

  searchTerm = '';
  itemsPerPage = 25;
  currentPage = 1;
  totalPages = 1;
  pages: number[] = [];

  sort = { field: 'name', direction: 'asc' };

  loading = true;
  error: string | null = null;

  constructor(
    private ideaCategoryService: IdeaCategoryService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.ideaCategoryService.getIdeaCategories().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.ideaCategories = response.data;
          this.filterData();
        } else {
          this.error = response.message;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load idea categories.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  filterData(): void {
    let filtered = this.ideaCategories;

    if (this.searchTerm) {
      const lowercasedTerm = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item => item.idea_category_name.toLowerCase().includes(lowercasedTerm));
    }

    this.filteredData = filtered;
    this.sortData();
  }

  sortData(): void {
    this.filteredData.sort((a, b) => {
      const aValue = a.idea_category_name.toLowerCase();
      const bValue = b.idea_category_name.toLowerCase();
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

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchTerm = filterValue.trim();
    this.currentPage = 1;
    this.filterData();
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

  isItemActive(item: IdeaCategory): boolean {
    return item.is_active === 1;
  }

  toggleActive(item: IdeaCategory): void {
    item.is_active = item.is_active === 1 ? 0 : 1;
    console.log(`Toggled active for ${item.idea_category_name}`);
  }

  deleteItem(item: IdeaCategory): void {
    const dialogRef = this.dialog.open(IdeaCategoryDeleteComponent, {
      data: item,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Idea category deleted successfully');
        // Remove from local data source
        this.ideaCategories = this.ideaCategories.filter(ic => ic.idea_category_id !== item.idea_category_id);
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

  createIdeaCategory(): void {
    this.router.navigate(['/admin/idea-category/add-idea-category']);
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

  get paginationInfo(): string {
    const start = this.filteredData.length > 0 ? (this.currentPage - 1) * this.itemsPerPage + 1 : 0;
    const end = Math.min(this.currentPage * this.itemsPerPage, this.filteredData.length);
    return `Showing ${start} to ${end} of ${this.filteredData.length} entries`;
  }

  openEditIdeaCategoryDialog(ideaCategory: IdeaCategory): void {
    const dialogRef = this.dialog.open(EditIdeaCategoryComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: {
        idea_category_id: ideaCategory.idea_category_id,
        idea_category_name: ideaCategory.idea_category_name,
        is_active: ideaCategory.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.ngOnInit();
        this.snackBar.open('Idea category updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onRowClick(item: IdeaCategory): void {
    this.openEditIdeaCategoryDialog(item);
  }
}