import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { AddKnowledgeAreasComponent } from './add-knowledge-areas.component';

describe('AddKnowledgeAreasComponent', () => {
  let component: AddKnowledgeAreasComponent;
  let fixture: ComponentFixture<AddKnowledgeAreasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddKnowledgeAreasComponent, ReactiveFormsModule, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddKnowledgeAreasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
