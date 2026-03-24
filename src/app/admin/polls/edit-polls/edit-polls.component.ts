import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { take } from 'rxjs/operators';
import { PollsService } from '../list-polls/polls.service';
import { Polls, PollOption } from '../list-polls/polls.model';
import { PollsDataService } from '../list-polls/polls-data.service'; // <-- Import the new service

// --- Import ALL necessary Angular Material Modules ---
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-polls',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule,
    MatInputModule, MatTabsModule, MatRadioModule, MatButtonModule, MatIconModule,
    MatSelectModule, MatSlideToggleModule, MatProgressSpinnerModule, BreadcrumbComponent, TranslateModule
  ],
  templateUrl: './edit-polls.component.html',
  styleUrls: ['./edit-polls.component.scss'],
})
export class EditPollsComponent implements OnInit {
  pollForm!: FormGroup;
  pollId: number | null = null;
  isLoading = true;
  
  answerIndices: number[] = [1, 2];
  selectedValue = '1'; // Default to 'Departments'
  departments: any[] = [];
  roles: any[] = [];
  existingOptions: PollOption[] = [];

  /** Breadcrumb link for current edit page (used in template) */
  get editPollBreadcrumbLink(): string | null {
    const id = this.pollId || this.route.snapshot.paramMap.get('id');
    return id ? `/admin/polls/edit-polls/${id}` : null;
  }

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private pollsService: PollsService,
    private pollsDataService: PollsDataService, // <-- Inject the new service
    private snackBar: MatSnackBar,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupFormListeners();

