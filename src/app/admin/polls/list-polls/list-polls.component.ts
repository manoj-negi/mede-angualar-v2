import { Component, OnInit, ViewChild } from '@angular/core';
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
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarVerticalPosition, MatSnackBarHorizontalPosition } from '@angular/material/snack-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { PollsService } from './polls.service';
import { Polls } from './polls.model';
import { Router } from '@angular/router';
import { PollsDeleteComponent } from './dialogs/delete/delete.component';
import { PollResultDialogComponent } from './dialogs/result/poll-result-dialog.component';
import { PollsDataService } from './polls-data.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-polls',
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
    BreadcrumbComponent,
    TableShowHideColumnComponent,
    TranslateModule,
    FeatherIconsComponent
  ],
  templateUrl: './list-polls.component.html',
  styleUrls: ['./list-polls.component.scss'],
})
export class ListPollsComponent implements OnInit {
  columnDefinitions = [
    {
      def: 'question',
      label: 'Question',
      labelKey: 'POLLS_PAGE.TABLE.QUESTION',
      type: 'text',
      visible: true,
    },
    {
      def: 'poll_type_display',
      label: 'Type',
      labelKey: 'POLLS_PAGE.TABLE.TYPE',
      type: 'text',
      visible: true,
    },
    {
      def: 'creation_datetime',
      label: 'Date',
      labelKey: 'POLLS_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'votes_count',
      label: 'Number of Votes',
      labelKey: 'POLLS_PAGE.TABLE.VOTES',
      type: 'action',
      visible: true,
    },
    {
      def: 'roles_count',
      label: 'Roles',
      labelKey: 'POLLS_PAGE.TABLE.ROLES',
      type: 'text',
      visible: true,
    },
    {
      def: 'departments_count',
      label: 'Departments',
      labelKey: 'POLLS_PAGE.TABLE.DEPARTMENTS',
      type: 'text',
      visible: true,
    },
    {
      def: 'is_active',
      label: 'Active',
      labelKey: 'POLLS_PAGE.TABLE.ACTIVE',
      type: 'toggle',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'POLLS_PAGE.TABLE.ACTIONS',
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

  dataSource = new MatTableDataSource<Polls>([]);
  selection = new SelectionModel<Polls>(true, []);
  isLoading = true;

  // Pagination properties
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort!: MatSort;

  constructor(
    private pollsService: PollsService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private pollsDataService: PollsDataService,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.pollsService.getAllPolls().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();

    this.dataSource.filter = filterValue;

    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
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
    const totalSelect = this.selection.selected.length;
    const selectedItems = [...this.selection.selected];

    if (totalSelect === 0) return;

    // Delete each selected item via API
    let deletedCount = 0;
    let errorCount = 0;

    selectedItems.forEach((item) => {
      // Use id directly as it's already a number
      const pollId = item.id;
      this.pollsService.deletePoll(pollId).subscribe({
        next: (response) => {
          console.log(`Poll ${item.id} deleted successfully:`, response);
          deletedCount++;

          // Remove from local data source
          this.dataSource.data = this.dataSource.data.filter(
            (record) => record.id !== item.id
          );

          // If this is the last item, show notification and refresh
          if (deletedCount + errorCount === totalSelect) {
            this.selection.clear();
            this.loadData();

            if (errorCount === 0) {
              this.showNotification(
                'snackbar-success',
                'POLLS_PAGE.MESSAGES.DELETE_SUCCESS',
                'bottom',
                'center',
                { count: deletedCount }
              );
            } else {
              this.showNotification(
                'snackbar-warning',
                'POLLS_PAGE.MESSAGES.DELETE_PARTIAL',
                'bottom',
                'center',
                { deleted: deletedCount, failed: errorCount }
              );
            }
          }
        },
        error: (error) => {
          console.error(`Error deleting poll ${item.id}:`, error);
          errorCount++;

          // If this is the last item, show notification
          if (deletedCount + errorCount === totalSelect) {
            this.selection.clear();
            this.loadData();

            if (deletedCount > 0) {
              this.showNotification(
                'snackbar-warning',
                'POLLS_PAGE.MESSAGES.DELETE_PARTIAL',
                'bottom',
                'center',
                { deleted: deletedCount, failed: errorCount }
              );
            } else {
              this.showNotification(
                'snackbar-danger',
                'POLLS_PAGE.MESSAGES.DELETE_FAIL',
                'bottom',
                'center',
                { count: errorCount }
              );
            }
          }
        }
      });
    });
  }

  addNew(): void {
    this.router.navigate(['/admin/polls/add-polls']);
  }

  refresh(): void {
    this.loadData();
  }

  exportExcel(): void {
    // Implement Excel export logic here
    console.log('Exporting polls to Excel');
  }


  onStatusToggle(poll: Polls, event: any): void {
    const newStatus = event.checked ? 1 : 0;

    // --- FIX: Swapped the arguments to match the service method signature (poll.id, newStatus) ---
    this.pollsService.updatePollStatus(poll.id, newStatus).subscribe({
      next: () => {
        console.log('Status updated successfully');
        // Update the local data to reflect the change
        poll.is_active = newStatus;
      },
      error: (err) => {
        console.error('Error updating status:', err);
        // Revert the toggle in the UI if the API call fails
        event.source.checked = !event.checked;
      }
    });
  }

  viewPollInfo(poll: Polls): void {
    // Check if the poll object has the options array
    if (poll.options && poll.options.length > 0) {

      // The dialog expects a specific data structure with a `poll_result` property.
      // We will build this structure manually from the existing `poll` object.
      const dialogData = {
        poll_result: {
          // The API response for each option doesn't have a `count`,
          // so we default it to 0, which matches your screenshot ("0 stemmen").
          options: poll.options.map(option => ({
            ...option,
            count: 0 // Defaulting vote count to 0 for each option
          })),
          total_count: poll.votes_count || 0
        }
      };
      this.dialog.open(PollResultDialogComponent, {
        data: dialogData,
        width: '400px'
      });

    } else {
      this.showNotification(
        'snackbar-info',
        'POLLS_PAGE.MESSAGES.NO_OPTIONS',
        'bottom',
        'center'
      );
    }
  }

  // Placeholder for actions like edit, delete
  editPoll(poll: Polls): void {
    // 3. SET the poll data in the shared service
    this.pollsDataService.setPollForEdit(poll);

    // 4. NAVIGATE to the edit page
    this.router.navigate(['/admin/polls/edit-polls', poll.id]);
  }


  deletePoll(poll: Polls): void {
    const dialogRef = this.dialog.open(PollsDeleteComponent, {
      data: poll,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Poll deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.id !== poll.id
        );
        this.loadData(); // Reload the data
        this.showNotification(
          'snackbar-success',
          'POLLS_PAGE.MESSAGES.DELETE_SUCCESS',
          'bottom',
          'center',
          { count: 1 }
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          'POLLS_PAGE.MESSAGES.DELETE_FAIL',
          'bottom',
          'center',
          { count: 1 }
        );
      }
      // If result is undefined/null, user cancelled - no action needed
    });
  }

  showNotification(
    colorName: string,
    messageKey: string,
    placementFrom: MatSnackBarVerticalPosition,
    placementAlign: MatSnackBarHorizontalPosition,
    params?: Record<string, unknown>
  ) {
    this.snackBar.open(this.translate.instant(messageKey, params), '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }
}
