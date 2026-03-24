import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialogTitle,
  MatDialogContent,
  MatDialogActions,
  MatDialogClose,
} from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { UsersService } from '../../users.service';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

export interface DialogData {
  userId: number;
  firstName: string;
  lastName: string;
  [key: string]: any; // Allow other properties from Users object
}

@Component({
  selector: 'app-user-delete',
  templateUrl: './delete.component.html',
  styleUrls: ['./delete.component.scss'],
  standalone: true,
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatButtonModule,
    MatDialogClose,
    TranslateModule,
  ],
})
export class UserDeleteComponent {
  constructor(
    public dialogRef: MatDialogRef<UserDeleteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public usersService: UsersService,
    public translate: TranslateService
  ) {}

  confirmDelete(): void {
    const userId = this.data.userId || this.data['user_id'] || this.data['id'];
    if (!userId) {
      console.error('User ID not found');
      this.dialogRef.close(false);
      return;
    }

    this.usersService.deleteUser(userId).subscribe({
      next: (response: any) => {
        console.log('Delete successful:', response);
        // Handle successful deletion
        this.dialogRef.close(true); // Close the dialog with success result
      },
      error: (error: any) => {
        console.error('Delete Error:', error);
        // Handle error appropriately
        this.dialogRef.close(false); // Close the dialog with error result
      },
    });
  }
}

