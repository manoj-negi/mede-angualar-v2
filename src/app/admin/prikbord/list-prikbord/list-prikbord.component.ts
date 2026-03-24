import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { PrikbordService } from '../prikbord.service';
import { Prikbord } from '../prikbord.model';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-prikbord',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    BreadcrumbComponent,
    TableShowHideColumnComponent,
    TranslateModule,
    FeatherIconsComponent
  ],
  templateUrl: './list-prikbord.component.html',
  styleUrls: ['./list-prikbord.component.scss'],
})
export class ListPrikbordComponent implements OnInit, AfterViewInit {
  columnDefinitions = [
    {
      def: 'prik_image',
      label: 'Image',
      labelKey: 'PRIKBORD_PAGE.TABLE.IMAGE',
      type: 'image',
      visible: true,
    },
    {
      def: 'title',
      label: 'Title',
      labelKey: 'PRIKBORD_PAGE.TABLE.TITLE',
      type: 'text',
      visible: true,
    },
    {
      def: 'created_at',
      label: 'Date',
      labelKey: 'PRIKBORD_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'user_full_name',
      label: 'User',
      labelKey: 'PRIKBORD_PAGE.TABLE.USER',
      type: 'text',
      visible: true,
    },
    {
      def: 'description',
      label: 'Details',
      labelKey: 'PRIKBORD_PAGE.TABLE.DETAILS',
      type: 'text',
      visible: true,
    },
    {
      def: 'total_views',
      label: 'Views',
      labelKey: 'PRIKBORD_PAGE.TABLE.VIEWS',
      type: 'number',
      visible: true,
    },
    {
      def: 'likes_count',
      label: 'Likes',
      labelKey: 'PRIKBORD_PAGE.TABLE.LIKES',
      type: 'number',
      visible: true,
    },
    {
      def: 'total_comments',
      label: 'Comments',
      labelKey: 'PRIKBORD_PAGE.TABLE.COMMENTS',
      type: 'number',
      visible: true,
    },
    {
      def: 'is_open',
      label: 'Open',
      labelKey: 'PRIKBORD_PAGE.TABLE.OPEN',
      type: 'toggle',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'PRIKBORD_PAGE.TABLE.ACTIONS',
      type: 'actionBtn',
      visible: true
    },
  ];

  // Dynamic getter for displayed columns based on visibility
  get displayedColumns(): string[] {
    return ['select', ...this.columnDefinitions
      .filter(col => col.visible)
      .map(col => col.def)
    ];
  }

  dataSource = new MatTableDataSource<Prikbord>([]);
  selection = new SelectionModel<Prikbord>(true, []);
  isLoading = true;

  // Server-side pagination properties (copied from News)
  totalRecords = 0;
  currentPage = 0;
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];

  breadscrums = [
    {
      title: 'PRIKBORD_PAGE.BREADCRUMB.TITLE',
      items: ['PRIKBORD_PAGE.BREADCRUMB.TITLE'],
      active: 'PRIKBORD_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/prikbord/list'],
      activeItemLink: '/admin/prikbord/list',
    },
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private prikbordService: PrikbordService,
    private router: Router,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit(): void {
    // Set initial paginator values (copied from News)
    this.paginator.pageSize = this.pageSize;
    this.paginator.pageIndex = this.currentPage;

    // Subscribe to paginator changes for server-side pagination
    this.paginator.page.subscribe((event) => {
      this.currentPage = event.pageIndex;
      this.pageSize = event.pageSize;
      this.loadData();
    });

    // Configure the paginator
    this.paginator.pageSizeOptions = this.pageSizeOptions;
  }

  loadData(): void {
    this.isLoading = true;
    this.prikbordService.getAllPrikbords(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        if (response.data) {
          // Normalize is_open to always be a number (0 or 1)
          const normalizedData = response.data.map(item => ({
            ...item,
            is_open: item.is_open === 1 ? 1 : 0
          }));
          this.dataSource.data = normalizedData;
          this.totalRecords = response.recordsTotal;
        }
        this.isLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  private refreshTable(): void {
    this.dataSource.sort = this.sort;
  }

  refresh(): void {
    this.currentPage = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.loadData();
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();

    // For server-side pagination, we need to implement search on the server
    // For now, just reset to first page
    this.currentPage = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.loadData();
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() ?
      this.selection.clear() :
      this.dataSource.data.forEach(row => this.selection.select(row));
  }

  removeSelectedRows(): void {
    const selectedPrikbords = this.selection.selected;
    if (selectedPrikbords.length > 0) {
      // Implement bulk delete logic here
      console.log('Deleting selected prikbords:', selectedPrikbords);
      // After successful deletion, clear selection and reload data
      this.selection.clear();
      this.loadData();
    }
  }

  // exportExcel(): void {
  //   // Implement Excel export logic here
  //   console.log('Exporting prikbords to Excel');
  // }

  // Status toggle functionality
  onStatusToggle(prikbord: Prikbord, event: any): void {
    const newStatus = event.checked ? 1 : 0;
    this.prikbordService.updatePrikbordActive(prikbord.id, newStatus).subscribe({
      next: (response) => {
        console.log('Status updated successfully', response);
        prikbord.is_open = newStatus;
        this.showNotification(
          'snackbar-success',
          this.translate.instant('PRIKBORD_PAGE.MESSAGES.STATUS_UPDATE_SUCCESS'),
          'bottom',
          'center'
        );
      },
      error: (err) => {
        console.error('Error updating status:', err);
        // Revert the toggle in the UI if the API call fails
        event.source.checked = !event.checked;
        this.showNotification(
          'snackbar-error',
          err?.error?.message || this.translate.instant('PRIKBORD_PAGE.MESSAGES.STATUS_UPDATE_ERROR'),
          'bottom',
          'center'
        );
      }
    });
  }

  showNotification(
    colorName: string,
    text: string,
    placementFrom: MatSnackBarVerticalPosition,
    placementAlign: MatSnackBarHorizontalPosition
  ) {
    this.snackBar.open(text, this.translate.instant('COMMON.CLOSE'), {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }

  // Placeholder for actions like edit, delete
  editPrikbord(prikbord: Prikbord): void {
    console.log('Edit prikbord:', prikbord);
    this.router.navigate(['/admin/prikbord/edit-prikbord', prikbord.id]);
  }

  deletePrikbord(prikbord: Prikbord): void {
    if (confirm(this.translate.instant('PRIKBORD_PAGE.MESSAGES.DELETE_CONFIRM'))) {
      this.prikbordService.deletePrikbord(prikbord.id).subscribe({
        next: () => {
          console.log('Prikbord deleted successfully');
          this.loadData();
          this.showNotification(
            'snackbar-success',
            this.translate.instant('PRIKBORD_PAGE.MESSAGES.DELETE_SUCCESS'),
            'bottom',
            'center'
          );
        },
        error: (err) => {
          console.error('Error deleting prikbord:', err);
          this.showNotification(
            'snackbar-error',
            err?.error?.message || this.translate.instant('PRIKBORD_PAGE.MESSAGES.DELETE_ERROR'),
            'bottom',
            'center'
          );
        }
      });
    }
  }
}
