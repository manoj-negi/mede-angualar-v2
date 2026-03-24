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
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { SelectionModel } from '@angular/cdk/collections';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/index';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { QuizService } from './quiz.service';
import { Quiz } from './quiz.model';
import { Router } from '@angular/router';
import { QuizDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-quiz',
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
    MatDialogModule,
    MatSnackBarModule,
    BreadcrumbComponent,
    TableShowHideColumnComponent,
    TranslateModule,
    FeatherIconsComponent,
  ],
  templateUrl: './list-quiz.component.html',
  styleUrls: ['./list-quiz.component.scss'],
})
export class ListQuizComponent implements OnInit, AfterViewInit {
  columnDefinitions = [
    {
      def: 'question_type_display',
      label: 'Type',
      labelKey: 'QUIZ_PAGE.TABLE.TYPE',
      type: 'text',
      visible: true,
    },
    {
      def: 'question',
      label: 'Question',
      labelKey: 'QUIZ_PAGE.TABLE.QUESTION',
      type: 'text',
      visible: true,
    },
    {
      def: 'knowledge_area_name',
      label: 'Knowledge Area',
      labelKey: 'QUIZ_PAGE.TABLE.KNOWLEDGE_AREA',
      type: 'text',
      visible: true,
    },
    {
      def: 'quiz_category_name',
      label: 'Category',
      labelKey: 'QUIZ_PAGE.TABLE.CATEGORY',
      type: 'text',
      visible: true,
    },
    {
      def: 'create_date',
      label: 'Date',
      labelKey: 'QUIZ_PAGE.TABLE.DATE',
      type: 'date',
      visible: true,
    },
    {
      def: 'is_active',
      label: 'Active',
      labelKey: 'QUIZ_PAGE.TABLE.ACTIVE',
      type: 'toggle',
      visible: true,
    },
    {
      def: 'actions',
      label: 'Actions',
      labelKey: 'QUIZ_PAGE.TABLE.ACTIONS',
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

  dataSource = new MatTableDataSource<Quiz>([]);
  selection = new SelectionModel<Quiz>(true, []);
  isLoading = true;

  @ViewChild(MatPaginator, { static: false }) paginator!: MatPaginator;
  @ViewChild(MatSort, { static: false }) sort!: MatSort;

  constructor(
    private quizService: QuizService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit(): void {
    // Connect paginator and sort to dataSource
    this.setupDataSource();
  }

  private setupDataSource(): void {
    if (this.paginator && this.sort) {
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    }
  }

  loadData(): void {
    this.isLoading = true;
    this.quizService.getAllQuizzes().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading = false;
        // Ensure paginator and sort are connected after data is loaded
        setTimeout(() => {
          this.setupDataSource();
        }, 0);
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
    const selectedQuizzes = this.selection.selected;
    if (selectedQuizzes.length > 0) {
      // Implement bulk delete logic here
      console.log('Deleting selected quizzes:', selectedQuizzes);
      // After successful deletion, clear selection and reload data
      this.selection.clear();
      this.loadData();
    }
  }

  addNew(): void {
    this.router.navigate(['/admin/quiz/add-quiz']);
  }

  refresh(): void {
    this.loadData();
  }

  exportExcel(): void {
    // Implement Excel export logic here
    console.log('Exporting quizzes to Excel');
  }

  // Status toggle functionality
  onStatusToggle(quiz: Quiz, event: any): void {
    const newStatus = event.checked ? 1 : 0;
    const id = (quiz as any).id ?? (quiz as any).question_id;
    this.quizService.updateQuestionStatus(id, newStatus).subscribe({
      next: () => {
        console.log('Status updated successfully');
        // Update the local data
        quiz.is_active = newStatus;
      },
      error: (err) => {
        console.error('Error updating status:', err);
        // Revert the toggle if there was an error
        event.source.checked = !event.checked;
      }
    });
  }

  // Placeholder for actions like edit, delete
  editQuiz(quiz: Quiz): void {
    console.log('Edit quiz:', quiz);
    const id = (quiz as any).id ?? (quiz as any).question_id;
    this.router.navigate(['/admin/quiz/edit-quiz', id], { state: { quiz } });
  }

  deleteQuiz(quiz: Quiz): void {
    const dialogRef = this.dialog.open(QuizDeleteComponent, {
      data: quiz,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Quiz deleted successfully');
        this.loadData(); // Reload the data
        this.showNotification(
          'snackbar-success',
          'QUIZ_PAGE.MESSAGES.DELETE_SUCCESS',
          'bottom',
          'center'
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          'QUIZ_PAGE.MESSAGES.DELETE_ERROR',
          'bottom',
          'center'
        );
      }
      // If result is undefined/null, user cancelled - no action needed
    });
  }

  showNotification(
    colorName: string,
    messageKey: string,
    placementFrom: MatSnackBarVerticalPosition,
    placementAlign: MatSnackBarHorizontalPosition
  ) {
    this.snackBar.open(this.translate.instant(messageKey), '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }
}
