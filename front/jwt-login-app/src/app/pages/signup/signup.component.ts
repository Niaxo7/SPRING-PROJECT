import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ALL_ROLES, Role } from '../../models/auth.model';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  firstName       = '';
  lastName        = '';
  userEmail       = '';
  telephone       = '';
  password        = '';
  confirmPassword = '';
  role: Role      = 'Etudiant';

  // Role-specific fields
  filiere     = '';
  niveau      = '';
  departement = '';
  specialite  = '';
  service     = '';
  direction   = '';

  showPassword = false;
  showConfirm  = false;

  loading    = signal(false);
  error      = signal('');
  successMsg = signal('');

  readonly roles = ALL_ROLES;

  displayRole(role: string): string {
    const map: Record<string, string> = {
      Etudiant:               'Étudiant',
      Enseignant:             'Enseignant',
      Technicien:             'Technicien',
      ResponsableTechnique:   'Responsable technique',
      AdminiSysteme:          'Administrateur système',
      PersonnelAdministratif: 'Personnel administratif',
    };
    return map[role] ?? role;
  }

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.hasToken() && !this.auth.isTokenExpired()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    this.error.set('');
    this.successMsg.set('');

    if (!this.firstName.trim() || !this.lastName.trim() || !this.userEmail.trim() || !this.password.trim()) {
      this.error.set('Please fill in all required fields.');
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
    if (this.password.length < 8) {
      this.error.set('Password must be at least 8 characters.');
      return;
    }

    this.loading.set(true);

    this.auth.signup({
      firstName:   this.firstName.trim(),
      lastName:    this.lastName.trim(),
      userEmail:   this.userEmail.trim(),
      password:    this.password,
      telephone:   this.telephone.trim() || undefined,
      role:        this.role,
      filiere:     this.role === 'Etudiant' ? this.filiere.trim() || undefined : undefined,
      niveau:      this.role === 'Etudiant' ? this.niveau.trim() || undefined : undefined,
      departement: this.role === 'Enseignant' ? this.departement.trim() || undefined : undefined,
      specialite:  this.role === 'Technicien' ? this.specialite.trim() || undefined : undefined,
      service:     this.role === 'PersonnelAdministratif' ? this.service.trim() || undefined : undefined,
      direction:   this.role === 'PersonnelAdministratif' ? this.direction.trim() || undefined : undefined,
    }).subscribe({
      next: (message: string) => {
        this.loading.set(false);
        this.successMsg.set(message ?? 'Account created! Please sign in.');
        setTimeout(() => this.router.navigate(['/login']), 1800);
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 0) {
          this.error.set('Unable to connect. Please try again later.');
        } else if (err.status === 400) {
          const msg = typeof err.error === 'string' ? err.error : null;
          this.error.set(msg ?? 'Invalid input or email already taken.');
        } else {
          this.error.set('Something went wrong. Please try again.');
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
    if (this.password.length < 8) return 'weak';
    if (this.password.length < 12 || !/[^a-zA-Z0-9]/.test(this.password)) return 'medium';
    return 'strong';
  }
}
