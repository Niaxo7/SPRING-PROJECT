import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  showPassword = false;

  loading = signal(false);
  error = signal('');
  successMsg = signal('');

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.hasToken() && !this.auth.isTokenExpired()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (!this.username.trim() || !this.password.trim()) {
      this.error.set('Please fill in both fields.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.successMsg.set('');

    this.auth.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('Login successful! Redirecting…');
        setTimeout(() => this.router.navigate(['/dashboard']), 800);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Cannot reach the server. Is Spring Boot running on port 8080?');
        } else if (err.status === 401 || err.status === 403) {
          this.error.set('Invalid username or password.');
        } else {
          // Spring Boot may return the error as plain text too
          this.error.set(`Server error: ${err.status} – ${err.error ?? err.statusText}`);
        }
      }
    });
  }

  togglePassword(): void { this.showPassword = !this.showPassword; }
}
