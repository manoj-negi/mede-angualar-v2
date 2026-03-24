import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListPollsComponent } from './list-polls.component';

describe('ListPollsComponent', () => {
  let component: ListPollsComponent;
  let fixture: ComponentFixture<ListPollsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListPollsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListPollsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
