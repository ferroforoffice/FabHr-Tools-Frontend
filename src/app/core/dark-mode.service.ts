import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DarkModeService {
  readonly isDark = signal(false);

  constructor() {
    queueMicrotask(() => this.syncHtmlClass());
  }

  toggle(): void {
    this.isDark.update((v) => !v);
    this.syncHtmlClass();
  }

  private syncHtmlClass(): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.classList.toggle('theme-dark', this.isDark());
  }
}
