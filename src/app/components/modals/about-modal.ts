import { Component, input, output } from '@angular/core';
import { SlidePanelComponent } from '../slide-panel/slide-panel';

@Component({
  selector: 'app-about-modal',
  standalone: true,
  imports: [SlidePanelComponent],
  template: `
    <app-slide-panel
      [isOpen]="isOpen()"
      title="About Stixa"
      (close)="close.emit()"
    >
      <div class="leading-[1.8] text-[var(--color-text-muted)]">
        <p class="mb-4 text-[var(--color-text)]">
          <strong>Stixa</strong> is a modern sticky notes board designed for quick capture and ephemeral thinking.
        </p>
        <p>
          All your stickies live locally on your device—no login, no cloud. Notes automatically expire after 24 hours,
          giving you a fresh canvas each day.
        </p>
        <p class="mt-4">
          In the future, Stixa will support accounts for saving and sharing forever, plus calendar sticks, timers, and
          todo sticks. For now, enjoy the power of simple, beautiful sticky notes.
        </p>
        <p class="mt-6 text-sm">Built with Angular • Stixa © 2026</p>
      </div>
    </app-slide-panel>
  `,
})
export class AboutModalComponent {
  isOpen = input.required<boolean>();
  close = output<void>();
}
