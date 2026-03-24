import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TranslateModule } from '@ngx-translate/core';
// Chart types removed for Coming Soon page

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  imports: [
    BreadcrumbComponent,
    MatIconModule,
    TranslateModule,
  ],
})
export class MainComponent implements OnInit {
  // Coming Soon page - simplified component

  breadscrums = [
    {
      title: 'DASHBOARD_MAIN.BREADCRUMB.TITLE',
      items: [],
      active: 'DASHBOARD_MAIN.BREADCRUMB.ACTIVE',
    },
  ];
  constructor() {
    //constructor
  }

  ngOnInit() {
    // Coming Soon page - no initialization needed
  }
}