    // Load dropdown data first, then load poll data
    this.loadDropdownData().then(() => {
      // Get the data from the shared service
      this.pollsDataService.currentPoll.pipe(take(1)).subscribe(poll => {
        if (poll) {
          this.pollId = poll.id;
          this.loadPollData(poll); // Populate form with the data
        } else {
          // This happens if the user refreshes the edit page or lands on it directly.
          // We have no data, so send them back to the list.
          this.router.navigate(['/admin/polls/list']);
        }
      });
    });
  }

  initializeForm(): void {
    // This form matches the structure from your 'add' component
    this.pollForm = this.fb.group({
      poll_name: [''],
      poll_description: [''],
      question: ['', [Validators.required]],
      type: ['text', [Validators.required]],
      answers: ['2', [Validators.required]],
      answer1: ['', [Validators.required]],
      answer2: ['', [Validators.required]],
      answer3: [''],
      answer4: [''],
      correctAnswer: ['1'],
      department: [[]], // Use array for multi-select
      role: [[]],       // Use array for multi-select
      allDepartments: [false],
      allRoles: [false],
      allStaff: [true],
      status: ['active', [Validators.required]],
    });
  }

  loadDropdownData(): Promise<void> {
    return new Promise((resolve) => {
      let deptLoaded = false;
      let roleLoaded = false;
      
      const checkComplete = () => {
        if (deptLoaded && roleLoaded) {
          resolve();
        }
      };
      
      this.pollsService.getDepartments().subscribe(res => {
        this.departments = res.data || [];
        deptLoaded = true;
        checkComplete();
      });
      
      this.pollsService.getRoles().subscribe(res => {
        this.roles = res.data || [];
        roleLoaded = true;
        checkComplete();
      });
    });
  }

  /**
   * Populates the form with the data passed from the list component.
   */
  loadPollData(poll: Polls): void {
    this.isLoading = true;

    // Patch main form values
    this.pollForm.patchValue({
      poll_name: poll.poll_name,
      poll_description: poll.poll_description,
      question: poll.question,
      type: poll.poll_type === 0 ? 'text' : 'picture',
      answers: poll.options.length.toString(),
      status: poll.is_active === 1 ? 'active' : 'inactive',
    });

    // Patch answer fields
    const answersToPatch: { [key: string]: string } = {};
    this.existingOptions = poll.options || [];
    this.existingOptions.forEach((option, index) => {
      answersToPatch[`answer${index + 1}`] = option.option_name;
    });
    this.pollForm.patchValue(answersToPatch);

    // Patch "Users" tab selections
    // Handle both array of objects and array of IDs
    let departmentIds: number[] = [];
    if (poll.departments && poll.departments.length > 0) {
      departmentIds = poll.departments.map((d: any) => 
        typeof d === 'object' && d.department_id ? d.department_id : d
      );
    }
    
    let roleIds: number[] = [];
    if (poll.user_roles && poll.user_roles.length > 0) {
      roleIds = poll.user_roles.map((r: any) => 
        typeof r === 'object' && r.user_role_id ? r.user_role_id : r
      );
    }
    
    if (departmentIds.length > 0) {
      this.selectedValue = '1'; // Select 'Departments' radio
      const deptControl = this.pollForm.get('department');
      const allDeptControl = this.pollForm.get('allDepartments');
      
      // First, set allDepartments to false WITHOUT triggering listeners
      // Then enable and set the department values
      if (allDeptControl) {
        allDeptControl.setValue(false, { emitEvent: false });
      }
      if (deptControl) {
        if (deptControl.disabled) {
          deptControl.enable({ emitEvent: false });
        }
        // Set the department values AFTER the toggle is set
        deptControl.setValue(departmentIds, { emitEvent: false });
      }
      this.pollForm.patchValue({
        allStaff: false,
      }, { emitEvent: false });
      console.log('Set departments:', departmentIds, 'Available departments:', this.departments);
    } else if (roleIds.length > 0) {
      this.selectedValue = '2'; // Select 'Roles' radio
      const roleControl = this.pollForm.get('role');
      const allRoleControl = this.pollForm.get('allRoles');
      
      // First, set allRoles to false WITHOUT triggering listeners
      // Then enable and set the role values
      if (allRoleControl) {
        allRoleControl.setValue(false, { emitEvent: false });
      }
      if (roleControl) {
        if (roleControl.disabled) {
          roleControl.enable({ emitEvent: false });
        }
        // Set the role values AFTER the toggle is set
        roleControl.setValue(roleIds, { emitEvent: false });
      }
      this.pollForm.patchValue({
        allStaff: false,
      }, { emitEvent: false });
      console.log('Set roles:', roleIds, 'Available roles:', this.roles);
    } else {
      // Default case: All Staff
      this.selectedValue = '1';
      this.pollForm.patchValue({ 
        allStaff: true,
        department: [],
        role: []
      }, { emitEvent: false });
    }
    
    // Force change detection and form update
    this.cdr.detectChanges();
    setTimeout(() => {
      const deptValue = this.pollForm.get('department')?.value;
      const roleValue = this.pollForm.get('role')?.value;
      console.log('Form values after set - Department:', deptValue, 'Role:', roleValue);
      console.log('Selected value:', this.selectedValue);
      this.pollForm.updateValueAndValidity();
      this.cdr.detectChanges();
    }, 200);

    this.isLoading = false;
  }

  setupFormListeners(): void {
    // Dynamically update answer fields based on selection
    this.pollForm.get('answers')?.valueChanges.subscribe(countStr => {
      const count = parseInt(countStr, 10);
      this.answerIndices = Array.from({ length: count }, (_, i) => i + 1);
      
      const answer3Control = this.pollForm.get('answer3');
      const answer4Control = this.pollForm.get('answer4');
      count >= 3 ? answer3Control?.setValidators([Validators.required]) : answer3Control?.clearValidators();
      count >= 4 ? answer4Control?.setValidators([Validators.required]) : answer4Control?.clearValidators();
      answer3Control?.updateValueAndValidity();
      answer4Control?.updateValueAndValidity();
    });

    // Handle "All Departments" toggle
    this.pollForm.get('allDepartments')?.valueChanges.subscribe(checked => {
      const deptControl = this.pollForm.get('department');
      if (checked) {
        // Select all departments
        const allDeptIds = this.departments.map(dept => dept.department_id);
        deptControl?.setValue(allDeptIds);
        deptControl?.disable();
      } else {
        deptControl?.enable();
        deptControl?.setValue([]);
      }
    });

    // Handle "All Roles" toggle
    this.pollForm.get('allRoles')?.valueChanges.subscribe(checked => {
      const roleControl = this.pollForm.get('role');
      if (checked) {
        // Select all roles
        const allRoleIds = this.roles.map(role => role.user_role_id);
        roleControl?.setValue(allRoleIds);
        roleControl?.disable();
      } else {
        roleControl?.enable();
        roleControl?.setValue([]);
      }
    });
  }

  onSelectionChange(event: any): void {
    this.selectedValue = event.value;
  }
  
  onSubmit(): void {
    if (!this.pollForm.valid) {
      this.showNotification('snackbar-danger', 'POLL_FORM.MESSAGES.FORM_INVALID', 'bottom', 'center');
      return;
    }
    
    if (this.pollId) {
      this.isLoading = true;
      
      // Prepare the payload for the API
      const formData = this.pollForm.getRawValue();
      const payload = this.prepareUpdatePayload(formData);
      
      console.log('Updating poll with payload:', payload);
      
      this.pollsService.updatePoll(this.pollId, payload).subscribe({
        next: (response) => {
          console.log('Poll updated successfully:', response);
          this.isLoading = false;
          this.showNotification('snackbar-success', 'POLL_FORM.MESSAGES.UPDATE_SUCCESS', 'bottom', 'center');
          // Navigate back to list after successful update
          setTimeout(() => {
            this.router.navigate(['/admin/polls/list']);
          }, 1500);
        },
        error: (error) => {
          console.error('Error updating poll:', error);
          this.isLoading = false;
          this.showNotification('snackbar-danger', 'POLL_FORM.MESSAGES.UPDATE_ERROR', 'bottom', 'center');
        }
      });
    }
  }

  /**
   * Prepares the form data for the API update call
   */
  private prepareUpdatePayload(formData: any): any {
    const payload: any = {
      poll_name: formData.poll_name || '',
      poll_description: formData.poll_description || '',
      question: formData.question,
      // poll_type is not allowed by the update API; omit it
      is_active: formData.status === 'active' ? 1 : 0,
      options: []
    };

    // Add answer options
    const answerCount = parseInt(formData.answers, 10);
    for (let i = 1; i <= answerCount; i++) {
      const answerValue = formData[`answer${i}`];
      if (answerValue) {
        const existing = this.existingOptions[i - 1];
        payload.options.push({
          // Include option_id for backend validation on edit
          option_id: existing ? String(existing.option_id) : '0',
          option_name: answerValue,
          // API expects strings for these fields (based on add flow)
          option_type: formData.type === 'text' ? '0' : '1',
          is_correct: '0',
          option_path: '',
          option_color: '#000000'
        });
      }
    }

    // Add department/role assignments
    if (formData.allStaff) {
      // All staff - no specific departments or roles
      payload.department_ids = [];
      payload.user_role_ids = [];
    } else if (this.selectedValue === '1') {
      // Departments
      if (formData.allDepartments) {
        payload.department_ids = [];
        payload.user_role_ids = [];
      } else {
        const deptIds: number[] = Array.isArray(formData.department) ? formData.department : [];
        payload.department_ids = deptIds.map((id: number) => ({ department_id: id }));
        payload.user_role_ids = [];
      }
    } else if (this.selectedValue === '2') {
      // Roles
      if (formData.allRoles) {
        payload.department_ids = [];
        payload.user_role_ids = [];
      } else {
        const roleIds: number[] = Array.isArray(formData.role) ? formData.role : [];
        payload.department_ids = [];
        payload.user_role_ids = roleIds.map((id: number) => ({ user_role_id: id }));
      }
    }

    return payload;
  }

  onCancel(): void {
    this.router.navigate(['/admin/polls/list']);
  }

  showNotification(colorName: string, messageKey: string, placementFrom: any, placementAlign: any, params?: Record<string, unknown>) {
    this.snackBar.open(this.translate.instant(messageKey, params), this.translate.instant('COMMON.CLOSE'), {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }
}
