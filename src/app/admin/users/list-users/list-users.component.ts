import { Component, OnInit, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatTabChangeEvent } from '@angular/material/tabs';
import { Users } from './users.model';
import { UsersService } from './users.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// --- Import ALL necessary Angular Material Modules ---
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRippleModule } from '@angular/material/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule, MatSnackBarVerticalPosition, MatSnackBarHorizontalPosition } from '@angular/material/snack-bar';
import { UserDeleteComponent } from './dialogs/delete/delete.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-list-users',
  templateUrl: './list-users.component.html',
  styleUrls: ['./list-users.component.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatTabsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatSlideToggleModule, MatTooltipModule, MatProgressSpinnerModule,
    MatRippleModule, MatDialogModule, MatSnackBarModule,
    TranslateModule, BreadcrumbComponent
  ]
})
export class ListUsersComponent implements OnInit, AfterViewInit, OnDestroy {
  // This array defines the columns and their order in the table.
  displayedColumns: string[] = [
    'profileImage', 'firstName', 'lastName', 'email', 'bu', 'dept', 'active', 'actions'
  ];

  // The MatTableDataSource is the core of the table's functionality.
  dataSource: MatTableDataSource<Users> = new MatTableDataSource<Users>([]);
  
  // Active users data source
  activeUsersDataSource: MatTableDataSource<Users> = new MatTableDataSource<Users>([]);
  
  // Non-active users data source
  inactiveUsersDataSource: MatTableDataSource<Users> = new MatTableDataSource<Users>([]);

  // ViewChild decorators to get a reference to the mat-paginator and mat-sort components.
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // Server-side pagination properties
  activeTabIndex = 0; // 0 = Active users, 1 = Non-active users
  currentPage = 0;
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];
  totalRecords = 0;
  isLoading = false;

  private destroy$ = new Subject<void>();

  breadscrums = [
    {
      title: 'USERS_PAGE.TITLE',
      items: ['USERS_PAGE.BREADCRUMB.ALL_USERS'],
      active: 'USERS_PAGE.BREADCRUMB.USERS',
      itemLinks: ['/admin/users/list'],
      activeItemLink: '/admin/users/list',
    },
  ];

  constructor(
    private usersService: UsersService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) {
    this.dataSource = new MatTableDataSource<Users>([]);
  }

  ngOnInit(): void {
    // Load active users by default
    this.loadUsers(1, this.currentPage, this.pageSize);
  }

  // This lifecycle hook runs after the view is initialized.
  ngAfterViewInit() {
    // Set initial paginator values
    setTimeout(() => {
      if (this.paginator) {
        this.paginator.pageSize = this.pageSize;
        this.paginator.pageIndex = this.currentPage;
        this.paginator.pageSizeOptions = this.pageSizeOptions;
        
        // Subscribe to paginator changes for server-side pagination
        this.paginator.page.pipe(takeUntil(this.destroy$)).subscribe((event: PageEvent) => {
          this.currentPage = event.pageIndex;
          this.pageSize = event.pageSize;
          const status = this.activeTabIndex === 0 ? 1 : 0;
          this.loadUsers(status, this.currentPage, this.pageSize);
        });
      }
      
      // Connect sort to dataSource
      if (this.sort) {
        this.dataSource.sort = this.sort;
      }
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onTabChange(event: MatTabChangeEvent): void {
    this.activeTabIndex = event.index;
    this.currentPage = 0;
    
    // Reset paginator
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
    
    // Load data based on active tab
    const status = event.index === 0 ? 1 : 0;
    this.loadUsers(status, this.currentPage, this.pageSize);
  }

  loadUsers(status: number, page: number, limit: number): void {
    this.isLoading = true;
    
    this.usersService.getUsersFromAPI(status, page, limit).subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          // Map API response to Users model
          const users = response.data.map((user: any) => this.mapApiUserToModel(user));
          
          // Update the appropriate data source based on tab
          if (status === 1) {
            this.activeUsersDataSource.data = users;
            this.dataSource = this.activeUsersDataSource;
          } else {
            this.inactiveUsersDataSource.data = users;
            this.dataSource = this.inactiveUsersDataSource;
          }
          
          // Update total records for pagination
          this.totalRecords = response.recordsTotal || response.data.length;
          
          // Refresh table
          this.refreshTable();
        } else {
          console.error('Failed to load users:', response.message);
          this.dataSource.data = [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.dataSource.data = [];
        this.isLoading = false;
      }
    });
  }

  private mapApiUserToModel(apiUser: any): Users {
    return {
      profileImage: apiUser.profile_image || apiUser.profileImage || '',
      firstName: apiUser.user_first_name || apiUser.first_name || apiUser.firstName || '',
      lastName: apiUser.user_last_name || apiUser.last_name || apiUser.lastName || '',
      email: apiUser.user_email_id || apiUser.email || apiUser.user_email || '',
      bu: apiUser.business_unit_name || apiUser.bu || '',
      dept: apiUser.department_name || apiUser.dept || '',
      roles: apiUser.role_name || apiUser.roles || apiUser.user_role_name || '',
      lastLoginDate: apiUser.last_login_date || apiUser.lastLoginDate || '',
      active: apiUser.is_active === 1 || apiUser.status === 1 || apiUser.active === true,
      userId: apiUser.user_id || apiUser.id || null // Store user ID for editing
    };
  }

  private refreshTable(): void {
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
    if (this.paginator) {
      this.paginator.length = this.totalRecords;
    }
  }

  // This single method handles all search filtering.
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    // Go to the first page if a filter is applied.
    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.currentPage = 0;
    }
  }

  toggleActive(user: Users): void {
    user.active = !user.active;
    // Here you would call your service to persist the change.
    console.log(`User ${user.firstName} active status: ${user.active}`);
  }

  deleteUser(user: Users): void {
    const userId = (user as any).userId || (user as any).user_id || (user as any).id;
    if (!userId) {
      console.error('User ID not found for deletion');
      this.showNotification(
        'snackbar-danger',
        this.translate.instant('USERS_PAGE.MESSAGES.USER_ID_NOT_FOUND'),
        'bottom',
        'center'
      );
      return;
    }

    const dialogRef = this.dialog.open(UserDeleteComponent, {
      data: {
        ...user,
        userId: userId,
        firstName: user.firstName,
        lastName: user.lastName
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // The dialog component successfully deleted the item
        console.log('User deleted successfully');
        // Remove from local data source
        this.dataSource.data = this.dataSource.data.filter(
          (u) => {
            const uId = (u as any).userId || (u as any).user_id || (u as any).id;
            return uId !== userId;
          }
        );
        this.refreshTable();
        this.showNotification(
          'snackbar-success',
          this.translate.instant('USERS_PAGE.MESSAGES.DELETE_SUCCESS'),
          'bottom',
          'center'
        );
      } else if (result === false) {
        // The dialog component failed to delete the item
        this.showNotification(
          'snackbar-danger',
          this.translate.instant('USERS_PAGE.MESSAGES.DELETE_ERROR'),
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
    this.snackBar.open(
      this.translate.instant(text),
      this.translate.instant('COMMON.CLOSE'),
      {
        duration: 2000,
        verticalPosition: placementFrom,
        horizontalPosition: placementAlign,
        panelClass: colorName,
      }
    );
  }

  createUser(): void {
    this.router.navigate(['/admin/users/add-user']);
  }

  editUser(user: Users): void {
    const userId = (user as any).userId || (user as any).user_id || (user as any).id;
    if (userId) {
      this.router.navigate(['/admin/users/edit-user', userId]);
    } else {
      console.error('User ID not found for editing');
    }
  }
}