import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { TagsService } from '../../../tags.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  document_tag_id: number;
  document_tag_name: string;
  [key: string]: any; // Allow other properties from Tag object
}

@Component({
    selector: 'app-tags-delete',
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
export class TagsDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<TagsDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public tagsService: TagsService
  ) {}

  confirmDelete(): void {
    this.tagsService.deleteTag(this.data.document_tag_id.toString()).subscribe({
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

