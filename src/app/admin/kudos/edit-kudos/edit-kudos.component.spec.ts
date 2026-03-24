import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditKudosComponent } from './edit-kudos.component';

describe('EditKudosComponent', () => {
  let component: EditKudosComponent;
  let fixture: ComponentFixture<EditKudosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditKudosComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditKudosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
