import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { PollsService } from '../../polls.service';
import { MatButtonModule } from '@angular/material/button';

export interface DialogData {
  id: number;
  question: string;
  [key: string]: any; // Allow other properties from Polls object
}

@Component({
    selector: 'app-polls-delete',
    templateUrl: './delete.component.html',
    styleUrls: ['./delete.component.scss'],
    imports: [
        MatDialogTitle,
        MatDialogContent,
        MatDialogActions,
        MatButtonModule,
        MatDialogClose,
    ]
})
export class PollsDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<PollsDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public pollsService: PollsService
  ) {}

  confirmDelete(): void {
    // Use id directly as it's already a number
    const pollId = this.data.id;
    
    // Ensure it's a valid number
    if (!pollId || isNaN(pollId)) {
      this.dialogRef.close(false);
      return;
    }
    
    this.pollsService.deletePoll(pollId).subscribe({
      next: (response:any) => {
        console.log('Delete successful:', response);
        // Handle successful deletion
        this.dialogRef.close(true); // Close the dialog with success result
      },
      error: (error:any) => {
        console.error('Delete Error Details:', error);
        console.error('Error Status:', error.status);
        console.error('Error Message:', error.message);
        console.error('Error Body:', error.error);
        
        // Handle error appropriately
        this.dialogRef.close(false); // Close the dialog with error result
      },
    });
  }
}
