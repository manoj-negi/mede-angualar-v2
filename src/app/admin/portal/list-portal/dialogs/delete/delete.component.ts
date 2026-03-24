import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Portal } from '../../../portal.model';
import { PortalService } from '../../../portal.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-portal-delete',
  templateUrl: './delete.component.html',
  styleUrls: ['./delete.component.scss'],
  standalone: true,
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatButtonModule,
    TranslateModule,
  ],
})
export class PortalDeleteComponent {
  isDeleting = false;

  constructor(
    private dialogRef: MatDialogRef<PortalDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Portal,
    private portalService: PortalService
  ) {}

  confirmDelete(): void {
    if (this.isDeleting) {
      return;
    }

    this.isDeleting = true;
    this.portalService.deletePortal(this.data.portal_id).subscribe({
      next: () => {
        this.dialogRef.close(true);
      },
      error: () => {
        this.isDeleting = false;
        this.dialogRef.close(false);
      },
    });
  }
}

