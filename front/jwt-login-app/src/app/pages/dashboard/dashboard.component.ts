import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UserProfileResponse } from '../../models/auth.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  profile      = signal<UserProfileResponse | null>(null);
  expiresIn    = signal<string>('');
  profileError = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    const token = this.auth.getToken() ?? '';
    const dec   = this.auth.decodeToken(token);

    if (dec?.exp) {
      const ms = (dec.exp as number) * 1000 - Date.now();
      if (ms > 0) {
        const mins = Math.floor(ms / 60000);
        const secs = Math.floor((ms % 60000) / 1000);
        this.expiresIn.set(`${mins}m ${secs}s`);
      } else {
        this.expiresIn.set('Expired');
      }
    }

    this.auth.getProfile().subscribe({
      next: p  => this.profile.set(p),
      error: () => this.profileError.set('Could not load profile.'),
    });
  }

  logout(): void {
    this.auth.logout();
  }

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

  initials(p: UserProfileResponse): string {
    const f = p.firstName?.trim() || '?';
    const l = p.lastName?.trim()  || '';
    return (f[0] + (l[0] ?? '')).toUpperCase();
  }
}
