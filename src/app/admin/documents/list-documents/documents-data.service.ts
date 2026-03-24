import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Document } from './documents.model';

/**
 * This service temporarily holds the document object when navigating
 * from the list page to the edit page.
 */
@Injectable({
  providedIn: 'root'
})
export class DocumentsDataService {
  // Use a BehaviorSubject to store the document data.
  private documentDataSource = new BehaviorSubject<Document | null>(null);
  
  // Expose the data as an observable for the edit component to subscribe to.
  currentDocument = this.documentDataSource.asObservable();

  constructor() { }

  /**
   * Called by the List Component to store the document that was clicked.
   */
  setDocumentForEdit(document: Document) {
    this.documentDataSource.next(document);
  }
}

