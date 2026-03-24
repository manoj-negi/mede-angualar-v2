import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { EditKnowledgeAreasComponent } from './edit-knowledge-areas.component';

describe('EditKnowledgeAreasComponent', () => {
  let component: EditKnowledgeAreasComponent;
  let fixture: ComponentFixture<EditKnowledgeAreasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditKnowledgeAreasComponent, ReactiveFormsModule, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditKnowledgeAreasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
