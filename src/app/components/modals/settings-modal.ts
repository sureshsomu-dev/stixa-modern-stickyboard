import { Component, input, output } from '@angular/core';
import { SlidePanelComponent } from '../slide-panel/slide-panel';
import { ThemeService } from '../../core/theme/theme.service';
import { PreferencesService, FontSize, BoardBackground, StickyCorners } from '../../core/preferences/preferences.service';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [SlidePanelComponent],
  template: `
    <app-slide-panel
      [isOpen]="isOpen()"
      title="Settings"
      (close)="close.emit()"
    >
      <div class="flex flex-col gap-8">
        <!-- Font size -->
        <section>
          <h3 class="text-sm font-semibold mb-3 text-[var(--color-text)]">Font size</h3>
          <p class="text-sm text-[var(--color-text-muted)] mb-4">Change the font size for sticky card content.</p>
          <div class="flex gap-3">
            @for (opt of fontOptions; track opt.value) {
              <button
                type="button"
                (click)="prefs.setFontSize(opt.value)"
                class="flex-1 min-w-0 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all"
                [class.border-[var(--color-accent)]]="prefs.fontSize() === opt.value"
                [class.bg-[var(--color-accent)]/10]="prefs.fontSize() === opt.value"
                [class.text-[var(--color-accent)]]="prefs.fontSize() === opt.value"
                [class.settings-option-default]="prefs.fontSize() !== opt.value"
                [class.settings-option-muted]="prefs.fontSize() !== opt.value"
              >
                <span class="block" [style.font-size.px]="opt.size">Aa</span>
                <span class="block mt-1">{{ opt.label }}</span>
              </button>
            }
          </div>
        </section>

        <!-- Board background -->
        <section>
          <h3 class="text-sm font-semibold mb-3 text-[var(--color-text)]">Board background</h3>
          <p class="text-sm text-[var(--color-text-muted)] mb-4">Choose a background pattern for the board (max 3 options).</p>
          <div class="flex gap-3">
            @for (opt of boardBgOptions; track opt.value) {
              <button
                type="button"
                (click)="prefs.setBoardBackground(opt.value)"
                class="flex-1 min-w-0 px-4 py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2"
                [class.border-[var(--color-accent)]]="prefs.boardBackground() === opt.value"
                [class.bg-[var(--color-accent)]/10]="prefs.boardBackground() === opt.value"
                [class.settings-option-default]="prefs.boardBackground() !== opt.value"
              >
                <div class="w-12 h-12 rounded-lg bg-[var(--color-bg-board)]"
                  [class.board-bg-grid]="opt.value === 'grid'"
                  [class.board-bg-lines]="opt.value === 'lines'"
                  [class.board-bg-dots]="opt.value === 'dots'"
                ></div>
                <span class="text-xs font-medium text-[var(--color-text)]">{{ opt.label }}</span>
              </button>
            }
          </div>
        </section>

        <!-- Sticky corners -->
        <section>
          <h3 class="text-sm font-semibold mb-3 text-[var(--color-text)]">Sticky corners</h3>
          <p class="text-sm text-[var(--color-text-muted)] mb-4">Choose corner style for sticky notes.</p>
          <div class="flex gap-3">
            @for (opt of cornerOptions; track opt.value) {
              <button
                type="button"
                (click)="prefs.setStickyCorners(opt.value)"
                class="flex-1 min-w-0 px-4 py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2"
                [class.border-[var(--color-accent)]]="prefs.stickyCorners() === opt.value"
                [class.bg-[var(--color-accent)]/10]="prefs.stickyCorners() === opt.value"
                [class.settings-option-default]="prefs.stickyCorners() !== opt.value"
              >
                <div
                  class="w-12 h-10 rounded border border-black/20"
                  [class.rounded]="opt.value === 'rounded'"
                  [class.rounded-none]="opt.value === 'bordered'"
                  style="background: linear-gradient(135deg, #fef08a, #fde047);"
                ></div>
                <span class="text-xs font-medium text-[var(--color-text)]">{{ opt.label }}</span>
              </button>
            }
          </div>
        </section>

        <!-- Appearance (theme) -->
        <section>
          <h3 class="text-sm font-semibold mb-3 text-[var(--color-text)]">Theme</h3>
          <button
            type="button"
            (click)="themeService.toggleTheme()"
            class="px-5 py-3 rounded-xl border border-[var(--color-nav-border)] bg-[var(--color-nav-bg)] text-[var(--color-text)] cursor-pointer text-sm font-medium"
          >
            {{ themeService.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode' }}
          </button>
        </section>

        <!-- Storage -->
        <section>
          <h3 class="text-sm font-semibold mb-2 text-[var(--color-text)]">Storage</h3>
          <p class="text-sm text-[var(--color-text-muted)]">
            Stickies are stored locally on your device. No account required. All notes expire after 24 hours.
          </p>
        </section>
      </div>
    </app-slide-panel>
  `,
  styles: [
    `
      .settings-option-muted {
        color: var(--color-text-muted);
      }
      .settings-option-default {
        border-color: var(--color-nav-border);
      }
      .board-bg-grid {
        background-image:
          linear-gradient(var(--color-shadow) 1px, transparent 1px),
          linear-gradient(90deg, var(--color-shadow) 1px, transparent 1px);
        background-size: 12px 12px;
        opacity: 0.4;
      }
      .board-bg-lines {
        background-image: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 11px,
          var(--color-shadow) 11px,
          var(--color-shadow) 12px
        );
        opacity: 0.3;
      }
      .board-bg-dots {
        background-image: radial-gradient(var(--color-shadow) 1px, transparent 1px);
        background-size: 12px 12px;
        opacity: 0.4;
      }
    `,
  ],
})
export class SettingsModalComponent {
  isOpen = input.required<boolean>();
  close = output<void>();

  fontOptions: { value: FontSize; label: string; size: number }[] = [
    { value: 'small', label: 'Small', size: 12 },
    { value: 'medium', label: 'Medium', size: 14 },
    { value: 'large', label: 'Large', size: 16 },
  ];

  boardBgOptions: { value: BoardBackground; label: string }[] = [
    { value: 'grid', label: 'Grid' },
    { value: 'lines', label: 'Lines' },
    { value: 'dots', label: 'Dots' },
  ];

  cornerOptions: { value: StickyCorners; label: string }[] = [
    { value: 'rounded', label: 'Rounded' },
    { value: 'bordered', label: 'Bordered' },
  ];

  constructor(
    protected themeService: ThemeService,
    protected prefs: PreferencesService
  ) {}
}
