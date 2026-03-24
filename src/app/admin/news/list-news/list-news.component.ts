import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  AfterViewInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition,
} from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject } from 'rxjs';
import { NewsFormComponent } from './dialogs/form-dialog/form-dialog.component';
import { NewsDeleteComponent } from './dialogs/delete/delete.component';
import { MatOptionModule, MatRippleModule } from '@angular/material/core';
import { NewsService } from './news.service';
import { News, NewsResponse } from './news.model';
import { rowsAnimation, TableExportUtil } from '@shared';
import { formatDate, DatePipe, CommonModule, NgClass } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { Direction } from '@angular/cdk/bidi';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/components/table-show-hide-column/table-show-hide-column.component';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-all-news',
  templateUrl: './list-news.component.html',
  styleUrls: ['./list-news.component.scss'],
  animations: [rowsAnimation],
  imports: [
    BreadcrumbComponent,
    FeatherIconsComponent,
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSelectModule,
    ReactiveFormsModule,
    FormsModule,
    MatOptionModule,
    MatCheckboxModule,
    MatTableModule,
    MatSortModule,

    MatRippleModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatPaginatorModule,
    TranslateModule,
    DatePipe,
    TableShowHideColumnComponent,
  ],
})
export class ListNewsComponent implements OnInit, OnDestroy, AfterViewInit {
  columnDefinitions = [
    {
      def: 'select',
      label: 'Select',
      labelKey: 'NEWS_PAGE.TABLE.SELECT',
      type: 'checkbox',
      visible: true,
    },

    {
      def: 'title',
      label: 'Title',
      labelKey: 'NEWS_PAGE.TABLE.TITLE',
      type: 'text',
      visible: true,
    },
    {
      def: 'owner_name',
      label: 'Author',
      labelKey: 'NEWS_PAGE.TABLE.AUTHOR',
      type: 'text',
      visible: true,
    },
    {
      def: 'like_count',
      label: 'Like Count',
      labelKey: 'NEWS_PAGE.TABLE.LIKE_COUNT',
      type: 'text',
      visible: true,
    },
    {
      def: 'comment_count',
      label: 'Comment Count',
      labelKey: 'NEWS_PAGE.TABLE.COMMENT_COUNT',
      type: 'text',
      visible: true,
    },
    {
      def: 'content_read_by',
      label: 'Content Read By',
      labelKey: 'NEWS_PAGE.TABLE.CONTENT_READ_BY',
      type: 'text',
      visible: true,
    },

    {
      def: 'create_date',
      label: 'Date',
      labelKey: 'NEWS_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'NEWS_PAGE.TABLE.ACTIONS',
      type: 'actionBtn',
      visible: true,
    },
  ];

  dataSource = new MatTableDataSource<News>([]);
  selection = new SelectionModel<News>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;

