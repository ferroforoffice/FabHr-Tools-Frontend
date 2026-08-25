import { Component, HostListener, inject } from '@angular/core';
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
  toolsMenuOpen = false;

  toolsNavActive(): boolean {
    const u = this.router.url.split('?')[0] || '';
    return (
      u === '/welcome' ||
      u === '/templates' ||
      u === '/form' ||
      u === '/preview' ||
      u.startsWith('/form') ||
      u.startsWith('/hr-compliance') ||
      u.startsWith('/salary') ||
      u.startsWith('/resume')
    );
  }

  toggleDarkMode(): void {
    this.dark.toggle();
  }

  toggleMobileNav(): void {
    this.mobileNavOpen = !this.mobileNavOpen;
    if (this.mobileNavOpen) {
      this.toolsMenuOpen = false;
    }
  }

  closeMobileNav(): void {
    this.mobileNavOpen = false;
    this.toolsMenuOpen = false;
  }

  toggleToolsMenu(event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
    this.toolsMenuOpen = !this.toolsMenuOpen;
  }

  closeToolsMenu(): void {
    this.toolsMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const el = event.target as HTMLElement | null;
    if (!el?.closest('.nav-tools-wrap')) {
      this.toolsMenuOpen = false;
    }
  }

  login(): void {
    // Stub — wire to auth when available
  }
}
