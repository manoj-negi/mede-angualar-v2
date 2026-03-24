import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { AddQuizCategoriesComponent } from './add-quiz-categories.component';

describe('AddQuizCategoriesComponent', () => {
  let component: AddQuizCategoriesComponent;
  let fixture: ComponentFixture<AddQuizCategoriesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [AddQuizCategoriesComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddQuizCategoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
