import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { Router } from '@angular/router';
import { LearnService } from '../learn.service';
import { Course, Module, Level, KnowledgeArea } from '../learn.model';
import { LearnDataService } from '../learn-data.service';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TableShowHideColumnComponent } from '@shared/components/table-show-hide-column/table-show-hide-column.component';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-list-learn',
  templateUrl: './list-learn.component.html',
  styleUrls: ['./list-learn.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    MatSlideToggleModule,
    MatMenuModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    BreadcrumbComponent,
    TableShowHideColumnComponent,
    TranslateModule,
    FeatherIconsComponent
  ],
})
export class ListLearnComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // Tab management
  activeTabIndex = 0;
  selectedCourseId: number | null = null;
  selectedModuleId: number | null = null;

  // Data sources for each tab
  learnDataSource = new MatTableDataSource<Course>([]);
  moduleDataSource = new MatTableDataSource<Module>([]);
  levelDataSource = new MatTableDataSource<Level>([]);

  // Selection models
  learnSelection = new SelectionModel<Course>(true, []);
  moduleSelection = new SelectionModel<Module>(true, []);
  levelSelection = new SelectionModel<Level>(true, []);

  // Loading states
  isLoading = true;
  isModuleLoading = false;
  isLevelLoading = false;

  // Pagination properties
  totalRecords = 0;
  currentPage = 0;
  pageSize = 25;
  pageSizeOptions = [10, 25, 50, 100];

  // Search
  filterQuery = '';

  breadscrums = [
    {
      title: 'LEARN_PAGE.BREADCRUMB.TITLE',
      items: ['MENUITEMS.LEARN.TEXT'],
      active: 'LEARN_PAGE.BREADCRUMB.ACTIVE',
      itemLinks: ['/admin/learn/list'],
      activeItemLink: '/admin/learn/list',
    },
  ];

  // Column definitions for each tab
  learnColumnDefinitions = [
    { key: 'select', label: '', visible: true },
    { key: 'knowledge_area_icon', label: 'Image KA', labelKey: 'LEARN_PAGE.TABLE.LEARN.IMAGE_KA', visible: true },
    { key: 'course_name', label: 'Name', labelKey: 'LEARN_PAGE.TABLE.LEARN.NAME', visible: true },
    { key: 'course_description', label: 'Description', labelKey: 'LEARN_PAGE.TABLE.LEARN.DESCRIPTION', visible: true },
    { key: 'knowledge_area_name', label: 'Knowledge Area', labelKey: 'LEARN_PAGE.TABLE.LEARN.KNOWLEDGE_AREA', visible: true },
    { key: 'sort_order', label: 'Order', labelKey: 'LEARN_PAGE.TABLE.LEARN.ORDER', visible: true },
    { key: 'is_active', label: 'Status', labelKey: 'LEARN_PAGE.TABLE.LEARN.STATUS', visible: true },
    { key: 'updation_datetime', label: 'Created Date', labelKey: 'LEARN_PAGE.TABLE.LEARN.CREATED_DATE', visible: true },
    { key: 'actions', label: 'Actions', labelKey: 'LEARN_PAGE.TABLE.LEARN.ACTIONS', visible: true },
  ];

  moduleColumnDefinitions = [
    { key: 'row_number', label: '#', labelKey: 'LEARN_PAGE.TABLE.MODULE.ROW', visible: true },
    { key: 'module_icon', label: 'Image', labelKey: 'LEARN_PAGE.TABLE.MODULE.IMAGE', visible: true },
    { key: 'module_name', label: 'Name', labelKey: 'LEARN_PAGE.TABLE.MODULE.NAME', visible: true },
    { key: 'module_description', label: 'Description', labelKey: 'LEARN_PAGE.TABLE.MODULE.DESCRIPTION', visible: true },
    { key: 'levels_count', label: 'Levels', labelKey: 'LEARN_PAGE.TABLE.MODULE.LEVELS', visible: true },
    { key: 'module_type', label: 'Test', labelKey: 'LEARN_PAGE.TABLE.MODULE.TEST', visible: true },
    { key: 'pass_percentage', label: 'Pass %', labelKey: 'LEARN_PAGE.TABLE.MODULE.PASS_PERCENT', visible: true },
    { key: 'is_feedback_required', label: 'Feedback', labelKey: 'LEARN_PAGE.TABLE.MODULE.FEEDBACK', visible: true },
    { key: 'is_show_result', label: 'Results', labelKey: 'LEARN_PAGE.TABLE.MODULE.RESULTS', visible: true },
    { key: 'is_active', label: 'Status', labelKey: 'LEARN_PAGE.TABLE.MODULE.STATUS', visible: true },
    { key: 'actions', label: 'Actions', labelKey: 'LEARN_PAGE.TABLE.MODULE.ACTIONS', visible: true },
  ];

  levelColumnDefinitions = [
    { key: 'select', label: '', visible: true },
    { key: 'name', label: 'Name', labelKey: 'LEARN_PAGE.TABLE.LEVEL.NAME', visible: true },
    { key: 'description', label: 'Description', labelKey: 'LEARN_PAGE.TABLE.LEVEL.DESCRIPTION', visible: true },
    { key: 'module_name', label: 'Module', labelKey: 'LEARN_PAGE.TABLE.LEVEL.MODULE', visible: true },
    { key: 'course_name', label: 'Course', labelKey: 'LEARN_PAGE.TABLE.LEVEL.COURSE', visible: true },
    { key: 'order', label: 'Order', labelKey: 'LEARN_PAGE.TABLE.LEVEL.ORDER', visible: true },
    { key: 'status', label: 'Status', labelKey: 'LEARN_PAGE.TABLE.LEVEL.STATUS', visible: true },
    { key: 'is_active', label: 'Active', labelKey: 'LEARN_PAGE.TABLE.LEVEL.ACTIVE', visible: true },
    { key: 'create_date', label: 'Created Date', labelKey: 'LEARN_PAGE.TABLE.LEVEL.CREATED_DATE', visible: true },
    { key: 'actions', label: 'Actions', labelKey: 'LEARN_PAGE.TABLE.LEVEL.ACTIONS', visible: true },
  ];

  // Level properties for card layout
  selectedCourseForLevel: number = 1;
  selectedModuleForLevel: number = 1;
  availableCourses: Course[] = [];
  availableModules: Module[] = [];
  knowledgeAreas: KnowledgeArea[] = [];

  constructor(
    private learnService: LearnService,
    private router: Router,
    private learnDataService: LearnDataService
  ) { }

  ngOnInit(): void {
    this.loadLearnData();
    this.loadKnowledgeAreas();
  }

  ngAfterViewInit(): void {
    this.setupDataSource();
  }

  private setupDataSource(): void {
    if (this.paginator && this.sort) {
      this.learnDataSource.paginator = this.paginator;
      this.learnDataSource.sort = this.sort;
    }
  }

  // Tab change handler
  onTabChange(event: any): void {
    this.activeTabIndex = event.index;
    this.resetPagination();

    switch (this.activeTabIndex) {
      case 0: // Learns tab
        this.loadLearnData();
        break;
      case 1: // Modules tab
        // If no course is selected, use default course ID 1
        if (!this.selectedCourseId) {
          this.selectedCourseId = 1;
        }
        this.loadModuleData();
        break;
      case 2: // Levels tab
        // If no module is selected, use default module ID 1
        if (!this.selectedModuleId) {
          this.selectedModuleId = 1;
        }
        this.loadAvailableModules();
        this.loadLevelData();
        break;
    }
  }

  // Learn (Courses) methods
  loadLearnData(): void {
    this.isLoading = true;
    this.learnService.getAllCourses().subscribe({
      next: (data) => {
        this.learnDataSource.data = data;
        this.availableCourses = data;
        this.isLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  loadKnowledgeAreas(): void {
    this.learnService.getAllKnowledgeAreas().subscribe({
      next: (data) => {
        this.knowledgeAreas = data;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  onLearnRowClick(learn: Course): void {
    // Navigate to edit page when clicking on a row
    this.editLearn(learn);
  }

  // Module methods
  loadModuleData(): void {
    this.isModuleLoading = true;
    this.learnService.getAllLearningData().subscribe({
      next: (data) => {
        console.log('All learning data:', data);
        // Extract modules from all courses
        // The API returns an array of courses, each with a modules array
        let modules: Module[] = [];

        if (Array.isArray(data)) {
          // Iterate through all courses and collect their modules
          data.forEach((course: any) => {
            if (course.modules && Array.isArray(course.modules)) {
              // Add modules from this course to the modules array
              modules = modules.concat(course.modules);
            }
          });
        } else if (data.data && Array.isArray(data.data)) {
          // If response has data.data structure
          data.data.forEach((course: any) => {
            if (course.modules && Array.isArray(course.modules)) {
              modules = modules.concat(course.modules);
            }
          });
        }

        console.log('Extracted modules:', modules);
        this.moduleDataSource.data = modules;
        this.isModuleLoading = false;
        this.refreshTable();
      },
      error: (err) => {
        console.error('Error loading learning data:', err);
        this.isModuleLoading = false;
        // Fallback to loading from selected course if API fails
        const selectedCourse = this.learnDataSource.data.find(c => c.course_id === this.selectedCourseId);
        if (selectedCourse && selectedCourse.modules) {
          this.moduleDataSource.data = selectedCourse.modules;
        }
        this.refreshTable();
      }
    });
  }

  onModuleRowClick(module: Module): void {
    // Navigate to edit page when clicking on a row
    this.editModule(module);
  }

  // Dropdown data loading methods
  loadAvailableModules(): void {
    const selectedCourse = this.learnDataSource.data.find(c => c.course_id === this.selectedCourseForLevel);
    if (selectedCourse) {
      this.availableModules = selectedCourse.modules;
    }
  }

  // Level dropdown change handlers
  onCourseChangeForLevel(): void {
    this.loadAvailableModules();
    this.loadLevelData();
  }

  onModuleChangeForLevel(): void {
    this.loadLevelData();
  }

  // Level methods
  loadLevelData(): void {
    this.isLevelLoading = true;
    const selectedModule = this.moduleDataSource.data.find(m => m.module_id === this.selectedModuleForLevel);
    if (selectedModule) {
      this.levelDataSource.data = selectedModule.levels;
    }
    this.isLevelLoading = false;
    this.refreshTable();
  }

  // Common methods
  private refreshTable(): void {
    this.learnDataSource.sort = this.sort;
    this.moduleDataSource.sort = this.sort;
    this.levelDataSource.sort = this.sort;
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.totalRecords = 0;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
    }
  }

  // Search functionality
  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.filterQuery = filterValue;

    // Apply filter to current data source
    switch (this.activeTabIndex) {
      case 0:
        this.learnDataSource.filter = filterValue.trim().toLowerCase();
        break;
      case 1:
        this.moduleDataSource.filter = filterValue.trim().toLowerCase();
        break;
      case 2:
        this.levelDataSource.filter = filterValue.trim().toLowerCase();
        break;
    }
  }

  // Navigation methods
  createLearn(): void {
    this.router.navigate(['/admin/learn/create-learn']);
  }

  createModule(): void {
    this.router.navigate(['/admin/learn/create-module']);
  }

  createLevel(): void {
    this.router.navigate(['/admin/learn/create-level']);
  }

  addLearn(): void {
    this.router.navigate(['/admin/learn/add-learn']);
  }

  addModule(): void {
    this.router.navigate(['/admin/learn/add-module']);
  }

  addLevel(): void {
    this.router.navigate(['/admin/learn/add-level']);
  }

  editLearn(learn: Course): void {
    // Set the course data in the shared service
    this.learnDataService.setCourseForEdit(learn);
    // Navigate to the edit page
    this.router.navigate(['/admin/learn/edit-learn', learn.course_id]);
  }

  editModule(module: Module): void {
    this.learnDataService.setModuleForEdit(module);
    this.router.navigate(['/admin/learn/edit-module', module.module_id]);
  }

  editLevel(level: Level): void {
    this.learnDataService.setLevelForEdit(level);
    this.router.navigate(['/admin/learn/edit-level', level.level_id]);
  }

  deleteLearn(learn: Course): void {
    // Add delete logic here
  }

  deleteModule(module: Module): void {
    // Add delete logic here
  }

  deleteLevel(level: Level): void {
    // Add delete logic here
  }

  // Selection methods
  isAllSelected(dataSource: MatTableDataSource<any>, selection: SelectionModel<any>): boolean {
    const numRows = dataSource.data.length;
    const numSelected = selection.selected.length;
    return numSelected === numRows;
  }

  masterToggle(dataSource: MatTableDataSource<any>, selection: SelectionModel<any>): void {
    if (this.isAllSelected(dataSource, selection)) {
      selection.clear();
    } else {
      dataSource.data.forEach((row) => selection.select(row));
    }
  }

  // Status toggle methods
  toggleLearnStatus(learn: Course): void {
    // Add status toggle logic here
  }

  toggleModuleStatus(module: Module): void {
    // Add status toggle logic here
  }

  toggleLevelStatus(level: Level): void {
    // Add status toggle logic here
  }

  // Getter for displayed columns
  get displayedLearnColumns(): string[] {
    return this.learnColumnDefinitions
      .filter((col) => col.visible)
      .map((col) => col.key);
  }

  get displayedModuleColumns(): string[] {
    return this.moduleColumnDefinitions
      .filter((col) => col.visible)
      .map((col) => col.key);
  }

  get displayedLevelColumns(): string[] {
    return this.levelColumnDefinitions
      .filter((col) => col.visible)
      .map((col) => col.key);
  }
}
