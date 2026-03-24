import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PollsService } from '../list-polls/polls.service';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { CommonModule } from '@angular/common';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { Polls } from '../list-polls/polls.model';
import { TranslateModule, TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-add-polls',
  templateUrl: './add-polls.component.html',
  styleUrls: ['./add-polls.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BreadcrumbComponent,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatInputModule,
    MatRadioModule,
    MatTabsModule,
    TranslateModule,
  ],
})
export class AddPollsComponent implements OnInit {
  pollForm: FormGroup;
  breadscrums = [
    {
      title: 'Add Polls',
      items: ['Polls'],
      active: 'Add',
    },
  ];
  departments: any[] = [];
  roles: any[] = [];
  poll: Polls[] = [];
  selectedValue: string = '1';
  constructor(
    private fb: FormBuilder,
    private pollsService: PollsService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {
    this.pollForm = this.fb.group({
      poll_name: [''], // Keep for API but not required in UI
      poll_description: [''], // Keep for API but not required in UI
      question: ['', [Validators.required]],
      type: ['text', [Validators.required]],
      answers: ['2', [Validators.required]],
      answer1: ['', [Validators.required]],
      answer2: ['', [Validators.required]],
      answer3: [''],
      answer4: [''],
      correctAnswer: ['1'], // Keep for API but not required in UI
      department: [[]],
      role: [[]],
      allDepartments: [false],
      allRoles: [false],
      allStaff: [true],
      status: ['active', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadRoles();
    this.loadDepartments();
    
    // Handle "All Departments" toggle
    this.pollForm.get('allDepartments')?.valueChanges.subscribe((checked: boolean) => {
      const deptControl = this.pollForm.get('department');
      if (checked) {
        // Select all departments
        const allDeptIds = this.departments.map(dept => dept.department_id);
        deptControl?.setValue(allDeptIds);
      } else {
        // Clear selection when toggle is off
        deptControl?.setValue([]);
      }
    });
    
    // Handle "All Roles" toggle
    this.pollForm.get('allRoles')?.valueChanges.subscribe((checked: boolean) => {
      const roleControl = this.pollForm.get('role');
      if (checked) {
        // Select all roles
        const allRoleIds = this.roles.map(role => role.user_role_id);
        roleControl?.setValue(allRoleIds);
      } else {
        // Clear selection when toggle is off
        roleControl?.setValue([]);
      }
    });
  }

  get answerIndices(): number[] {
    const answers = this.pollForm.get('answers')?.value;
    return Array.from({ length: answers }, (_, i) => i + 1);
  }

  onSubmit() {
    if (this.pollForm.valid) {
      const answersCount = +this.pollForm.get('answers')?.value;
      const correctAnswer = +this.pollForm.get('correctAnswer')?.value;
      const options = [];
      
      for (let i = 1; i <= answersCount; i++) {
        const answer = this.pollForm.get(`answer${i}`)?.value;
        if (!answer) {
          this.showSnack('POLL_FORM.MESSAGES.ANSWER_REQUIRED', { index: i });
          return; // Stop if any answer is missing
        }
        
        // Add the is_correct field - mark as 1 if this is the correct answer, 0 otherwise
        options.push({
          option_name: answer, // Use option_name instead of answer
          option_type: "0", // String type as per API
          is_correct: i === correctAnswer ? "1" : "0", // String type as per API
          option_path: "", // Required field
          option_color: "#A9A9A9" // Default color
        });
      }

      // Construct department_ids array
      const departmentIds: any[] = [];
      const deptValues = this.pollForm.get('department')?.value || [];
      if (Array.isArray(deptValues) && deptValues.length > 0 && !this.pollForm.get('allDepartments')?.value) {
        departmentIds.push(...deptValues.map((id: number) => ({ department_id: id })));
      }

      // Construct user_role_ids array
      const userRoleIds: any[] = [];
      const roleValues = this.pollForm.get('role')?.value || [];
      if (Array.isArray(roleValues) && roleValues.length > 0 && !this.pollForm.get('allRoles')?.value) {
        userRoleIds.push(...roleValues.map((id: number) => ({ user_role_id: id })));
      }

      const formData: any = {
        poll_name: this.pollForm.get('poll_name')?.value,
        poll_description: this.pollForm.get('poll_description')?.value,
        question: this.pollForm.get('question')?.value,
        options,
        department_ids: departmentIds,
        user_role_ids: userRoleIds
      };

      console.log('Submitting Poll Data:', formData);

      this.pollsService.createPoll(formData).subscribe({
        next: (response) => {
          this.showSnack('POLL_FORM.MESSAGES.CREATE_SUCCESS');
          this.router.navigate(['/admin/polls/list']);
        },
        error: (error) => {
          this.showSnack('POLL_FORM.MESSAGES.CREATE_ERROR');
          console.error('Create poll error:', error);
        }
      });
    } else {
      this.showSnack('POLL_FORM.MESSAGES.FORM_INVALID');
    }
  }




  onCancel() {
    this.router.navigate(['/admin/polls/list']);
  }
  loadRoles() {
    this.pollsService.getRoles().subscribe(response => {
      if (response.data) {
        this.roles = response.data;
      }
    });
  }
  loadDepartments() {
    this.pollsService.getDepartments().subscribe(response => {
      if (response.data) {
        this.departments = response.data;
      }
    });
  }
  onSelectionChange(event: any) {
    console.log("Selected:", event.value);
    this.selectedValue = event.value;
  }
  private showSnack(messageKey: string, params?: Record<string, unknown>) {
    this.snackBar.open(
      this.translate.instant(messageKey, params),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }
}
