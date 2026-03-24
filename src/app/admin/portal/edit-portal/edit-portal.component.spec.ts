import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditPortalComponent } from './edit-portal.component';

describe('EditPortalComponent', () => {
  let component: EditPortalComponent;
  let fixture: ComponentFixture<EditPortalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditPortalComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
