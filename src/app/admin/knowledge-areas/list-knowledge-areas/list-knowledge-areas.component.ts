import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { KnowledgeArea } from './knowledge-areas.model';
import { KnowledgeAreasService } from './knowledge-areas.service';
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
import { EditKnowledgeAreasComponent } from '../edit-knowledge-areas/edit-knowledge-areas.component';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { KnowledgeAreasDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-knowledge-areas',
  templateUrl: './list-knowledge-areas.component.html',
  styleUrls: ['./list-knowledge-areas.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, HttpClientModule, MatButtonModule, MatIconModule, 
    MatFormFieldModule, MatInputModule, MatTableModule, MatPaginatorModule, 
    MatSortModule, MatSlideToggleModule, MatTooltipModule, MatProgressSpinnerModule,
    MatDialogModule, MatSnackBarModule, TranslateModule, BreadcrumbComponent
  ]
})
export class ListKnowledgeAreasComponent implements OnInit {
  displayedColumns: string[] = ['name', 'active', 'unlocked', 'sortOrder', 'categories', 'courses', 'actions'];
  knowledgeAreas: KnowledgeArea[] = [];
  filteredData: KnowledgeArea[] = [];
  paginatedData: KnowledgeArea[] = [];

  searchTerm = '';
  itemsPerPage = 25;
  currentPage = 1;
  totalPages = 1;
  pages: number[] = [];

  sort = { field: 'name', direction: 'asc' };

  loading = true;
  error: string | null = null;

  breadscrums = [
    {
      title: 'KNOWLEDGE_AREAS_PAGE.TITLE',
      items: ['KNOWLEDGE_AREAS_PAGE.TITLE'],
      active: 'KNOWLEDGE_AREAS_PAGE.TITLE',
      itemLinks: ['/admin/knowledge-areas/list'],
      activeItemLink: '/admin/knowledge-areas/list',
    },
  ];

  constructor(
    private knowledgeAreasService: KnowledgeAreasService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.knowledgeAreasService.getKnowledgeAreas().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.knowledgeAreas = response.data;
          this.filterData();
        } else {
          this.error = response.message;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load knowledge areas.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  filterData(): void {
    let filtered = this.knowledgeAreas;

    if (this.searchTerm) {
      const lowercasedTerm = this.searchTerm.toLowerCase();
      filtered = filtered.filter(item => item.knowledge_area_name.toLowerCase().includes(lowercasedTerm));
    }

    this.filteredData = filtered;
    this.sortData();
  }

  sortData(): void {
    this.filteredData.sort((a, b) => {
      let aValue, bValue;

      switch (this.sort.field) {
        case 'name':
          aValue = a.knowledge_area_name.toLowerCase();
          bValue = b.knowledge_area_name.toLowerCase();
          break;
        case 'active':
          aValue = a.is_active;
          bValue = b.is_active;
          break;
        case 'locked':
          aValue = a.is_locked;
          bValue = b.is_locked;
          break;
        default:
          aValue = a.knowledge_area_name.toLowerCase();
          bValue = b.knowledge_area_name.toLowerCase();
      }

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

  isItemActive(item: KnowledgeArea): boolean {
    return item.is_active === 1;
  }

  isItemUnlocked(item: KnowledgeArea): boolean {
    return item.is_locked === 0;
  }

  toggleActive(item: KnowledgeArea): void {
    item.is_active = item.is_active === 1 ? 0 : 1;
    console.log(`Toggled active for ${item.knowledge_area_name}`);
  }

  toggleUnlocked(item: KnowledgeArea): void {
    item.is_locked = item.is_locked === 0 ? 1 : 0;
    console.log(`Toggled unlocked for ${item.knowledge_area_name}`);
  }

  deleteItem(item: KnowledgeArea): void {
    const dialogRef = this.dialog.open(KnowledgeAreasDeleteComponent, {
      data: item,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Knowledge area deleted successfully');
        // Remove from local data source
        this.knowledgeAreas = this.knowledgeAreas.filter(ka => ka.knowledge_area_id !== item.knowledge_area_id);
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

  createKnowledgeArea(): void {
    this.router.navigate(['/admin/knowledge-areas/add-knowledge-areas']);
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

  openEditKnowledgeAreaDialog(knowledgeArea: KnowledgeArea): void {
    const dialogRef = this.dialog.open(EditKnowledgeAreasComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        knowledge_area_id: knowledgeArea.knowledge_area_id,
        knowledge_area_name: knowledgeArea.knowledge_area_name,
        knowledge_area_description: knowledgeArea.knowledge_area_description || '',
        knowledge_area_banner_icon: knowledgeArea.knowledge_area_banner_icon || '',
        is_active: knowledgeArea.is_active,
        is_locked: knowledgeArea.is_locked,
        sort_order: knowledgeArea.sort_order,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.ngOnInit();
        this.snackBar.open('Knowledge area updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onRowClick(item: KnowledgeArea): void {
    this.openEditKnowledgeAreaDialog(item);
  }
}