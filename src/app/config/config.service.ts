import { Injectable } from '@angular/core';
import { InConfiguration } from '../core/models/config.interface';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  public configData!: InConfiguration;

  constructor() {
    this.setConfigData();
  }

  setConfigData() {
    // Check if theme is stored in localStorage, otherwise use default
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    this.configData = {
      layout: {
        rtl: false, // options:  true & false
        variant: savedTheme, // options:  light & dark
        theme_color: 'black', // options:  white, black, purple, blue, cyan, green, orange
        logo_bg_color: 'white', // options:  white, black, purple, blue, cyan, green, orange
        sidebar: {
          collapsed: false, // options:  true & false
          backgroundColor: savedTheme, // options:  light & dark
        },
      },
    };
  }

  // Method to toggle between light and dark mode
  toggleTheme() {
    const currentTheme = this.configData.layout.variant;
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    this.configData.layout.variant = newTheme;
    this.configData.layout.sidebar.backgroundColor = newTheme;
    
    // Save to localStorage
    localStorage.setItem('theme', newTheme);
    
    return newTheme;
  }
}
