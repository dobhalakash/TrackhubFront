import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SuperAdminService } from '../../../core/services/super-admin.service';
import { AdminDashboardStats } from '../../../core/models/business.model';
import { AdminNavComponent } from '../../../shared/admin-nav/admin-nav.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminNavComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  readonly stats = signal<AdminDashboardStats | null>(null);
  readonly loading = signal(true);

  readonly downloadingLogs = signal(false);
  readonly logError = signal('');
  readonly showLogViewer = signal(false);
  readonly logLines = signal<string[]>([]);
  readonly loadingLogTail = signal(false);

  constructor(private superAdminService: SuperAdminService) {
  }

  ngOnInit(): void {
    this.superAdminService.getDashboard().subscribe({
      next: res => {
        this.stats.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  downloadLogs(): void {
    this.logError.set('');
    this.downloadingLogs.set(true);

    this.superAdminService.downloadLogs().subscribe({
      next: blob => {
        this.downloadingLogs.set(false);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `trackhub-log-${Date.now()}.log`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.downloadingLogs.set(false);
        this.logError.set('Could not download the log file. It may not exist yet if the server was just started.');
      }
    });
  }

  toggleLogViewer(): void {
    this.showLogViewer.set(!this.showLogViewer());
    if (this.showLogViewer()) {
      this.refreshLogTail();
    }
  }

  refreshLogTail(): void {
    this.loadingLogTail.set(true);
    this.logError.set('');

    this.superAdminService.tailLogs(300).subscribe({
      next: res => {
        this.loadingLogTail.set(false);
        this.logLines.set(res.data.lines);
      },
      error: () => {
        this.loadingLogTail.set(false);
        this.logError.set('Could not load recent log lines.');
      }
    });
  }
}
