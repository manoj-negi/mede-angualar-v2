import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { NewsDeleteComponent } from './delete.component';

describe('DeleteComponent', () => {
  let component: NewsDeleteComponent;
  let fixture: ComponentFixture<NewsDeleteComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [NewsDeleteComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NewsDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
