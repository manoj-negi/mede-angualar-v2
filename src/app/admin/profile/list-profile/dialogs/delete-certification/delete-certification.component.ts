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
  certification_id: number;
  certification_name: string;
  [key: string]: any; // Allow other properties from Certification object
}

@Component({
    selector: 'app-certification-delete',
    templateUrl: './delete-certification.component.html',
    styleUrls: ['./delete-certification.component.scss'],
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatButtonModule,
        MatDialogClose,
        TranslateModule,
    ]
})
export class CertificationDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<CertificationDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public profileService: ProfileService
  ) {}

  confirmDelete(): void {
    this.profileService.deleteCertification(this.data.certification_id).subscribe({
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

