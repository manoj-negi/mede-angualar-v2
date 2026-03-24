import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditLearnComponent } from './edit-learn.component';

describe('EditLearnComponent', () => {
  let component: EditLearnComponent;
  let fixture: ComponentFixture<EditLearnComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditLearnComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditLearnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
