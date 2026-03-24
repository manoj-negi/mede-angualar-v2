import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Polls } from './polls.model'; // Make sure path is correct

/**
 * This service temporarily holds the poll object when navigating
 * from the list page to the edit page.
 */
@Injectable({
  providedIn: 'root'
})
export class PollsDataService {
  // Use a BehaviorSubject to store the poll data.
  private pollDataSource = new BehaviorSubject<Polls | null>(null);
  
  // Expose the data as an observable for the edit component to subscribe to.
  currentPoll = this.pollDataSource.asObservable();

  constructor() { }

  /**
   * Called by the List Component to store the poll that was clicked.
   */
  setPollForEdit(poll: Polls) {
    this.pollDataSource.next(poll);
  }
}

