import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { Tag } from '../tags.model';
import { TagsService } from '../tags.service';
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
import { EditTagsComponent } from '../edit-tags/edit-tags.component';
import { MatSnackBar, MatSnackBarModule, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { TagsDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-tags',
  templateUrl: './list-tags.component.html',
  styleUrls: ['./list-tags.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, HttpClientModule, MatButtonModule, MatIconModule, 
    MatFormFieldModule, MatInputModule, MatTableModule, MatPaginatorModule, 
    MatSortModule, MatSlideToggleModule, MatTooltipModule, MatProgressSpinnerModule,
    MatDialogModule, MatSnackBarModule, TranslateModule, BreadcrumbComponent
  ]
})
export class ListTagsComponent implements OnInit, OnDestroy, AfterViewInit {
  displayedColumns: string[] = ['image', 'name', 'active', 'actions'];
  dataSource = new MatTableDataSource<Tag>([]);
  isLoading = true;
  error: string | null = null;

  breadscrums = [
    {
      title: 'TAGS_PAGE.TITLE',
      items: ['TAGS_PAGE.TITLE'],
      active: 'TAGS_PAGE.TITLE',
      itemLinks: ['/admin/tags/list'],
      activeItemLink: '/admin/tags/list',
    },
  ];
  
  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;

  constructor(
    private tagsService: TagsService,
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
    this.tagsService.getTags().subscribe({
      next: (response) => {
        if (response.status_code === 200) {
          this.dataSource.data = response.data.map((t) => new Tag(t));
        } else {
          this.error = response.message;
        }
        this.isLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        this.error = 'Failed to load tags.';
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

  isItemActive(item: Tag): boolean {
    return item.is_active === 1;
  }

  toggleActive(item: Tag): void {
    item.is_active = item.is_active === 1 ? 0 : 1;
    console.log(`Toggled active for ${item.document_tag_name}`);
  }

  deleteItem(item: Tag): void {
    const dialogRef = this.dialog.open(TagsDeleteComponent, {
      data: item,
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('Tag deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.document_tag_id !== item.document_tag_id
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

  createTag(): void {
    this.router.navigate(['/admin/tags/add-tags']);
  }

  openEditTagDialog(tag: Tag): void {
    const dialogRef = this.dialog.open(EditTagsComponent, {
      width: '700px',
      maxWidth: '90vw',
      data: {
        document_tag_id: tag.document_tag_id,
        document_tag_name: tag.document_tag_name,
        document_tag_image: tag.document_tag_image || '',
        is_active: tag.is_active,
      } as any,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Refresh the list after successful update
        this.loadData();
        this.snackBar.open('Tag updated successfully', 'Close', { duration: 2000 });
      }
    });
  }

  onRowClick(item: Tag): void {
    this.openEditTagDialog(item);
  }
}
