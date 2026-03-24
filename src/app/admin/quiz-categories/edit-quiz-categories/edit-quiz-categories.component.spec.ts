import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { EditQuizCategoriesComponent } from './edit-quiz-categories.component';

describe('EditQuizCategoriesComponent', () => {
  let component: EditQuizCategoriesComponent;
  let fixture: ComponentFixture<EditQuizCategoriesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditQuizCategoriesComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditQuizCategoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
