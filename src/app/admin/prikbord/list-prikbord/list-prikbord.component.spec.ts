import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListPrikbordComponent } from './list-prikbord.component';

describe('ListPrikbordComponent', () => {
  let component: ListPrikbordComponent;
  let fixture: ComponentFixture<ListPrikbordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListPrikbordComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListPrikbordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
