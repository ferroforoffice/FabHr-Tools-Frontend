import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DarkModeService } from '../../core/dark-mode.service';

@Component({
  selector: 'app-site-header',
  imports: [RouterLink],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss',
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  readonly dark = inject(DarkModeService);

  mobileNavOpen = false;

  toolsNavActive(): boolean {
    const u = this.router.url.split('?')[0] || '';
    return (
      u === '/welcome' ||
      u === '/templates' ||
      u === '/form' ||
      u === '/preview' ||
      u.startsWith('/form')
    );
  }

  resumeNavActive(): boolean {
    const u = this.router.url.split('?')[0] || '';
    return u.startsWith('/resume');
  }

  toggleDarkMode(): void {
    this.dark.toggle();
  }

  toggleMobileNav(): void {
    this.mobileNavOpen = !this.mobileNavOpen;
  }

  closeMobileNav(): void {
    this.mobileNavOpen = false;
  }

  login(): void {
    // Stub — wire to auth when available
  }
}
