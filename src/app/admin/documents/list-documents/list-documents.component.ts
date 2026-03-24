import { Component, OnInit, ViewChild, ElementRef, OnDestroy, AfterViewInit } from '@angular/core';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { Router } from '@angular/router';
import { DocumentsService } from './documents.service';
import { Document } from './documents.model';
import { DocumentsDataService } from './documents-data.service';
import { SelectionModel } from '@angular/cdk/collections';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';
import { Subject } from 'rxjs';
import { rowsAnimation, TableExportUtil } from '@shared';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { TableShowHideColumnComponent } from '@shared/components/table-show-hide-column/table-show-hide-column.component';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRippleModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-list-documents',
  templateUrl: './list-documents.component.html',
  styleUrls: ['./list-documents.component.scss'],
  standalone: true,
  animations: [rowsAnimation],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    BreadcrumbComponent,
    FeatherIconsComponent,
    TableShowHideColumnComponent,
    MatCheckboxModule,
    MatRippleModule,
    MatProgressSpinnerModule,
    DatePipe,
    TranslateModule
  ],
})
export class ListDocumentsComponent implements OnInit, OnDestroy, AfterViewInit {
  columnDefinitions = [
    { 
      def: 'select', 
      label: 'Select', 
      labelKey: 'DOCUMENTS_PAGE.TABLE.SELECT',
      visible: true 
    },
    { 
      def: 'document_title', 
      label: 'Document Title', 
      labelKey: 'DOCUMENTS_PAGE.TABLE.DOCUMENT_TITLE',
      type: 'text', 
      visible: true 
    },
    { 
      def: 'document_description', 
      label: 'Description', 
      labelKey: 'DOCUMENTS_PAGE.TABLE.DESCRIPTION',
      type: 'text', 
      visible: true 
    },
    { 
      def: 'creation_datetime', 
      label: 'Date', 
      labelKey: 'DOCUMENTS_PAGE.TABLE.DATE',
      type: 'date', 
      visible: true 
    },
    { 
      def: 'actions', 
      label: 'Actions', 
      labelKey: 'DOCUMENTS_PAGE.TABLE.ACTIONS',
      type: 'actionBtn', 
      visible: true 
    },
  ];

  dataSource = new MatTableDataSource<Document>([]);
  selection = new SelectionModel<Document>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;

  private destroy$ = new Subject<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;

  breadscrums = [
    {
      title: 'DOCUMENTS_PAGE.BREADCRUMB.TITLE',
      items: ['DOCUMENTS_PAGE.BREADCRUMB.ITEMS'],
      active: 'DOCUMENTS_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/documents/list'],
      activeItemLink: '/admin/documents/list',
    },
  ];

  constructor(
    private documentsService: DocumentsService,
    private router: Router,
    public dialog: MatDialog,
    private snackBar: MatSnackBar,
    private documentsDataService: DocumentsDataService,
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
    this.documentsService.getDocuments().subscribe({
      next: (response) => {
        if (response.data) {
          this.dataSource.data = response.data.map((d) => new Document(d));
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  addNew() {
    this.router.navigate(['/admin/documents/add-documents']);
  }

  editCall(row: Document) {
    // Store the document data in the shared service
    this.documentsDataService.setDocumentForEdit(row);
    
    // Navigate to the edit page
    this.router.navigate(['/admin/documents/edit-documents', row.document_id]);
  }

  deleteItem(row: Document) {
    const shouldDelete = confirm(this.translate.instant('DOCUMENTS_PAGE.MESSAGES.DELETE_CONFIRM', { title: row.document_title }));
    if (!shouldDelete) {
      return;
    }

    this.documentsService.deleteDocument(row.document_id).subscribe({
      next: (response) => {
        this.dataSource.data = this.dataSource.data.filter(
          (record) => record.document_id !== row.document_id
        );
        this.showNotification(
          'snackbar-success',
          this.translate.instant('DOCUMENTS_PAGE.MESSAGES.DELETE_SUCCESS'),
          'bottom',
          'center'
        );
      },
      error: (error) => {
        console.error('Delete error:', error);
        this.showNotification(
          'snackbar-danger',
          this.translate.instant('DOCUMENTS_PAGE.MESSAGES.DELETE_ERROR'),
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

  exportExcel() {
    // const exportData = this.dataSource.filteredData.map((x) => ({
    //   'Document Title': x.document_title,
    //   'Description': x.document_description,
    //   'Date': x.creation_datetime,
    // }));
    // TableExportUtil.exportToExcel(exportData, 'document_export');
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
    const selectedIds = this.selection.selected.map(s => s.document_id);
    // this.documentsService.deleteMultipleDocuments(selectedIds).subscribe(() => {
    //   this.dataSource.data = this.dataSource.data.filter(
    //     (item) => !this.selection.selected.includes(item)
    //   );
    //   this.selection.clear();
    //   this.showNotification(
    //     'snackbar-danger',
    //     `${totalSelect} Record(s) Deleted Successfully...!!!`,
    //     'bottom',
    //     'center'
    //   );
    // });
  }

  onContextMenu(event: MouseEvent, item: Document) {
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
