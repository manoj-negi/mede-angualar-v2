import { Component, input } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDivider } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-table-show-hide-column',
  standalone: true,
  imports: [
    FormsModule,
    MatMenuModule,
    MatIconModule,
    MatTooltipModule,
    MatCheckboxModule,
    MatDivider,
    MatButtonModule,
    TranslateModule,
  ],
  templateUrl: './table-show-hide-column.component.html',
  styleUrl: './table-show-hide-column.component.scss',
})
export class TableShowHideColumnComponent {
  readonly columnDefinitions = input<any[]>([]);

  trackBy(index: number, item: any) {
    return item.def;
  }
}
