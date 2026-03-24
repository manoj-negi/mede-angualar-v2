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
import { MatOptionModule, MatRippleModule } from '@angular/material/core';
import { KudosService } from '../kudos.service';
import { Kudo, KudoResponse } from '../kudos.model';
import { rowsAnimation, TableExportUtil } from '@shared';
import { formatDate, CommonModule, NgClass } from '@angular/common';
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
import { EditKudosComponent } from '../edit-kudos/edit-kudos.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { KudosDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-list-kudos',
  templateUrl: './list-kudos.component.html',
  styleUrls: ['./list-kudos.component.scss'],
  animations: [rowsAnimation],
  imports: [
    BreadcrumbComponent,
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
    MatSnackBarModule,
    TranslateModule,
  ],
})
export class ListKudosComponent implements OnInit, OnDestroy, AfterViewInit {
  displayedColumns: string[] = ['image', 'name', 'description', 'type', 'active', 'actions'];
  dataSource = new MatTableDataSource<Kudo>([]);
  isLoading = true;
  error: string | null = null;

  breadscrums = [
    {
      title: 'KUDOS_PAGE.BREADCRUMB.TITLE',
      items: ['KUDOS_PAGE.BREADCRUMB.TITLE'],
      active: 'KUDOS_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/kudos/list'],
      activeItemLink: '/admin/kudos/list',
    },
  ];
  
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public kudosService: KudosService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData() {
    this.isLoading = true;
    this.kudosService.getKudos().subscribe({
      next: (response) => {
        if (response.data) {
          this.dataSource.data = response.data.map((k) => new Kudo(k));
        } else {
          this.error = response.message || 'No data received';
        }
        this.isLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        this.error = 'Failed to load kudos.';
        this.isLoading = false;
        console.error(err);
      },
    });
  }

  private refreshTable() {
    this.dataSource.sort = this.sort;
  }

  refresh() {
    this.loadData();
  }

  addNew() {
    this.router.navigate(['/admin/kudos/add-kudos']);
  }

  editCall(kudo: Kudo) {
    this.openEditKudoDialog(kudo);
  }

  openEditKudoDialog(kudo: Kudo): void {
    const dialogRef = this.dialog.open(EditKudosComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        kudo_id: kudo.kudo_id,
        kudo_name: kudo.kudo_name,
        kudo_description: kudo.kudo_description || '',
        kudo_icon: kudo.kudo_icon || '',
        sort_order: kudo.sort_order || 1,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadData();
        this.showNotification(
          'snackbar-success',
          'Kudo updated successfully',
          'bottom',
          'center'
        );
      }
    });
  }

  onRowClick(item: Kudo): void {
    this.openEditKudoDialog(item);
  }

  deleteItem(kudo: Kudo) {
    const dialogRef = this.dialog.open(KudosDeleteComponent, {
      data: kudo,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Kudo deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.kudo_id !== kudo.kudo_id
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
    const exportData = this.dataSource.data.map((x) => ({
      Name: x.kudo_name,
      Description: x.kudo_description,
      'Icon URL': x.kudo_icon,
      Type: x.kudo_type,
      Active: x.isActive() ? 'Yes' : 'No',
      'Sort Order': x.sort_order,
    }));

    TableExportUtil.exportToExcel(exportData, 'kudos_export');
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
  }
}
