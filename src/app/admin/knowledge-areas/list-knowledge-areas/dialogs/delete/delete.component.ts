import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { KnowledgeAreasService } from '../../knowledge-areas.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  knowledge_area_id: number;
  knowledge_area_name: string;
  [key: string]: any; // Allow other properties from KnowledgeArea object
}

@Component({
    selector: 'app-knowledge-areas-delete',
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
export class KnowledgeAreasDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<KnowledgeAreasDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public knowledgeAreasService: KnowledgeAreasService
  ) {}

  confirmDelete(): void {
    this.knowledgeAreasService.deleteKnowledgeArea(this.data.knowledge_area_id).subscribe({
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

