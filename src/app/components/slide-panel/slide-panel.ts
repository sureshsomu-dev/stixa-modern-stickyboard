import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-slide-panel',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 z-[200] flex transition-opacity duration-300 ease-out"
      [class.pointer-events-none]="!isOpen()"
      [class.opacity-0]="!isOpen()"
      [class.opacity-100]="isOpen()"
      [class.invisible]="!isOpen()"
    >
      <div
        class="fixed inset-y-0 left-0 w-[max(0px,100%-28rem)] bg-black/40 backdrop-blur-sm transition-opacity duration-300 ease-out cursor-pointer"
        [class.opacity-0]="!isOpen()"
        [class.opacity-100]="isOpen()"
        (click)="close.emit()"
      ></div>
      <div
        class="fixed top-0 right-0 h-full w-full max-w-md bg-[var(--color-surface)] shadow-2xl flex flex-col z-[201] transform transition-transform duration-300 ease-out"
        [class.translate-x-full]="!isOpen()"
        [class.translate-x-0]="isOpen()"
      >
        <div class="flex items-center justify-between px-6 py-5 border-b border-[var(--color-nav-border)] shrink-0 bg-inherit">
          <h2 class="text-xl font-semibold text-[var(--color-text)]">{{ title() }}</h2>
          <button
            type="button"
            (click)="close.emit()"
            class="w-10 h-10 rounded-xl border-0 bg-[var(--color-nav-bg)] text-[var(--color-text)] cursor-pointer flex items-center justify-center hover:opacity-90 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div class="flex-1 overflow-auto p-6 pointer-events-auto">
          <ng-content />
        </div>
      </div>
    </div>
  `,
})
export class SlidePanelComponent {
  isOpen = input.required<boolean>();
  title = input.required<string>();
  close = output<void>();
}
