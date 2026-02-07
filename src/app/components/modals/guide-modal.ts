import { Component, input, output } from '@angular/core';
import { SlidePanelComponent } from '../slide-panel/slide-panel';

@Component({
  selector: 'app-guide-modal',
  standalone: true,
  imports: [SlidePanelComponent],
  template: `
    <app-slide-panel
      [isOpen]="isOpen()"
      title="Guide to Use"
      (close)="close.emit()"
    >
      <div class="leading-[1.9] text-[var(--color-text-muted)]">
        <div class="mb-5">
          <h3 class="text-[var(--color-text)] text-base mb-2">Adding stickies</h3>
          <p>Click the <strong>+</strong> button at the bottom-right to add a new sticky note.</p>
        </div>
        <div class="mb-5">
          <h3 class="text-[var(--color-text)] text-base mb-2">Moving stickies</h3>
          <p>Grab the <strong>pin</strong> at the top of a sticky and drag to move it anywhere on the board.</p>
        </div>
        <div class="mb-5">
          <h3 class="text-[var(--color-text)] text-base mb-2">Editing</h3>
          <p>Click inside a sticky and type. Changes are saved automatically to your device.</p>
        </div>
        <div class="mb-5">
          <h3 class="text-[var(--color-text)] text-base mb-2">Deleting</h3>
          <p>Hover over a sticky and click the <strong>×</strong> in the top-right corner to remove it.</p>
        </div>
        <div class="mb-5">
          <h3 class="text-[var(--color-text)] text-base mb-2">24-hour expiration</h3>
          <p>All stickies are automatically erased after 24 hours. Enjoy a fresh board each day.</p>
        </div>
        <div>
          <h3 class="text-[var(--color-text)] text-base mb-2">Dark mode</h3>
          <p>Use the sun/moon icon in the navigation panel to switch between light and dark themes.</p>
        </div>
      </div>
    </app-slide-panel>
  `,
})
export class GuideModalComponent {
  isOpen = input.required<boolean>();
  close = output<void>();
}
