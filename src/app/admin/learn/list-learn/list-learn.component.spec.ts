import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListLearnComponent } from './list-learn.component';

describe('ListLearnComponent', () => {
  let component: ListLearnComponent;
  let fixture: ComponentFixture<ListLearnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListLearnComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListLearnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
