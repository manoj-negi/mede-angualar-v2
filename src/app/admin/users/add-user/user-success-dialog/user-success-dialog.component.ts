import { Component } from '@angular/core';
import { MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-user-success-dialog',
  templateUrl: './user-success-dialog.component.html',
  styleUrls: ['./user-success-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatButtonModule,
    MatIconModule,
    TranslateModule,
  ],
})
export class UserSuccessDialogComponent {
  constructor(public dialogRef: MatDialogRef<UserSuccessDialogComponent>) {}

  onOkClick(): void {
    this.dialogRef.close();
  }
}

