import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AddOrganisationComponent } from './add-organisation.component';

describe('AddOrganisationComponent', () => {
  let component: AddOrganisationComponent;
  let fixture: ComponentFixture<AddOrganisationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AddOrganisationComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddOrganisationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
