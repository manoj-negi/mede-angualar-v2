import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Portal } from './portal.model';

@Injectable({
  providedIn: 'root',
})
export class PortalDataService {
  private portalSource = new BehaviorSubject<Portal | null>(null);
  currentPortal = this.portalSource.asObservable();

  setPortalForEdit(portal: Portal): void {
    this.portalSource.next(portal);
  }
}

