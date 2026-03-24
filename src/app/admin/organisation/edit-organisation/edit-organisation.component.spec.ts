import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditOrganisationComponent } from './edit-organisation.component';

describe('EditOrganisationComponent', () => {
  let component: EditOrganisationComponent;
  let fixture: ComponentFixture<EditOrganisationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditOrganisationComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditOrganisationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
