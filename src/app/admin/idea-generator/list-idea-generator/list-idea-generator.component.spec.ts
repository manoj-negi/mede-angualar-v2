import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListIdeaGeneratorComponent } from './list-idea-generator.component';

describe('ListIdeaGeneratorComponent', () => {
  let component: ListIdeaGeneratorComponent;
  let fixture: ComponentFixture<ListIdeaGeneratorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListIdeaGeneratorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListIdeaGeneratorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
