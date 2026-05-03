import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserProfileResponse, UpdateProfileRequest } from '../../models/auth.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {

  profile  = signal<UserProfileResponse | null>(null);
  loading  = signal(false);
  saving   = signal(false);
  error    = signal('');
  success  = signal('');

  // Editable fields bound to form
  firstName   = '';
  lastName    = '';
  telephone   = '';
  filiere     = '';
  niveau      = '';
  departement = '';
  specialite  = '';
  service     = '';
  direction   = '';

  constructor(private auth: AuthService, private router: Router) {}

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

  ngOnInit(): void {
    this.loading.set(true);
    this.auth.getProfile().subscribe({
      next: p => {
        this.loading.set(false);
        this.profile.set(p);
        this.firstName   = p.firstName   ?? '';
        this.lastName    = p.lastName    ?? '';
        this.telephone   = p.telephone   ?? '';
        this.filiere     = p.filiere     ?? '';
        this.niveau      = p.niveau      ?? '';
        this.departement = p.departement ?? '';
        this.specialite  = p.specialite  ?? '';
        this.service     = p.service     ?? '';
        this.direction   = p.direction   ?? '';
      },
      error: err => {
        this.loading.set(false);
        if (err.status === 401) {
          this.router.navigate(['/login']);
        } else {
          this.error.set('Could not load profile.');
        }
      }
    });
  }

  onSave(): void {
    this.error.set('');
    this.success.set('');
    this.saving.set(true);

    const req: UpdateProfileRequest = {
      firstName:   this.firstName.trim()   || undefined,
      lastName:    this.lastName.trim()    || undefined,
      telephone:   this.telephone.trim()   || undefined,
      filiere:     this.filiere.trim()     || undefined,
      niveau:      this.niveau.trim()      || undefined,
      departement: this.departement.trim() || undefined,
      specialite:  this.specialite.trim()  || undefined,
      service:     this.service.trim()     || undefined,
      direction:   this.direction.trim()   || undefined,
    };

    this.auth.updateProfile(req).subscribe({
      next: updated => {
        this.saving.set(false);
        this.profile.set(updated);
        this.success.set('Profile updated successfully.');
        setTimeout(() => this.success.set(''), 3000);
      },
      error: err => {
        this.saving.set(false);
        const msg = typeof err.error?.message === 'string' ? err.error.message : null;
        this.error.set(msg ?? 'Could not save changes. Please try again.');
      }
    });
  }
}
