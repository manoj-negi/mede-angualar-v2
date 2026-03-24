import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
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
import { rowsAnimation } from '@shared';
import { CommonModule, DatePipe } from '@angular/common';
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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { Router } from '@angular/router';
import { PortalService } from '../portal.service';
import { Portal } from '../portal.model';
import { PortalDeleteComponent } from './dialogs/delete/delete.component';
import { PortalDataService } from '../portal-data.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-portal',
  templateUrl: './list-portal.component.html',
  styleUrls: ['./list-portal.component.scss'],
  animations: [rowsAnimation],
  standalone: true,
  imports: [
    BreadcrumbComponent,
    TableShowHideColumnComponent,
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
    MatCheckboxModule,
    MatTableModule,
    MatSortModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSlideToggleModule,
    MatDialogModule,
    DatePipe,
    TranslateModule,
  ],
})
export class ListPortalComponent implements OnInit, OnDestroy {
  columnDefinitions = [
    {
      def: 'portal_icon',
      label: 'Portal Icon',
      labelKey: 'PORTAL_PAGE.TABLE.PORTAL_ICON',
      type: 'image',
      visible: true,
    },
    {
      def: 'portal_name',
      label: 'Portal Name',
      labelKey: 'PORTAL_PAGE.TABLE.PORTAL_NAME',
      type: 'text',
      visible: true,
    },
    {
      def: 'creation_datetime',
      label: 'Creation Date',
      labelKey: 'PORTAL_PAGE.TABLE.CREATED_DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'portal_description',
      label: 'Description',
      labelKey: 'PORTAL_PAGE.TABLE.DESCRIPTION',
      type: 'text',
      visible: true,
    },
    {
      def: 'portal_type',
      label: 'Portal Type',
      labelKey: 'PORTAL_PAGE.TABLE.PORTAL_TYPE',
      type: 'text',
      visible: true,
    },
    {
      def: 'user_roles',
      label: 'User Roles',
      labelKey: 'PORTAL_PAGE.TABLE.USER_ROLES',
      type: 'count',
      visible: true,
    },
    {
      def: 'departments',
      label: 'Departments',
      labelKey: 'PORTAL_PAGE.TABLE.DEPARTMENTS',
      type: 'count',
      visible: true,
    },
    {
      def: 'is_active',
      label: 'Active',
      labelKey: 'PORTAL_PAGE.TABLE.ACTIVE',
      type: 'toggle',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'COMMON.ACTIONS',
      type: 'actionBtn',
      visible: true,
    },
  ];

  // Dynamic getter for displayed columns based on visibility
  get displayedColumns(): string[] {
    return ['select', ...this.columnDefinitions
      .filter(col => col.visible)
      .map(col => col.def)
    ];
  }

  dataSource = new MatTableDataSource<Portal>([]);
  selection = new SelectionModel<Portal>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;

