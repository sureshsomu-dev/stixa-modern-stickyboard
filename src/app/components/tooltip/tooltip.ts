import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  template: `
    <div
      class="relative inline-flex"
      (mouseenter)="show.set(true)"
      (mouseleave)="show.set(false)"
    >
      <ng-content />
      @if (show()) {
        <div
          class="absolute left-1/2 bottom-full -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap z-[1000] pointer-events-none shadow-lg tooltip-box"
        >
          {{ label() }}
        </div>
      }
    </div>
  `,
  styles: [
    `
      .tooltip-box {
        background: var(--color-text);
        color: var(--color-bg);
      }
    `,
  ],
})
export class TooltipComponent {
  label = input.required<string>();
  protected show = signal(false);
}
