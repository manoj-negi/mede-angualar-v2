import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { NewsService} from '../../news.service';
import { MatButtonModule } from '@angular/material/button';

export interface DialogData {
  news_id: number;
  title: string;
  [key: string]: any; // Allow other properties from News object
}

@Component({
    selector: 'app-news-delete',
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
export class NewsDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<NewsDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public newsService: NewsService
  ) {}

  confirmDelete(): void {
    this.newsService.deleteNews(this.data.news_id.toString()).subscribe({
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