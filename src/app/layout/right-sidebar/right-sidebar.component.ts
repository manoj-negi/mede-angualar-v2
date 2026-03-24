import { NgClass } from '@angular/common';
import {
  Component,
  Inject,
  ElementRef,
  OnInit,
  AfterViewInit,
  Renderer2,
  ChangeDetectionStrategy,
  DOCUMENT
} from '@angular/core';
import { ConfigService } from '@config';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { UnsubscribeOnDestroyAdapter } from '@shared';
import { DirectionService, RightSidebarService, InConfiguration } from '@core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { NgScrollbar } from 'ngx-scrollbar';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-right-sidebar',
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss'],
  imports: [
    NgClass,
    NgScrollbar,
    MatButtonToggleModule,
    MatSlideToggleModule,
  ]
})
export class RightSidebarComponent
  extends UnsubscribeOnDestroyAdapter
  implements OnInit, AfterViewInit {

  selectedBgColor = 'black';
  maxHeight!: string;
  maxWidth!: string;
  showpanel = false;
  isOpenSidebar!: boolean;
  isDarkSidebar = true;
  isDarTheme = true;
  public innerHeight?: number;
  headerHeight = 60;
  isRtl = false;
  public config!: InConfiguration;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private renderer: Renderer2,
    public elementRef: ElementRef,
    private rightSidebarService: RightSidebarService,
    private configService: ConfigService,
    private directionService: DirectionService
  ) {
    super();
    this.config = this.configService.configData;
  }

  ngOnInit() {
    this.subs.sink = this.rightSidebarService.sidebarState.subscribe(
      (isRunning) => {
        this.isOpenSidebar = isRunning;
      }
    );
    this.setRightSidebarWindowHeight();
  }

  ngAfterViewInit() {
    // Apply theme based on saved preference or default to light
    const savedTheme = localStorage.getItem('theme') || 'light';
    this.applyTheme(savedTheme);

    if (localStorage.getItem('isRtl')) {
      this.isRtl = localStorage.getItem('isRtl') === 'true';
    }
  }

  private applyTheme(theme: string) {
    // Remove all theme classes first
    this.renderer.removeClass(this.document.body, 'light');
    this.renderer.removeClass(this.document.body, 'menu_light');
    this.renderer.removeClass(this.document.body, 'logo-white');
    this.renderer.removeClass(this.document.body, 'dark');
    this.renderer.removeClass(this.document.body, 'menu_dark');
    this.renderer.removeClass(this.document.body, 'logo-black');
    this.renderer.removeClass(this.document.body, 'theme-black');
    this.renderer.removeClass(this.document.body, 'theme-white');

    if (theme === 'light') {
      // Apply light theme
      this.renderer.addClass(this.document.body, 'theme-white');
      this.renderer.addClass(this.document.body, 'logo-white');
      this.renderer.addClass(this.document.body, 'submenu-closed');
      
      this.selectedBgColor = 'white';
      this.isDarkSidebar = false;

      localStorage.setItem('choose_logoheader', 'logo-white');
      localStorage.setItem('choose_skin', 'theme-white');
      localStorage.setItem('theme', 'light');
      localStorage.setItem('menuOption', 'menu_light');
    } else {
      // Apply dark theme
      this.renderer.addClass(this.document.body, 'dark');
      this.renderer.addClass(this.document.body, 'submenu-closed');
      this.renderer.addClass(this.document.body, 'menu_dark');
      this.renderer.addClass(this.document.body, 'logo-black');
      this.renderer.addClass(this.document.body, 'theme-black');

      this.selectedBgColor = 'black';
      this.isDarkSidebar = true;

      localStorage.setItem('choose_logoheader', 'logo-black');
      localStorage.setItem('choose_skin', 'theme-black');
      localStorage.setItem('theme', 'dark');
      localStorage.setItem('menuOption', 'menu_dark');
    }
  }

  setRightSidebarWindowHeight() {
    this.innerHeight = window.innerHeight;
    const height = this.innerHeight - this.headerHeight;
    this.maxHeight = height + '';
    this.maxWidth = '500px';
  }

  onClickedOutside(event: Event) {
    const button = event.target as HTMLButtonElement;
    if (button.id !== 'settingBtn' && this.isOpenSidebar === true) {
      this.toggleRightSidebar();
    }
  }

  toggleRightSidebar(): void {
    this.rightSidebarService.setRightSidebar(
      (this.isOpenSidebar = !this.isOpenSidebar)
    );
  }

  selectTheme(theme: string) {
    this.selectedBgColor = theme;
    const oldThemeColor = this.configService.configData.layout.theme_color;
    this.renderer.removeClass(this.document.body, 'theme-' + oldThemeColor);
    this.renderer.addClass(this.document.body, 'theme-' + theme);
    this.configService.configData.layout.theme_color = theme;
    localStorage.setItem('choose_skin', 'theme-' + theme);
  }

  selectLayout(layout: string) {
    // Use the applyTheme method to ensure consistency
    this.applyTheme(layout);
    
    // Update config
    this.configService.configData.layout.variant = layout;
    this.configService.configData.layout.sidebar.backgroundColor = layout;
    
    // Update local config
    this.config = this.configService.configData;
  }

  switchDirection(event: MatSlideToggleChange) {
    const isrtl = String(event.checked);
    if (isrtl === 'false') {
      document.getElementsByTagName('html')[0].removeAttribute('dir');
      this.renderer.removeClass(this.document.body, 'rtl');
      this.directionService.updateDirection('ltr');
    } else if (isrtl === 'true') {
      document.getElementsByTagName('html')[0].setAttribute('dir', 'rtl');
      this.renderer.addClass(this.document.body, 'rtl');
      this.directionService.updateDirection('rtl');
    }
    localStorage.setItem('isRtl', isrtl);
    this.isRtl = event.checked;
  }

  setRTLSettings() {
    document.getElementsByTagName('html')[0].setAttribute('dir', 'rtl');
    this.renderer.addClass(this.document.body, 'rtl');
    this.isRtl = true;
    localStorage.setItem('isRtl', 'true');
  }

  setLTRSettings() {
    document.getElementsByTagName('html')[0].removeAttribute('dir');
    this.renderer.removeClass(this.document.body, 'rtl');
    this.isRtl = false;
    localStorage.setItem('isRtl', 'false');
  }
}
