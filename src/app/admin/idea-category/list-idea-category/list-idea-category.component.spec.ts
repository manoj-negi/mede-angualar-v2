import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListIdeaCategoryComponent } from './list-idea-category.component';

describe('ListIdeaCategoryComponent', () => {
  let component: ListIdeaCategoryComponent;
  let fixture: ComponentFixture<ListIdeaCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListIdeaCategoryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListIdeaCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
