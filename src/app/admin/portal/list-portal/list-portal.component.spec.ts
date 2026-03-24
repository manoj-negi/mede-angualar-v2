import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListPortalComponent } from './list-portal.component';

describe('ListPortalComponent', () => {
  let component: ListPortalComponent;
  let fixture: ComponentFixture<ListPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
