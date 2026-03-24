import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { IdeaCategoryService } from '../../idea-category.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  idea_category_id: number;
  idea_category_name: string;
  [key: string]: any; // Allow other properties from IdeaCategory object
}

@Component({
    selector: 'app-idea-category-delete',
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
export class IdeaCategoryDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<IdeaCategoryDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public ideaCategoryService: IdeaCategoryService
  ) {}

  confirmDelete(): void {
    this.ideaCategoryService.deleteIdeaCategory(this.data.idea_category_id).subscribe({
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

