import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AddLearnComponent } from './add-learn.component';

describe('AddLearnComponent', () => {
  let component: AddLearnComponent;
  let fixture: ComponentFixture<AddLearnComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AddLearnComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddLearnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
