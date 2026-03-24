import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { QuizService } from '../../quiz.service';
import { MatButtonModule } from '@angular/material/button';

export interface DialogData {
  id?: number;
  question_id?: number;
  question: string;
  [key: string]: any; // Allow other properties from Quiz object
}

@Component({
    selector: 'app-quiz-delete',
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
export class QuizDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<QuizDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public quizService: QuizService
  ) {}

  confirmDelete(): void {
    const id = this.data.id ?? this.data.question_id;
    if (id) {
      this.quizService.deleteQuestion(id).subscribe({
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
    } else {
      this.dialogRef.close(false);
    }
  }
}

