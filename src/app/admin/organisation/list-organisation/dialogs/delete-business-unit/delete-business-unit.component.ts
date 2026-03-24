import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { OrganisationService } from '../../organisation.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  business_unit_id: number;
  business_unit_name: string;
  [key: string]: any; // Allow other properties from BusinessUnit object
}

@Component({
    selector: 'app-business-unit-delete',
    templateUrl: './delete-business-unit.component.html',
    styleUrls: ['./delete-business-unit.component.scss'],
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatButtonModule,
        MatDialogClose,
        TranslateModule,
    ]
})
export class BusinessUnitDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<BusinessUnitDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public organisationService: OrganisationService
  ) {}

  confirmDelete(): void {
    this.organisationService.deleteBusinessUnit(this.data.business_unit_id).subscribe({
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

