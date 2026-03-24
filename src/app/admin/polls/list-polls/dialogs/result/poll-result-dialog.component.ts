import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-poll-result-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './poll-result-dialog.component.html',
  styleUrls: ['./poll-result-dialog.component.scss'],
})
export class PollResultDialogComponent implements OnInit {
  totalVotes = 0;
  options: any[] = [];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}

  ngOnInit(): void {
    if (this.data && this.data.poll_result) {
      this.totalVotes = this.data.poll_result.total_count || 0;
      this.options = this.data.poll_result.options || [];
    }
  }

  calculatePercentage(count: number): string {
    if (this.totalVotes === 0) {
      return '0';
    }
    const percentage = (count / this.totalVotes) * 100;
    return percentage.toFixed(0); // Returns a whole number
  }
}
