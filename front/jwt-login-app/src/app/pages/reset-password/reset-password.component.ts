import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {

  // Step 1 — request reset (email input)
  email = '';

  // Step 2 — confirm reset (new password, reached via email link ?token=...)
  token       = '';
  newPassword = '';
  confirmNew  = '';
  showNew     = false;
  showConfirm = false;

  isConfirmStep = false;

  loading = signal(false);
  error   = signal('');
  success = signal('');

  constructor(
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.isConfirmStep = !!this.token;
  }

  // ── Step 1 ────────────────────────────────────────────────────────────────

  requestReset(): void {
    if (!this.email.trim()) {
      this.error.set('Please enter your email address.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.requestPasswordReset(this.email.trim()).subscribe({
      next: msg => {
        this.loading.set(false);
        this.success.set(msg ?? 'Check your inbox — a reset link has been sent.');
        this.email = '';
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Unable to connect. Please try again later.');
        } else if (err.status === 400) {
          const msg = typeof err.error === 'string' ? err.error : null;
          this.error.set(msg ?? 'Email not found.');
        } else {
          this.error.set('Something went wrong. Please try again.');
        }
      }
    });
  }

  // ── Step 2 ────────────────────────────────────────────────────────────────

  confirmReset(): void {
    if (!this.newPassword) {
      this.error.set('Please enter a new password.');
      return;
    }
    if (this.newPassword.length < 8) {
      this.error.set('Password must be at least 8 characters.');
      return;
    }
    if (this.newPassword !== this.confirmNew) {
      this.error.set('Passwords do not match.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.confirmPasswordReset(this.token, this.newPassword).subscribe({
      next: msg => {
        this.loading.set(false);
        this.success.set(msg ?? 'Password updated successfully!');
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Unable to connect. Please try again later.');
        } else {
          const msg = typeof err.error === 'string' ? err.error : null;
          this.error.set(msg ?? 'Invalid or expired link. Please request a new one.');
        }
      }
    });
  }

  toggleNew():     void { this.showNew     = !this.showNew;     }
  toggleConfirm(): void { this.showConfirm = !this.showConfirm; }
}
