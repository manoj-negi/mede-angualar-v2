import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditPollsComponent } from './edit-polls.component';

describe('EditPollsComponent', () => {
  let component: EditPollsComponent;
  let fixture: ComponentFixture<EditPollsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditPollsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditPollsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
