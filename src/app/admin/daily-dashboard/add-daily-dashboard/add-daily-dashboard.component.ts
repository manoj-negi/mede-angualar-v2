import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { DailyDashboardService } from '../daily-dashboard.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-add-daily-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    TranslateModule,
    BreadcrumbComponent,
  ],
  templateUrl: './add-daily-dashboard.component.html',
  styleUrls: ['./add-daily-dashboard.component.scss']
})
export class AddDailyDashboardComponent implements OnInit {
  dashboardForm: FormGroup;
  countries: any[] = [];
  defaultCountry = 'Netherlands';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private dailyDashboardService: DailyDashboardService,
    private snackBar: MatSnackBar,
    private router: Router,
    private translate: TranslateService
  ) {
    this.dashboardForm = this.createDashboardForm();
  }

  ngOnInit(): void {
    this.loadCountries();
  }

  private createDashboardForm(): FormGroup {
    return this.fb.group({
      date: ['', Validators.required],
      arrivingGuest: ['', [Validators.required, Validators.min(0)]],
      departingGuest: ['', [Validators.required, Validators.min(0)]],
      totalGuest: ['', [Validators.required, Validators.min(0)]],
      countries: this.fb.array([
        this.createCountryGroup()
      ])
    });
  }

  private createCountryGroup(): FormGroup {
    return this.fb.group({
      country: [this.defaultCountry, Validators.required],
      countryGuests: ['', [Validators.required, Validators.min(0)]]
    });
  }

  get countriesArray(): FormArray {
    return this.dashboardForm.get('countries') as FormArray;
  }

  loadCountries(): void {
    this.dailyDashboardService.getCountries().subscribe({
      next: (response) => {
        if (response.status_code === 200 && response.data) {
          this.countries = response.data;
          // Set default country to Netherlands if available
          const netherlands = this.countries.find(country => 
            country.country_name?.toLowerCase().includes('netherlands') || 
            country.name?.toLowerCase().includes('netherlands')
          );
          if (netherlands) {
            this.defaultCountry = netherlands.country_name || netherlands.name;
            // Update the first country field with Netherlands
            this.countriesArray.at(0).get('country')?.setValue(this.defaultCountry);
          }
        } else {
          this.showSnack('DAILY_DASHBOARD_FORM.MESSAGES.LOAD_COUNTRIES_ERROR');
        }
      },
      error: (error) => {
        console.error('Error loading countries:', error);
        this.showSnack('DAILY_DASHBOARD_FORM.MESSAGES.LOAD_COUNTRIES_ERROR');
      }
    });
  }

  addCountry(): void {
    this.countriesArray.push(this.createCountryGroup());
  }

  removeCountry(index: number): void {
    if (this.countriesArray.length > 1) {
      this.countriesArray.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.dashboardForm.valid) {
      this.isLoading = true;
      const formData = this.dashboardForm.value;
      
      // Transform the data for API submission
      const apiData = {
        date: formData.date,
        arrivingGuest: formData.arrivingGuest,
        departingGuest: formData.departingGuest,
        totalGuest: formData.totalGuest,
        countries: formData.countries
      };
      
      this.dailyDashboardService.createDashboard(apiData).subscribe({
        next: (response) => {
          console.log('Dashboard created successfully:', response);
          this.showSnack('DAILY_DASHBOARD_FORM.MESSAGES.CREATE_SUCCESS');
          this.router.navigate(['/admin/daily-dashboard/list']);
          this.dashboardForm.reset();
        },
        error: (error) => {
          console.error('Error creating dashboard:', error);
          this.showSnack('DAILY_DASHBOARD_FORM.MESSAGES.CREATE_ERROR');
          this.isLoading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.showSnack('DAILY_DASHBOARD_FORM.MESSAGES.FORM_INVALID');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.dashboardForm.controls).forEach(key => {
      const control = this.dashboardForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.router.navigate(['/admin/daily-dashboard/list']);
  }

  private showSnack(messageKey: string) {
    this.snackBar.open(
      this.translate.instant(messageKey),
      this.translate.instant('COMMON.CLOSE'),
      { duration: 3000 }
    );
  }

}

