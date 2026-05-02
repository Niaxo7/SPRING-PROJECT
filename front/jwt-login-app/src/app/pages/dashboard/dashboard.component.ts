import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DecodedToken } from '../../models/auth.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  token = signal<string>('');
  decoded = signal<DecodedToken | null>(null);
  tokenParts = signal<{ header: string; payload: string; signature: string } | null>(null);
  expiresIn = signal<string>('');
  copied = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    const raw = this.auth.getToken() ?? '';
    this.token.set(raw);

    const dec = this.auth.decodeToken(raw);
    this.decoded.set(dec);

    // Split token for color display
    const parts = raw.split('.');
    if (parts.length === 3) {
      this.tokenParts.set({ header: parts[0], payload: parts[1], signature: parts[2] });
    }

    // Expiry countdown
    if (dec?.exp) {
      const ms = dec.exp * 1000 - Date.now();
      if (ms > 0) {
        const mins = Math.floor(ms / 60000);
        const secs = Math.floor((ms % 60000) / 1000);
        this.expiresIn.set(`${mins}m ${secs}s`);
      } else {
        this.expiresIn.set('Expired');
      }
    }
  }

  decodedEntries(): [string, unknown][] {
    const d = this.decoded();
    return d ? Object.entries(d) : [];
  }

  formatValue(val: unknown): string {
    if (typeof val === 'number' && (String(val).length === 10)) {
      // likely a unix timestamp
      return `${val} (${new Date(val * 1000).toLocaleString()})`;
    }
    return JSON.stringify(val);
  }

  copyToken(): void {
    navigator.clipboard.writeText(this.token()).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }

  logout(): void {
    this.auth.logout();
  }
}
