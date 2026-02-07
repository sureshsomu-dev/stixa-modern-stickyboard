import {
  Component,
  inject,
  signal,
  viewChild,
  ElementRef,
  computed,
  effect,
} from '@angular/core';
import { HangingStickyComponent } from '../hanging-sticky/hanging-sticky';
import { HangingStickiesService } from '../../core/hanging-stickies/hanging-stickies.service';

@Component({
  selector: 'app-hanging-board',
  standalone: true,
  imports: [HangingStickyComponent],
  template: `
    <div
      #boardRef
      class="hanging-board relative flex-1 min-h-0 rounded-2xl cursor-default select-none border-2 border-black/5 dark:border-white/10 bg-[var(--color-bg-board)] board-shadow"
      (dblclick)="onBoardDoubleClick($event)"
    >
      <div class="hanging-content relative w-full" [style.min-height.px]="contentMinHeight()">
      <!-- Canvas background -->
      <div class="absolute inset-0 rounded-2xl board-bg-grid opacity-30"></div>

      <!-- Stixa watermark -->
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none rounded-2xl overflow-hidden">
        <span
          class="text-[clamp(6rem,20vw,18rem)] font-bold tracking-tighter select-none text-[var(--color-accent)] opacity-[0.04] dark:opacity-[0.06]"
          style="font-family: 'Outfit', sans-serif;"
        >
          Stixa
        </span>
      </div>

      <!-- Three clotheslines -->
      <div class="clothesline absolute left-0 right-0 h-0.5" [style.top.px]="lineHeights()[0]">
        <div class="clothesline-thread"></div>
      </div>
      <div class="clothesline absolute left-0 right-0 h-0.5" [style.top.px]="lineHeights()[1]">
        <div class="clothesline-thread"></div>
      </div>
      <div class="clothesline absolute left-0 right-0 h-0.5" [style.top.px]="lineHeights()[2]">
        <div class="clothesline-thread"></div>
      </div>

      <!-- Add sticky buttons per line -->
      @for (lineIdx of [0, 1, 2]; track lineIdx) {
      <button
        type="button"
        class="add-hanging-btn absolute w-10 h-10 rounded-full border-0 flex items-center justify-center z-10 add-btn transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        [style.left.px]="20"
        [style.top.px]="lineHeights()[lineIdx] - 20"
        [disabled]="!hangingService.canAddSticky()"
        (click)="onAddSticky(lineIdx)"
        [title]="'Add to line ' + (lineIdx + 1)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
      </button>
      }

      <!-- Hanging stickies -->
      <div class="absolute inset-0 overflow-visible rounded-2xl pointer-events-none [&>*]:pointer-events-auto">
        @for (s of hangingService.stickies(); track s.id) {
          <app-hanging-sticky
            [sticky]="s"
            [isActive]="activeStickyId() === s.id"
            [lineY]="lineHeights()[clampLineIndex(s.lineIndex)]"
            (onUpdate)="onStickyUpdate($event)"
            (onDelete)="onStickyDelete($event)"
            (onMove)="onStickyMove($event)"
            (onFocus)="activeStickyId.set(s.id)"
            (onBlur)="activeStickyId.set(null)"
          />
        }
      </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex: 1;
        min-height: 0;
      }
      .board-shadow {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.5);
      }
      :host-context(.dark) .board-shadow {
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.05);
      }
      .board-bg-grid {
        background-color: var(--color-bg-board);
        background-image:
          linear-gradient(to right, var(--color-shadow) 1px, transparent 1px),
          linear-gradient(to bottom, var(--color-shadow) 1px, transparent 1px);
        background-size: 24px 24px;
      }
      .clothesline {
        z-index: 5;
      }
      .clothesline-thread {
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 2px;
        background: linear-gradient(
          90deg,
          transparent 0%,
          var(--color-shadow) 5%,
          var(--color-shadow) 95%,
          transparent 100%
        );
        border-radius: 1px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        transform: translateY(-50%);
        opacity: 0.6;
      }
      .add-btn {
        background: var(--color-accent);
        color: white;
        box-shadow: 0 4px 14px var(--color-accent-glow);
      }
      .add-btn:hover {
        filter: brightness(1.05);
      }
    `,
  ],
})
export class HangingBoardComponent {
  protected hangingService = inject(HangingStickiesService);
  protected boardRef = viewChild<ElementRef<HTMLDivElement>>('boardRef');
  protected activeStickyId = signal<string | null>(null);

  constructor() {
    effect(() => {
      const el = this.boardRef()?.nativeElement;
      if (!el) return;
      const w = el.getBoundingClientRect().width;
      this.hangingService.normalizeStickies(w);
      const ro = new ResizeObserver(() => {
        const w2 = el.getBoundingClientRect().width;
        this.hangingService.normalizeStickies(w2);
      });
      ro.observe(el);
      return () => ro.disconnect();
    });
  }

  protected clampLineIndex = (i: number) => Math.min(Math.max(0, i), 2);

  protected lineHeights = computed(() => {
    const el = this.boardRef()?.nativeElement;
    const h = el?.getBoundingClientRect().height ?? 400;
    return [h * 0.15, h * 0.45, h * 0.75];
  });

  protected contentMinHeight = computed(() => {
    const el = this.boardRef()?.nativeElement;
    const h = el?.getBoundingClientRect()?.height ?? 500;
    return Math.max(h, h * 0.75 + 220);
  });

  private getBoardWidth(): number {
    return this.boardRef()?.nativeElement?.getBoundingClientRect()?.width ?? 600;
  }

  onAddSticky(lineIndex: number): void {
    this.hangingService.addSticky(lineIndex, this.getBoardWidth());
  }

  onBoardDoubleClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    if (target.closest('.hanging-sticky') || target.closest('.add-hanging-btn'))
      return;
    if (!this.hangingService.canAddSticky()) return;
    const boardRect = this.boardRef()?.nativeElement?.getBoundingClientRect();
    if (!boardRect) return;
    const relY = e.clientY - boardRect.top;
    const h = boardRect.height;
    const lineIndex = relY < h * 0.3 ? 0 : relY < h * 0.6 ? 1 : 2;
    this.hangingService.addSticky(lineIndex, boardRect.width);
  }

  onStickyUpdate(event: { id: string; updates: Partial<{ content: string }> }): void {
    this.hangingService.updateSticky(event.id, event.updates);
  }

  onStickyDelete(id: string): void {
    this.hangingService.deleteSticky(id);
  }

  onStickyMove(event: {
    id: string;
    lineIndex: number;
    positionAlongLine: number;
  }): void {
    this.hangingService.moveSticky(
      event.id,
      event.lineIndex,
      event.positionAlongLine,
      this.getBoardWidth()
    );
  }
}
