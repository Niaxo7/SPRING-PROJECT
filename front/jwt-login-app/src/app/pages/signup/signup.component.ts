import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  name            = '';
  surname         = '';
  userEmail       = '';
  password        = '';
  confirmPassword = '';
  role            = 'Etudiant';

  showPassword = false;
  showConfirm  = false;

  loading = signal(false);
  error   = signal('');
  successMsg = signal('');

  readonly roles = ['Etudiant', 'Enseignant', 'Technicien', 'ResponsableTechnique', 'AdminiSysteme'];

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.hasToken() && !this.auth.isTokenExpired()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    this.error.set('');
    this.successMsg.set('');

    if (!this.name.trim() || !this.surname.trim() || !this.userEmail.trim() || !this.password.trim()) {
      this.error.set('Please fill in all fields.');
      return;
    }
    if (!this.isValidEmail(this.userEmail)) {
      this.error.set('Please enter a valid email address.');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error.set('Passwords do not match.');
      return;
    }
    if (this.password.length < 6) {
      this.error.set('Password must be at least 6 characters.');
      return;
    }

    this.loading.set(true);

    this.auth.signup({
      name:      this.name.trim(),
      surname:   this.surname.trim(),
      userEmail: this.userEmail.trim(),
      password:  this.password,
      role:      this.role
    }).subscribe({
      next: (message: string) => {
        this.loading.set(false);
        this.successMsg.set(message ?? 'Account created! Please sign in.');
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Cannot reach the server. Is Spring Boot running on port 8080?');
        } else if (err.status === 409 || err.status === 400) {
          this.error.set(err.error ?? 'User already exists or invalid input.');
        } else {
          this.error.set(`Server error: ${err.status} – ${err.error ?? err.statusText}`);
        }
      }
    });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  togglePassword(): void { this.showPassword = !this.showPassword; }
  toggleConfirm():  void { this.showConfirm  = !this.showConfirm;  }

  get passwordStrength(): 'weak' | 'medium' | 'strong' | null {
    if (!this.password) return null;
    if (this.password.length < 6) return 'weak';
    if (this.password.length < 10 || !/[^a-zA-Z0-9]/.test(this.password)) return 'medium';
    return 'strong';
  }
}
