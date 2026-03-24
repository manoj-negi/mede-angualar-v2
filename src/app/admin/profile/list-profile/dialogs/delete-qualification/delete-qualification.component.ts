import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { ProfileService } from '../../../profile.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  qualification_id: number;
  qualification_name: string;
  [key: string]: any; // Allow other properties from Qualification object
}

@Component({
    selector: 'app-qualification-delete',
    templateUrl: './delete-qualification.component.html',
    styleUrls: ['./delete-qualification.component.scss'],
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatButtonModule,
        MatDialogClose,
        TranslateModule,
    ]
})
export class QualificationDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<QualificationDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public profileService: ProfileService
  ) {}

  confirmDelete(): void {
    this.profileService.deleteQualification(this.data.qualification_id).subscribe({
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

