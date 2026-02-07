import { Injectable, signal, computed } from '@angular/core';
import { LIGHT_THEME, DARK_THEME } from './brand-colors';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'stixa-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private themeSignal = signal<Theme>(this.loadInitialTheme());

  theme = this.themeSignal.asReadonly();
  isDark = computed(() => this.themeSignal() === 'dark');

  constructor() {
    this.applyTheme(this.themeSignal());
  }

  private loadInitialTheme(): Theme {
    if (typeof localStorage === 'undefined') return 'light';
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  toggleTheme(): void {
    this.themeSignal.update((t) => (t === 'light' ? 'dark' : 'light'));
    const current = this.themeSignal();
    this.applyTheme(current);
    localStorage.setItem(STORAGE_KEY, current);
  }

  private applyTheme(theme: Theme): void {
    const vars = theme === 'dark' ? DARK_THEME : LIGHT_THEME;
    const root = document.documentElement;
    for (const [key, value] of Object.entries(vars)) {
      const cssKey = '--color-' + key.replace(/([A-Z])/g, '-$1').toLowerCase();
      root.style.setProperty(cssKey, value);
    }
    root.classList.toggle('dark', theme === 'dark');
  }
}
