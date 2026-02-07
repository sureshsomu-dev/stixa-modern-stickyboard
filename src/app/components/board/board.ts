import {
  Component,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  inject,
} from '@angular/core';
import { Sticky } from '../../models/sticky';
import { StickyNoteComponent } from '../sticky-note/sticky-note';
import { StickiesService, AddStickyResult } from '../../core/stickies/stickies.service';
import { PreferencesService } from '../../core/preferences/preferences.service';

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [StickyNoteComponent],
  template: `
    <div
      #boardRef
      class="board-container relative w-full min-h-full rounded-2xl overflow-hidden cursor-default select-none border-2 border-black/5 dark:border-white/10 bg-[var(--color-bg-board)] board-shadow"
      (dblclick)="onBoardDoubleClick($event)"
    >
      <!-- Canvas background patterns -->
      <div
        class="absolute inset-0 rounded-2xl"
        [class.board-bg-grid]="prefs.boardBackground() === 'grid'"
        [class.board-bg-lines]="prefs.boardBackground() === 'lines'"
        [class.board-bg-dots]="prefs.boardBackground() === 'dots'"
      ></div>
      <!-- Stixa watermark -->
      <div
        class="absolute inset-0 flex items-center justify-center pointer-events-none rounded-2xl overflow-hidden"
      >
        <span
          class="text-[clamp(6rem,20vw,18rem)] font-bold tracking-tighter select-none text-[var(--color-accent)] opacity-[0.04] dark:opacity-[0.06]"
          style="font-family: 'Outfit', sans-serif;"
        >
          Stixa
        </span>
      </div>
      <div
        class="absolute inset-0 opacity-40 pointer-events-none rounded-2xl board-gradient"
      ></div>

      <button
        type="button"
        class="add-sticky-btn absolute bottom-8 right-8 w-14 h-14 rounded-full border-0 flex items-center justify-center z-10 add-btn hover:scale-110 active:scale-95 transition-transform duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        [disabled]="!stickiesService.canAddSticky()"
        (click)="onAddStickyClick()"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
      </button>

      <div
        class="board-stickies absolute inset-0 overflow-hidden rounded-2xl pointer-events-none [&>*]:pointer-events-auto"
      >
        @for (s of stickies(); track s.id) {
          <app-sticky-note
            [sticky]="s"
            [isActive]="activeStickyId() === s.id"
            [isNewlyAdded]="lastAddResult()?.id === s.id"
            (onUpdate)="onStickyUpdate($event)"
            (onDelete)="onStickyDelete($event)"
            (onDrop)="onStickyDrop($event)"
            (onFocus)="onStickyFocus(s.id)"
            (onBlur)="onStickyBlur(s.id)"
          />
        }
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .board-shadow {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.5);
      }
      :host-context(.dark) .board-shadow {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.05);
      }
      .board-gradient {
        background: radial-gradient(
            ellipse 80% 50% at 20% 20%,
            var(--color-accent-glow),
            transparent
          ),
          radial-gradient(
            ellipse 60% 40% at 80% 80%,
            var(--color-accent-glow),
            transparent
          );
      }
      .add-btn {
        background: var(--color-accent);
        color: white;
        box-shadow: 0 4px 14px var(--color-accent-glow);
      }
      .add-btn:hover {
        filter: brightness(1.05);
      }
      .board-bg-grid {
        background-color: var(--color-bg-board);
        background-image:
          linear-gradient(to right, var(--color-shadow) 1px, transparent 1px),
          linear-gradient(to bottom, var(--color-shadow) 1px, transparent 1px);
        background-size: 24px 24px;
        opacity: 0.35;
      }
      :host-context(.dark) .board-bg-grid {
        opacity: 0.2;
      }
      .board-bg-lines {
        background-color: var(--color-bg-board);
        background-image: repeating-linear-gradient(
          0deg,
          transparent,
          transparent 23px,
          var(--color-shadow) 23px,
          var(--color-shadow) 24px
        );
        background-size: 100% 24px;
        opacity: 0.3;
      }
      :host-context(.dark) .board-bg-lines {
        opacity: 0.18;
      }
      .board-bg-dots {
        background-color: var(--color-bg-board);
        background-image: radial-gradient(circle, var(--color-shadow) 1.5px, transparent 1.5px);
        background-size: 24px 24px;
        opacity: 0.4;
      }
      :host-context(.dark) .board-bg-dots {
        opacity: 0.22;
      }
    `,
  ],
})
export class BoardComponent {
  protected prefs = inject(PreferencesService);
  protected stickiesService = inject(StickiesService);
  stickies = input.required<Sticky[]>();
  lastAddResult = input<AddStickyResult | null>(null);
  addSticky = output<{ position?: { x: number; y: number } }>();
  updateSticky = output<{ id: string; updates: Partial<Sticky> }>();
  deleteSticky = output<string>();
  dropSticky = output<{ id: string; x: number; y: number; width: number; height: number }>();
  clearNewBadge = output<void>();

  protected boardRef = viewChild<ElementRef<HTMLDivElement>>('boardRef');
  protected activeStickyId = signal<string | null>(null);

  onBoardDoubleClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (target.closest('.sticky-note') || target.closest('.add-sticky-btn'))
      return;
    if (!this.stickiesService.canAddSticky()) return;
    const boardRect = this.boardRef()?.nativeElement?.getBoundingClientRect();
    const x = boardRect ? e.clientX - boardRect.left - 110 : e.clientX - 110;
    const y = boardRect ? e.clientY - boardRect.top - 40 : e.clientY - 40;
    this.addSticky.emit({ position: { x, y } });
  }

  onAddStickyClick(): void {
    this.addSticky.emit({});
  }

  protected onStickyFocus(id: string): void {
    this.activeStickyId.set(id);
    if (this.lastAddResult()?.id === id) {
      this.clearNewBadge.emit();
    }
  }

  protected onStickyBlur(id: string): void {
    this.activeStickyId.set(null);
    if (this.lastAddResult()?.id === id) {
      this.clearNewBadge.emit();
    }
  }

  onStickyUpdate(event: { id: string; updates: Partial<Sticky> }): void {
    this.updateSticky.emit(event);
  }

  onStickyDelete(id: string): void {
    this.deleteSticky.emit(id);
  }

  onStickyDrop(event: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }): void {
    this.dropSticky.emit(event);
  }
}
