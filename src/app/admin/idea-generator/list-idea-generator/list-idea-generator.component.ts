import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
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
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { rowsAnimation } from '@shared';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { Router } from '@angular/router';
import { IdeaGeneratorService } from '../idea-generator.service';
import { IdeaGenerator, IdeaComment } from '../idea-generator.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-idea-generator',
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
    MatSelectModule,
    MatDialogModule,
    MatSnackBarModule,
    BreadcrumbComponent,
    TableShowHideColumnComponent,
    TranslateModule,
    FeatherIconsComponent,
  ],
  templateUrl: './list-idea-generator.component.html',
  styleUrls: ['./list-idea-generator.component.scss'],
  animations: [rowsAnimation],
})
export class ListIdeaGeneratorComponent implements OnInit, OnDestroy {
  columnDefinitions = [
    {
      def: 'idea_image',
      label: 'Image',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.IMAGE',
      type: 'image',
      visible: true,
    },
    {
      def: 'idea_title',
      label: 'Title',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.TITLE',
      type: 'text',
      visible: true,
    },
    {
      def: 'creation_datetime',
      label: 'Date',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'user_name',
      label: 'Name',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.NAME',
      type: 'text',
      visible: true,
    },
    {
      def: 'department_name',
      label: 'Department',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.DEPARTMENT',
      type: 'text',
      visible: true,
    },
    {
      def: 'views_count',
      label: 'Views',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.VIEWS',
      type: 'count',
      visible: true,
    },
    {
      def: 'votes_count',
      label: 'Votes',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.VOTES',
      type: 'count',
      visible: true,
    },
    {
      def: 'comments_count',
      label: 'Comments',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.COMMENTS',
      type: 'count',
      visible: true,
    },
    {
      def: 'status',
      label: 'Status',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.STATUS',
      type: 'status',
      visible: true,
    },
    {
      def: 'is_active',
      label: 'Active',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.ACTIVE',
      type: 'toggle',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'IDEA_GENERATOR_PAGE.TABLE.ACTIONS',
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

  dataSource = new MatTableDataSource<IdeaGenerator>([]);
  selection = new SelectionModel<IdeaGenerator>(true, []);
  isLoading = true;
  statusList = [
    { id: 0, name: 'IDEA_GENERATOR_PAGE.STATUS.RECENT' },
    { id: 1, name: 'IDEA_GENERATOR_PAGE.STATUS.APPROVED' },
    { id: 2, name: 'IDEA_GENERATOR_PAGE.STATUS.IMPLEMENTED' },
    { id: 3, name: 'IDEA_GENERATOR_PAGE.STATUS.REJECTED' }
  ];
  selectedStatus: number | null = null;
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort!: MatSort;

  breadscrums = [
    {
      title: 'IDEA_GENERATOR_PAGE.BREADCRUMB.TITLE',
      items: ['IDEA_GENERATOR_PAGE.BREADCRUMB.HOME'],
      active: 'IDEA_GENERATOR_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/idea-generator/list'],
      activeItemLink: '/admin/idea-generator/list',
    },
  ];

  constructor(
    private ideaGeneratorService: IdeaGeneratorService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    this.isLoading = true;
    const currentPage = this.paginator ? this.paginator.pageIndex : 0;
    const pageSize = this.paginator ? this.paginator.pageSize : 25;

    this.ideaGeneratorService.getIdeaGeneratorData(currentPage, pageSize).subscribe({
      next: (data) => {
        // Filter by status if selected
        if (this.selectedStatus !== null) {
          data = data.filter(item => item.status === this.selectedStatus);
        }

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

  onStatusFilterChange(event: any): void {
    this.selectedStatus = event.value === '' ? null : event.value;
    this.loadData();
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
    const selectedIdeas = this.selection.selected;
    if (selectedIdeas.length > 0) {
      // Implement bulk delete logic here
      console.log('Deleting selected ideas:', selectedIdeas);
      this.selection.clear();
      this.loadData();
    }
  }
  refresh(): void {
    this.loadData();
  }
  onStatusToggle(idea: IdeaGenerator, event: any): void {
    const newStatus = event.checked ? 1 : 0;
    this.ideaGeneratorService.updateIdeaActive(idea.idea_id, newStatus).subscribe({
      next: (response) => {
        console.log('Status updated successfully', response);
        idea.is_active = newStatus;
        this.showNotification(
          'snackbar-success',
          this.translate.instant('IDEA_GENERATOR_PAGE.MESSAGES.STATUS_UPDATE_SUCCESS'),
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
          err?.error?.message || this.translate.instant('IDEA_GENERATOR_PAGE.MESSAGES.STATUS_UPDATE_ERROR'),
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

  getStatusDisplay(status: number): string {
    const statusItem = this.statusList.find(s => s.id === status);
    if (statusItem) {
      return this.translate.instant(statusItem.name);
    }
    return this.translate.instant('IDEA_GENERATOR_PAGE.STATUS.UNKNOWN');
  }

  getStatusColor(status: number): string {
    switch (status) {
      case 0: return 'status-recent';
      case 1: return 'status-approved';
      case 2: return 'status-implemented';
      case 3: return 'status-rejected';
      default: return 'status-unknown';
    }
  }

  editIdea(idea: IdeaGenerator): void {
    this.router.navigate(['/admin/idea-generator/edit', idea.idea_id]);
  }

  deleteIdea(idea: IdeaGenerator): void {
    if (confirm(this.translate.instant('IDEA_GENERATOR_PAGE.MESSAGES.DELETE_CONFIRM'))) {
      this.ideaGeneratorService.deleteIdea(idea.idea_id).subscribe({
        next: () => {
          console.log('Idea deleted successfully');
          this.loadData();
          this.showNotification(
            'snackbar-success',
            this.translate.instant('IDEA_GENERATOR_PAGE.MESSAGES.DELETE_SUCCESS'),
            'bottom',
            'center'
          );
        },
        error: (err) => {
          console.error('Error deleting idea:', err);
          this.showNotification(
            'snackbar-error',
            err?.error?.message || this.translate.instant('IDEA_GENERATOR_PAGE.MESSAGES.DELETE_ERROR'),
            'bottom',
            'center'
          );
        }
      });
    }
  }

  viewIdea(idea: IdeaGenerator): void {
    // Implement view idea logic
    console.log('View idea:', idea);
  }

  getUserFullName(idea: IdeaGenerator): string {
    return `${idea.user_first_name} ${idea.user_last_name}`;
  }
}
