import { Component, input } from '@angular/core';
import { FeatherModule } from 'angular-feather';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-breadcrumb',
    templateUrl: './breadcrumb.component.html',
    styleUrls: ['./breadcrumb.component.scss'],
    imports: [RouterLink, FeatherModule, TranslateModule]
})
export class BreadcrumbComponent {
  readonly title = input.required<string>();
  readonly items = input.required<string[]>();
  readonly active_item = input.required<string>();
  /** Optional routes for each item; if provided, items become links */
  readonly itemLinks = input<string[]>([]);
  /** Optional route for the active (last) item; if provided, active item is a link */
  readonly activeItemLink = input<string | null>(null);
}
