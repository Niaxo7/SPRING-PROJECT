import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent {
  username = '';

  loading = signal(false);
  error   = signal('');
  success = signal('');

  constructor(private auth: AuthService) {}

  onSubmit(): void {
    if (!this.username.trim()) {
      this.error.set('Please enter your username.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.resetPassword(this.username.trim()).subscribe({
      next: (msg: string) => {
        this.loading.set(false);
        this.success.set(msg ?? 'Password reset email sent successfully.');
        this.username = '';
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Cannot reach the server. Is Spring Boot running on port 8080?');
        } else if (err.status === 404) {
          this.error.set('No account found with that username.');
        } else {
          this.error.set(`Server error: ${err.status} – ${err.error ?? err.statusText}`);
        }
      }
    });
  }
}
