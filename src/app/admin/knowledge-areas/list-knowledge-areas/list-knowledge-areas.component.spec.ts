import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListKnowledgeAreasComponent } from './list-knowledge-areas.component';

describe('ListKnowledgeAreasComponent', () => {
  let component: ListKnowledgeAreasComponent;
  let fixture: ComponentFixture<ListKnowledgeAreasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListKnowledgeAreasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListKnowledgeAreasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