  breadscrums = [
    {
      title: 'PORTAL_PAGE.BREADCRUMB.TITLE',
      items: ['PORTAL_PAGE.BREADCRUMB.ROOT'],
      active: 'PORTAL_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/portal/list'],
      activeItemLink: '/admin/portal/list',
    },
  ];

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public portalService: PortalService,
    private portalDataService: PortalDataService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) { }

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh() {
    this.loadData();
  }

  getDisplayedColumns(): string[] {
    return this.columnDefinitions
      .filter((cd) => cd.visible)
      .map((cd) => cd.def);
  }

  loadData(): void {
    this.isLoading = true;
    this.portalService.getAllPortals().subscribe({
      next: (data: any) => {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading = false;
      },
      error: (err: any) => console.error(err),
    });
  }

  private refreshTable() {
    this.paginator.pageIndex = 0;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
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

  editPortal(portal: Portal) {
    if (!portal) {
      return;
    }
    this.portalDataService.setPortalForEdit(portal);
    this.router.navigate(['/admin/portal/edit-portal', portal.portal_id]);
  }

  onRowClick(event: MouseEvent, portal: Portal): void {
    const target = event.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('mat-checkbox') ||
      target.closest('mat-slide-toggle')
    ) {
      return;
    }
    this.editPortal(portal);
  }

  deletePortal(portal: Portal) {
    const dialogRef = this.dialog.open(PortalDeleteComponent, {
      data: portal,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.portal_id !== portal.portal_id
        );
        this.refreshTable();
        this.showNotification(
          'snackbar-success',
          this.translate.instant('PORTAL_PAGE.MESSAGES.DELETE_SUCCESS'),
          'bottom',
          'center'
        );
      } else if (result === false) {
        this.showNotification(
          'snackbar-danger',
          this.translate.instant('PORTAL_PAGE.MESSAGES.DELETE_ERROR'),
          'bottom',
          'center'
        );
      }
    });
  }

  toggleActive(portal: Portal) {
    portal.is_active = portal.is_active === 1 ? 0 : 1;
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
    const selectedPortals = this.selection.selected;
    if (selectedPortals.length > 0) {
      const totalToDelete = selectedPortals.length;
      let deletedCount = 0;
      let errorCount = 0;

      selectedPortals.forEach((portal) => {
        this.portalService.deletePortal(portal.portal_id).subscribe({
          next: () => {
            deletedCount++;
            this.dataSource.data = this.dataSource.data.filter(
              (record) => record.portal_id !== portal.portal_id
            );
            this.refreshTable();
            if (deletedCount + errorCount === totalToDelete) {
              this.selection.clear();
              const messageKey =
                errorCount === 0
                  ? 'PORTAL_PAGE.MESSAGES.BULK_DELETE_SUCCESS'
                  : 'PORTAL_PAGE.MESSAGES.BULK_DELETE_PARTIAL';
              this.showNotification(
                errorCount === 0 ? 'snackbar-success' : 'snackbar-warning',
                this.translate.instant(messageKey, { deleted: deletedCount, failed: errorCount }),
                'bottom',
                'center'
              );
            }
          },
          error: (err) => {
            console.error(`Error deleting portal ${portal.portal_id}:`, err);
            errorCount++;
            if (deletedCount + errorCount === totalToDelete) {
              this.selection.clear();
              const messageKey =
                deletedCount > 0
                  ? 'PORTAL_PAGE.MESSAGES.BULK_DELETE_PARTIAL'
                  : 'PORTAL_PAGE.MESSAGES.BULK_DELETE_ERROR';
              this.showNotification(
                deletedCount > 0 ? 'snackbar-warning' : 'snackbar-danger',
                this.translate.instant(messageKey, { deleted: deletedCount, failed: errorCount }),
                'bottom',
                'center'
              );
            }
          },
        });
      });
    }
  }

  addNew(): void {
    this.router.navigate(['/admin/portal/add-portal']);
  }

  exportExcel(): void {
    console.log('Exporting portals to Excel');
  }

  onStatusToggle(portal: Portal, event: any): void {
    const newStatus = event.checked ? 1 : 0;
    this.portalService.updatePortalStatus(portal.portal_id, newStatus).subscribe({
      next: (response) => {
        console.log('Status updated successfully', response);
        portal.is_active = newStatus;
        this.showNotification(
          'snackbar-success',
          this.translate.instant('PORTAL_PAGE.MESSAGES.STATUS_UPDATE_SUCCESS'),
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
          err?.error?.message || this.translate.instant('PORTAL_PAGE.MESSAGES.STATUS_UPDATE_ERROR'),
          'bottom',
          'center'
        );
      }
    });
  }

  getPortalTypeKey(portal: Portal): string {
    return portal.portal_type === 1 ? 'PORTAL_PAGE.TYPE.WEBSITE' : 'PORTAL_PAGE.TYPE.APP';
  }

  getUserRolesCount(portal: Portal): number {
    return portal.company_portal_user_roles?.length || 0;
  }

  getDepartmentsCount(portal: Portal): number {
    return portal.company_portal_departments?.length || 0;
  }
}