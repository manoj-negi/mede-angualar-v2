import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { AddFeaturesComponent } from './add-features.component';

describe('AddFeaturesComponent', () => {
  let component: AddFeaturesComponent;
  let fixture: ComponentFixture<AddFeaturesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddFeaturesComponent, ReactiveFormsModule, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddFeaturesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
