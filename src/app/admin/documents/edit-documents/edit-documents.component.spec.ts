import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { EditDocumentsComponent } from './edit-documents.component';

describe('EditDocumentsComponent', () => {
  let component: EditDocumentsComponent;
  let fixture: ComponentFixture<EditDocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditDocumentsComponent, ReactiveFormsModule, RouterTestingModule]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EditDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
