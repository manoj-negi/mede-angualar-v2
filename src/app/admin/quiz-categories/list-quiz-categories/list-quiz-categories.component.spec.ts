import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListQuizCategoriesComponent } from './list-quiz-categories.component';

describe('ListQuizCategoriesComponent', () => {
  let component: ListQuizCategoriesComponent;
  let fixture: ComponentFixture<ListQuizCategoriesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListQuizCategoriesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListQuizCategoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
