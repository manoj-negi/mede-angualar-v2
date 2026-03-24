import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatRippleModule } from '@angular/material/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { DailyDashboardService } from './daily-dashboard.service';
import { DashboardResort } from './daily-dashboard.model';
import { rowsAnimation } from '@shared/table.animations';
import { SelectionModel } from '@angular/cdk/collections';

@Component({
  selector: 'app-daily-dashboard',
  templateUrl: './daily-dashboard.component.html',
  styleUrls: ['./daily-dashboard.component.scss'],
  animations: [rowsAnimation],
  standalone: true,
  imports: [
    BreadcrumbComponent,
    TableShowHideColumnComponent,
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
    MatCheckboxModule,
    MatTableModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatPaginatorModule,
    DatePipe,
    MatDialogModule,
    MatSnackBarModule,
    MatRippleModule,
    TranslateModule,
  ],
})
export class DailyDashboardComponent implements OnInit, OnDestroy {
  columnDefinitions = [
    {
      def: 'checking_datetime',
      label: 'Date',
      labelKey: 'DAILY_DASHBOARD_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    { 
      def: 'total_guest_count', 
      label: 'Total Guest', 
      labelKey: 'DAILY_DASHBOARD_PAGE.TABLE.TOTAL_GUEST', 
      type: 'text', 
      visible: true 
    },
    { 
      def: 'checkout_guest_count', 
      label: 'Departing Guest', 
      labelKey: 'DAILY_DASHBOARD_PAGE.TABLE.DEPARTING_GUEST', 
      type: 'text', 
      visible: true 
    },
    { 
      def: 'checking_guest_count', 
      label: 'Arriving Guest', 
      labelKey: 'DAILY_DASHBOARD_PAGE.TABLE.ARRIVING_GUEST', 
      type: 'text', 
      visible: true 
    },
    { 
      def: 'actions', 
      label: 'Update', 
      labelKey: 'DAILY_DASHBOARD_PAGE.TABLE.ACTIONS', 
      type: 'actionBtn', 
      visible: true 
    }
  ];

  dataSource = new MatTableDataSource<DashboardResort>([]);
  selection = new SelectionModel<DashboardResort>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;

  breadscrums = [
    {
      title: 'DAILY_DASHBOARD_PAGE.BREADCRUMB.TITLE',
      items: ['DAILY_DASHBOARD_PAGE.BREADCRUMB.HOME'],
      active: 'DAILY_DASHBOARD_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/daily-dashboard/list'],
      activeItemLink: '/admin/daily-dashboard/list',
    },
  ];

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public dailyDashboardService: DailyDashboardService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh(): void {
    this.loadData();
  }

  getDisplayedColumns(): string[] {
    return this.columnDefinitions
      .filter((cd) => cd.visible)
      .map((cd) => cd.def);
  }

  loadData(): void {
    this.isLoading = true;
    this.dailyDashboardService.getAllDashboards().subscribe({
      next: (data: DashboardResort[]) => {
        // Filter data for last 20 hours (same as old CMS)
        let today = new Date();
        today = new Date(today.getTime() - (1000 * 60 * 60 * 20));
        const filteredData = data.filter((item: DashboardResort) => 
          new Date(item.checking_datetime) >= today
        );
        
        this.dataSource.data = filteredData;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading dashboard data:', error);
        this.isLoading = false;
        this.showSnack('DAILY_DASHBOARD_PAGE.MESSAGES.LOAD_ERROR');
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
  }

  masterToggle(): void {
    this.isAllSelected() 
      ? this.selection.clear() 
      : this.dataSource.data.forEach(row => this.selection.select(row));
  }

  removeSelectedRows(): void {
    if (this.selection.selected.length > 0) {
      const selectedIds = this.selection.selected.map(item => item.dashboard_resort_id);
      // Implement bulk delete if needed
      console.log('Deleting selected items:', selectedIds);
      this.selection.clear();
    }
  }

  addNew(): void {
    this.router.navigate(['/admin/daily-dashboard/add']);
  }

  exportExcel(): void {
    console.log('Exporting daily dashboard data to Excel');
  }

  editDashboard(row: DashboardResort): void {
    this.router.navigate(['/admin/daily-dashboard/edit', row.dashboard_resort_id]);
  }

  deleteDashboard(row: DashboardResort): void {
    if (confirm(this.translate.instant('DAILY_DASHBOARD_PAGE.MESSAGES.DELETE_CONFIRM'))) {
      this.dailyDashboardService.deleteDashboard(row.dashboard_resort_id).subscribe({
        next: () => {
          this.showSnack('DAILY_DASHBOARD_PAGE.MESSAGES.DELETE_SUCCESS');
          this.loadData();
        },
        error: (error: any) => {
          console.error('Error deleting dashboard:', error);
          this.showSnack('DAILY_DASHBOARD_PAGE.MESSAGES.DELETE_ERROR');
        }
      });
    }
  }

  onDateClick(row: DashboardResort): void {
    this.editDashboard(row);
  }

  private showSnack(messageKey: string) {
    this.snackBar.open(
      this.translate.instant(messageKey),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}
