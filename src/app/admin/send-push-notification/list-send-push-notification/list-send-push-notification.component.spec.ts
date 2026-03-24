import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListSendPushNotificationComponent } from './list-send-push-notification.component';

describe('ListSendPushNotificationComponent', () => {
  let component: ListSendPushNotificationComponent;
  let fixture: ComponentFixture<ListSendPushNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListSendPushNotificationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListSendPushNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
