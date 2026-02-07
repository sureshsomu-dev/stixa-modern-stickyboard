import { Component, input, output } from '@angular/core';
import { View } from '../../models/view';
import { TooltipComponent } from '../tooltip/tooltip';
import { ThemeService } from '../../core/theme/theme.service';

@Component({
  selector: 'app-floating-nav',
  standalone: true,
  imports: [TooltipComponent],
  template: `
    <nav
      class="fixed left-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 p-2 rounded-2xl z-[100] floating-nav"
    >
      <app-tooltip label="Home">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          [class.nav-btn-active]="view() === 'board'"
          (click)="viewChange.emit('board')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </button>
      </app-tooltip>

      <app-tooltip label="Hanging stickies (Experimental)">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          [class.nav-btn-active]="view() === 'hanging'"
          (click)="viewChange.emit('hanging')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="14" y2="14"/><path d="M8 6v8l4-4 4 4V6"/></svg>
        </button>
      </app-tooltip>

      <div class="h-px my-1 mx-2 bg-black/[0.06] dark:bg-white/[0.06]"></div>

      <app-tooltip label="Erase all stickies">
        <button
          type="button"
          class="nav-btn nav-btn-danger w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          (click)="onEraseClick()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
        </button>
      </app-tooltip>

      <div class="h-px my-1 mx-2 bg-black/[0.06] dark:bg-white/[0.06]"></div>

      <app-tooltip label="Settings">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          [class.nav-btn-active]="view() === 'settings'"
          (click)="viewChange.emit('settings')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
      </app-tooltip>
      <app-tooltip label="About us">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          [class.nav-btn-active]="view() === 'about'"
          (click)="viewChange.emit('about')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        </button>
      </app-tooltip>
      <app-tooltip label="Guide">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          [class.nav-btn-active]="view() === 'guide'"
          (click)="viewChange.emit('guide')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h8"/><path d="M8 11h8"/></svg>
        </button>
      </app-tooltip>

      <div class="h-px my-1 mx-2 bg-black/[0.06] dark:bg-white/[0.06]"></div>

      <app-tooltip [label]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'">
        <button
          type="button"
          class="nav-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 border border-transparent hover:scale-105 active:scale-95"
          (click)="themeService.toggleTheme()"
        >
          @if (themeService.isDark()) {
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          } @else {
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          }
        </button>
      </app-tooltip>
    </nav>
  `,
  styles: [
    `
      .floating-nav {
        background: var(--color-nav-bg);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid var(--color-nav-border);
        box-shadow: 0 8px 32px -8px rgba(0, 0, 0, 0.15),
          0 0 0 1px rgba(255, 255, 255, 0.05) inset;
      }
      .nav-btn {
        background: rgba(0, 0, 0, 0.04);
        color: var(--color-text-muted);
      }
      .nav-btn:hover {
        background: rgba(0, 0, 0, 0.08);
        color: var(--color-text);
      }
      :host-context(.dark) .nav-btn {
        background: rgba(255, 255, 255, 0.04);
      }
      :host-context(.dark) .nav-btn:hover {
        background: rgba(255, 255, 255, 0.08);
      }
      .nav-btn-active {
        background: linear-gradient(to bottom right, var(--color-accent), hsl(280, 85%, 50%)) !important;
        color: white !important;
        box-shadow: 0 4px 14px var(--color-accent-glow), inset 0 1px 0 rgba(255, 255, 255, 0.2);
      }
      .nav-btn-danger:hover {
        background: rgba(239, 68, 68, 0.1) !important;
        color: rgb(239, 68, 68) !important;
      }
      :host-context(.dark) .nav-btn-danger:hover {
        background: rgba(248, 113, 113, 0.1) !important;
        color: rgb(248, 113, 113) !important;
      }
    `,
  ],
})
export class FloatingNavComponent {
  view = input.required<View>();
  viewChange = output<View>();
  eraseAll = output<void>();

  constructor(protected themeService: ThemeService) {}

  onEraseClick(): void {
    if (window.confirm('Erase all stickies? They will be gone forever.')) {
      this.eraseAll.emit();
    }
  }
}
