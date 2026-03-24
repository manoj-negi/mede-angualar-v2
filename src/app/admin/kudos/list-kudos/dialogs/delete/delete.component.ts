import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { KudosService } from '../../../kudos.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  kudo_id: number;
  kudo_name: string;
  [key: string]: any; // Allow other properties from Kudo object
}

@Component({
    selector: 'app-kudos-delete',
    templateUrl: './delete.component.html',
    styleUrls: ['./delete.component.scss'],
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatButtonModule,
        MatDialogClose,
        TranslateModule,
    ]
})
export class KudosDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<KudosDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public kudosService: KudosService
  ) {}

  confirmDelete(): void {
    this.kudosService.deleteKudo(this.data.kudo_id.toString()).subscribe({
      next: (response:any) => {
        console.log('Delete successful:', response);
        // Handle successful deletion
        this.dialogRef.close(true); // Close the dialog with success result
      },
      error: (error:any) => {
        console.error('Delete Error:', error);
        // Handle error appropriately
        this.dialogRef.close(false); // Close the dialog with error result
      },
    });
  }
}

