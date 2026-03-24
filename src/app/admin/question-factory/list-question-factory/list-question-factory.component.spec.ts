import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListQuestionFactoryComponent } from './list-question-factory.component';

describe('ListQuestionFactoryComponent', () => {
  let component: ListQuestionFactoryComponent;
  let fixture: ComponentFixture<ListQuestionFactoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListQuestionFactoryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListQuestionFactoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
