import { Component, input, signal, effect } from '@angular/core';

function formatTimeLeft(ms: number): string {
  if (ms <= 0) return 'Resets soon';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h > 0) return `${h}h left`;
  if (m > 0) return `${m}m left`;
  return '< 1m';
}

@Component({
  selector: 'app-countdown-badge',
  standalone: true,
  template: `
    @if (earliestExpiry(); as expiry) {
      <div
        class="fixed bottom-8 left-[90px] flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium z-50 countdown-badge"
        title="Stickies expire 24h after creation"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        <span>{{ formatTimeLeft(timeLeft()) }}</span>
      </div>
    }
  `,
  styles: [
    `
      .countdown-badge {
        color: var(--color-text-muted);
        background: var(--color-nav-bg);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid var(--color-nav-border);
        box-shadow: 0 4px 16px var(--color-shadow);
      }
    `,
  ],
})
export class CountdownBadgeComponent {
  earliestExpiry = input<number | null>(null);
  protected timeLeft = signal(0);
  protected formatTimeLeft = formatTimeLeft;

  constructor() {
    effect((onCleanup) => {
      const expiry = this.earliestExpiry();
      if (!expiry) return;
      const update = () => this.timeLeft.set(expiry - Date.now());
      update();
      const t = setInterval(update, 60000);
      onCleanup(() => clearInterval(t));
    });
  }
}
