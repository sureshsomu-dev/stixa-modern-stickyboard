import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (isOpen()) {
      <div
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200]"
        (click)="onClose.emit()"
      ></div>
      <div
        class="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(90vw,480px)] max-h-[80vh] overflow-auto rounded-[20px] shadow-2xl z-[201] flex flex-col modal-panel"
      >
        <div class="flex items-center justify-between px-6 py-6 border-b border-[var(--color-nav-border)]">
          <h2 class="text-xl font-semibold">{{ title() }}</h2>
          <button
            type="button"
            (click)="onClose.emit()"
            class="w-9 h-9 rounded-[10px] border-0 bg-[var(--color-nav-bg)] text-[var(--color-text)] cursor-pointer text-xl leading-none hover:opacity-90"
          >
            ×
          </button>
        </div>
        <div class="p-6 overflow-auto flex-1">
          <ng-content />
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-panel {
        background: var(--color-surface);
      }
    `,
  ],
})
export class ModalComponent {
  isOpen = input.required<boolean>();
  title = input.required<string>();
  onClose = output<void>();
}
