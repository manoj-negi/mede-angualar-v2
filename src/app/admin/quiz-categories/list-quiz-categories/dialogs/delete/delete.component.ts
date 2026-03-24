import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { QuizCategoriesService } from '../../../quiz-categories.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';

export interface DialogData {
  quiz_category_id: number;
  quiz_category_name: string;
  [key: string]: any; // Allow other properties from QuizCategory object
}

@Component({
    selector: 'app-quiz-categories-delete',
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
export class QuizCategoriesDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<QuizCategoriesDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public quizCategoriesService: QuizCategoriesService
  ) {}

  confirmDelete(): void {
    this.quizCategoriesService.deleteQuizCategory(this.data.quiz_category_id.toString()).subscribe({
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

