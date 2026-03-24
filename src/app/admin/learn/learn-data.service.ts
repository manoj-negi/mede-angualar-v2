import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Course, Level, Module } from './learn.model';

/**
 * This service temporarily holds the course object when navigating
 * from the list page to the edit page.
 */
@Injectable({
  providedIn: 'root'
})
export class LearnDataService {
  // Use a BehaviorSubject to store the course data.
  private courseDataSource = new BehaviorSubject<Course | null>(null);
  private levelDataSource = new BehaviorSubject<Level | null>(null);
  private moduleDataSource = new BehaviorSubject<Module | null>(null);
  
  // Expose the data as an observable for the edit component to subscribe to.
  currentCourse = this.courseDataSource.asObservable();
  currentLevel = this.levelDataSource.asObservable();
  currentModule = this.moduleDataSource.asObservable();

  constructor() { }

  /**
   * Called by the List Component to store the course that was clicked.
   */
  setCourseForEdit(course: Course) {
    this.courseDataSource.next(course);
  }

  setLevelForEdit(level: Level) {
    this.levelDataSource.next(level);
  }

  setModuleForEdit(module: Module) {
    this.moduleDataSource.next(module);
  }
}

