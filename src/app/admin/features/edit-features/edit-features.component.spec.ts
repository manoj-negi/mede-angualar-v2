import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { EditFeaturesComponent } from './edit-features.component';

describe('EditFeaturesComponent', () => {
  let component: EditFeaturesComponent;
  let fixture: ComponentFixture<EditFeaturesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditFeaturesComponent, ReactiveFormsModule, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditFeaturesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
