import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { QuizCategory } from '../quiz-categories.model';
import { QuizCategoriesService } from '../quiz-categories.service';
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
import { EditQuizCategoriesComponent } from '../edit-quiz-categories/edit-quiz-categories.component';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { QuizCategoriesDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-quiz-categories',
  templateUrl: './list-quiz-categories.component.html',
  styleUrls: ['./list-quiz-categories.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, HttpClientModule, MatButtonModule, MatIconModule, 
    MatFormFieldModule, MatInputModule, MatTableModule, MatPaginatorModule, 
    MatSortModule, MatSlideToggleModule, MatTooltipModule, MatProgressSpinnerModule,
    MatDialogModule, MatSnackBarModule, TranslateModule, BreadcrumbComponent
  ]
})
export class ListQuizCategoriesComponent implements OnInit, OnDestroy, AfterViewInit {
  displayedColumns: string[] = ['image', 'name', 'knowledgeAreas', 'active', 'actions'];
  dataSource = new MatTableDataSource<QuizCategory>([]);
  isLoading = true;
  error: string | null = null;

  breadscrums = [
    {
      title: 'QUIZ_CATEGORIES_PAGE.BREADCRUMB.TITLE',
      items: ['QUIZ_CATEGORIES_PAGE.BREADCRUMB.TITLE'],
      active: 'QUIZ_CATEGORIES_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/quiz-categories/list'],
      activeItemLink: '/admin/quiz-categories/list',
    },
  ];
  
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;

  constructor(
    private quizCategoriesService: QuizCategoriesService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadData();
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    this.isLoading = true;
    this.quizCategoriesService.getQuizCategories().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.dataSource.data = response.data.map((qc) => new QuizCategory(qc));
        } else {
          this.error = response.message;
        }
        this.isLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        this.error = 'Failed to load quiz categories.';
        this.isLoading = false;
        console.error(err);
      }
    });
  }

  private refreshTable() {
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
  }

  isItemActive(item: QuizCategory): boolean {
    return item.is_active === 1;
  }

  toggleActive(item: QuizCategory): void {
    item.is_active = item.is_active === 1 ? 0 : 1;
    console.log(`Toggled active for ${item.quiz_category_name}`);
  }

  deleteItem(item: QuizCategory): void {
    const dialogRef = this.dialog.open(QuizCategoriesDeleteComponent, {
      data: item,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Quiz category deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.quiz_category_id !== item.quiz_category_id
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

  createQuizCategory(): void {
    this.router.navigate(['/admin/quiz-categories/add-quiz-categories']);
  }

  getKnowledgeAreasString(item: QuizCategory): string {
    return item.getKnowledgeAreasString() || 'No knowledge areas';
  }

  openEditQuizCategoryDialog(quizCategory: QuizCategory): void {
    const dialogRef = this.dialog.open(EditQuizCategoriesComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        quiz_category_id: quizCategory.quiz_category_id,
        quiz_category_name: quizCategory.quiz_category_name,
        quiz_category_banner_image: quizCategory.quiz_category_banner_image || '',
        is_active: quizCategory.is_active,
        knowledge_areas: quizCategory.knowledge_areas || [],
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadData();
        this.snackBar.open('Quiz category updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onRowClick(item: QuizCategory): void {
    this.openEditQuizCategoryDialog(item);
  }
}
