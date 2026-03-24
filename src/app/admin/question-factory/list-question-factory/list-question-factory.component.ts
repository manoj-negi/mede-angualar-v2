import { Component, ElementRef, OnDestroy, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatSnackBar, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject } from 'rxjs';
import { QuestionFactoryService } from '../question-factory.service';
import { Question, QuestionResponse } from '../question-factory.model';
import { rowsAnimation, TableExportUtil } from '@shared';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRippleModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/components/table-show-hide-column/table-show-hide-column.component';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-question-factory',
  templateUrl: './list-question-factory.component.html',
  styleUrls: ['./list-question-factory.component.scss'],
  standalone: true,
  imports: [
    BreadcrumbComponent,
    FeatherIconsComponent,
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatSortModule,
    MatRippleModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatPaginatorModule,
    TableShowHideColumnComponent,
    MatTabsModule,
    MatCheckboxModule,
    MatTooltipModule,
    TranslateModule
  ],
})
export class ListQuestionFactoryComponent implements OnInit, OnDestroy, AfterViewInit {
  columnDefinitions = [
    { 
      def: 'select', 
      label: 'Select', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.SELECT',
      visible: true 
    },
    { 
      def: 'question', 
      label: 'Question', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.QUESTION',
      visible: true 
    },
    { 
      def: 'knowledge_area_name', 
      label: 'KA', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.KNOWLEDGE_AREA',
      visible: true 
    },
    { 
      def: 'quiz_category_name', 
      label: 'Category', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.CATEGORY',
      visible: true 
    },
    { 
      def: 'user_full_name', 
      label: 'Creator', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.CREATOR',
      visible: true 
    },
    { 
      def: 'actions', 
      label: 'Actions', 
      labelKey: 'QUESTION_FACTORY_PAGE.TABLE.ACTIONS',
      visible: true 
    },
  ];

  dataSource = new MatTableDataSource<Question>([]);
  selection = new SelectionModel<Question>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  activeTabIndex = 0;

  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;

  breadscrums = [
    {
      title: 'QUESTION_FACTORY_PAGE.BREADCRUMB.TITLE',
      items: ['QUESTION_FACTORY_PAGE.BREADCRUMB.TITLE'],
      active: 'QUESTION_FACTORY_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/question-factory/list'],
      activeItemLink: '/admin/question-factory/list',
    },
  ];

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public questionFactoryService: QuestionFactoryService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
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

  loadData() {
    this.isLoading = true;
    const status = this.activeTabIndex === 0 ? 1 : this.activeTabIndex === 1 ? 0 : 2;
    this.questionFactoryService.getQuestions(status).subscribe({
      next: (response) => {
        console.log('API Response:', response);
        if (response.data) {
          this.dataSource = new MatTableDataSource<Question>(response.data.map((q) => new Question(q)));
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('API Error:', err);
        this.isLoading = false;
      },
    });
  }

  

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.filter = filterValue;
  }

  onTabChanged(event: number) {
    console.log('Tab changed to index:', event);
    this.activeTabIndex = event;
    this.loadData();
  }

  editCall(row: Question) {
    this.router.navigate(['/admin/question-factory/edit-question-factory', row.question_id]);
  }

  deleteItem(row: Question) {
    if (confirm(this.translate.instant('QUESTION_FACTORY_PAGE.MESSAGES.DELETE_CONFIRM'))) {
      this.questionFactoryService.deleteQuestion(row.question_id).subscribe({
        next: () => {
          console.log('Question deleted successfully');
          this.showNotification(
            'snackbar-success',
            this.translate.instant('QUESTION_FACTORY_PAGE.MESSAGES.DELETE_SUCCESS'),
            'bottom',
            'center'
          );
          this.loadData(); // Reload the data
        },
        error: (err) => {
          console.error('Error deleting question:', err);
          this.showNotification(
            'snackbar-error',
            err?.error?.message || this.translate.instant('QUESTION_FACTORY_PAGE.MESSAGES.DELETE_ERROR'),
            'bottom',
            'center'
          );
        }
      });
    }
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

  exportExcel() {
    // Implement excel export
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
    this.dataSource.data = this.dataSource.data.filter(
      (item) => !this.selection.selected.includes(item)
    );
    this.selection.clear();
    this.showNotification(
      'snackbar-danger',
      this.translate.instant('QUESTION_FACTORY_PAGE.MESSAGES.BULK_DELETE_SUCCESS', { count: totalSelect }),
      'bottom',
      'center'
    );
  }

  onContextMenu(event: MouseEvent, item: Question) {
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