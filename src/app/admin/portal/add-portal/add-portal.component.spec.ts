import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AddPortalComponent } from './add-portal.component';

describe('AddPortalComponent', () => {
  let component: AddPortalComponent;
  let fixture: ComponentFixture<AddPortalComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AddPortalComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