  // Server-side pagination properties
  totalRecords = 0;
  currentPage = 0;
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];

  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;

  breadscrums = [
    {
      title: 'NEWS_PAGE.TITLE',
      items: ['MENUITEMS.NEWS.TEXT'],
      active: 'NEWS_PAGE.TITLE',
      itemLinks: ['/admin/news/list'],
      activeItemLink: '/admin/news/list',
    },
  ];

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public newsService: NewsService,
    private snackBar: MatSnackBar,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    // Set initial paginator values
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

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh() {
    this.currentPage = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    this.loadData();
  }

  getDisplayedColumns(): string[] {
    return this.columnDefinitions
      .filter((cd) => cd.visible)
      .map((cd) => cd.def);
  }

  loadData() {
    this.isLoading = true;
    this.newsService.getNews(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        if (response.data) {
          this.dataSource.data = response.data.map((n) => new News(n));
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

  private refreshTable() {
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();

    // For server-side pagination, we need to implement search on the server
    // For now, we'll use client-side filtering but reset to first page
    this.dataSource.filter = filterValue;

    // Reset to first page when filtering
    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.currentPage = 0;
    }
  }

  addNew() {
    this.router.navigate(['/admin/news/add-news']);
  }

  editCall(row: News) {
    this.router.navigate(['/admin/news/edit-news', row.news_id]);
  }

  openDialog(action: 'add' | 'edit', data?: NewsResponse) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(NewsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: { student: data, action },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (action === 'add') {
          this.dataSource.data = [result, ...this.dataSource.data];
        } else {
          this.updateRecord(result);
        }
        this.refreshTable();
        this.showNotification(
          action === 'add' ? 'snackbar-success' : 'black',
          `${action === 'add' ? 'Add' : 'Edit'} Record Successfully...!!!`,
          'bottom',
          'center'
        );
      }
    });
  }

  private updateRecord(updatedRecord: News) {
    const index = this.dataSource.data.findIndex(
      (record) => record.news_id === updatedRecord.news_id
    );
    if (index !== -1) {
      this.dataSource.data[index] = updatedRecord;
      this.dataSource._updateChangeSubscription();
    }
  }

  deleteItem(row: News) {
    const dialogRef = this.dialog.open(NewsDeleteComponent, {
      data: row,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('News deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.news_id !== row.news_id
        );
        this.refreshTable();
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

  exportExcel() {
    // const exportData = this.dataSource.filteredData.map((x) => ({
    //   Name: x.name,
    //   Email: x.email,
    //   Gender: x.gender,
    //   Mobile: x.mobile,
    //   Department: x.department,
    //   'Roll Number': x.rollNo,
    //   'Date of Birth':
    //     formatDate(new Date(x.date_of_birth), 'yyyy-MM-dd', 'en') || '',
    //   Address: x.address,
    //   'Enrollment Date':
    //     formatDate(new Date(x.enrollment_date), 'yyyy-MM-dd', 'en') || '',
    //   'Graduation Year': x.graduation_year,
    //   'Parent/Guardian Name': x.parent_guardian_name,
    //   'Parent/Guardian Mobile': x.parent_guardian_mobile,
    //   Status: x.status,
    //   'Profile Completion': x.profile_completion_status,
    //   'Scholarship Status': x.scholarship_status,
    // }));

    // TableExportUtil.exportToExcel(exportData, 'student_export');
  }

  isAllSelected() {
    return this.selection.selected.length === this.dataSource.data.length;
  }

  masterToggle() {
    this.isAllSelected()
      ? this.selection.clear()
      : this.dataSource.data.forEach((row) => this.selection.select(row));
  }

  removeSelectedRows() {
    const totalSelect = this.selection.selected.length;
    const selectedItems = [...this.selection.selected];

    // Delete each selected item via API
    let deletedCount = 0;
    let errorCount = 0;

    selectedItems.forEach((item, index) => {
      this.newsService.deleteNews(item.news_id.toString()).subscribe({
        next: (response) => {
          console.log(`News ${item.news_id} deleted successfully:`, response);
          deletedCount++;

          // Remove from local data source
          this.dataSource.data = this.dataSource.data.filter(
            (record) => record.news_id !== item.news_id
          );

          // If this is the last item, show notification and refresh
          if (deletedCount + errorCount === totalSelect) {
            this.selection.clear();
            this.refreshTable();

            if (errorCount === 0) {
              this.showNotification(
                'snackbar-success',
                `${deletedCount} Record(s) Deleted Successfully...!!!`,
                'bottom',
                'center'
              );
            } else {
              this.showNotification(
                'snackbar-warning',
                `${deletedCount} Record(s) Deleted, ${errorCount} Failed...!!!`,
                'bottom',
                'center'
              );
            }
          }
        },
        error: (error) => {
          console.error(`Error deleting news ${item.news_id}:`, error);
          errorCount++;

          // If this is the last item, show notification
          if (deletedCount + errorCount === totalSelect) {
            this.selection.clear();
            this.refreshTable();

            if (deletedCount > 0) {
              this.showNotification(
                'snackbar-warning',
                `${deletedCount} Record(s) Deleted, ${errorCount} Failed...!!!`,
                'bottom',
                'center'
              );
            } else {
              this.showNotification(
                'snackbar-danger',
                `Failed to delete ${errorCount} Record(s)...!!!`,
                'bottom',
                'center'
              );
            }
          }
        }
      });
    });
  }
  onContextMenu(event: MouseEvent, item: News) {
    event.preventDefault();
    this.contextMenuPosition = {
      x: `${event.clientX}px`,
      y: `${event.clientY}px`,
    };
    if (this.contextMenu) {
      this.contextMenu.menuData = { item };
      this.contextMenu.menu?.focusFirstItem('mouse');
      this.contextMenu.openMenu();
    }
  }
}
