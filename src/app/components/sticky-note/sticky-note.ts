import {
  Component,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { Sticky as StickyModel } from '../../models/sticky';
import { STICKY_MIN_HEIGHT, STICKY_MAX_HEIGHT } from '../../models/sticky';
import { PreferencesService } from '../../core/preferences/preferences.service';

@Component({
  selector: 'app-sticky-note',
  standalone: true,
  template: `
    <div
      class="sticky-wrapper absolute"
      [class.sticky-animate-in]="isNewlyAdded()"
      [style.left.px]="sticky().x"
      [style.top.px]="sticky().y"
      [style.z-index]="isActive() ? 100 : 1"
      [style.transition]="
        isDragging()
          ? 'none'
          : 'left 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
      "
    >
      @if (isNewlyAdded()) {
        <div class="sticky-banner new-badge badge-animate">
          <span class="text-base">✨</span>
          <span class="tracking-wide">New sticky added</span>
        </div>
      }
      @if (isActive() && sticky().content.trim() !== '') {
        <div class="sticky-banner editing-banner badge-animate">
          <span>✎</span>
          <span>Editing</span>
        </div>
      }
      <div
        #stickyEl
        class="sticky-note overflow-visible flex flex-col border border-black/10"
        [class.sticky-corners-rounded]="prefs.stickyCorners() === 'rounded'"
        [class.sticky-corners-bordered]="prefs.stickyCorners() === 'bordered'"
        [style.width.px]="sticky().width"
        [style.height.px]="sticky().height"
        [style.transform]="'rotate(' + sticky().rotation + 'deg)'"
        [style.background-color]="sticky().color"
        [class.sticky-active]="isActive()"
      >
      <!-- Pin - drag handle -->
      <div
        class="pin-area h-7 flex items-center justify-center cursor-grab active:cursor-grabbing shrink-0 select-none"
        (mousedown)="onPinMouseDown($event)"
      >
        <div
          class="w-3.5 h-3.5 rounded-full border border-black/20 pin-dot"
        ></div>
      </div>

      <!-- Content -->
      <textarea
        #textArea
        class="sticky-textarea flex-1 min-h-[60px] px-3 py-2 border-0 bg-transparent resize-none overflow-hidden overflow-y-auto leading-relaxed text-black/75 outline-none focus:ring-0 font-[inherit]"
        [style.font-size.px]="prefs.stickyFontSizePx()"
        [value]="sticky().content"
        (input)="onContentInput($event)"
        (focus)="onFocus.emit()"
        (blur)="onBlur.emit()"
        placeholder="Write something..."
      ></textarea>

      <!-- Delete button -->
      <button
        type="button"
        class="delete-btn absolute top-1.5 right-1.5 w-6 h-6 rounded-full border-0 bg-black/12 text-black/60 cursor-pointer flex items-center justify-center transition-opacity hover:bg-black/18"
        [style.opacity]="isActive() ? 1 : 0.6"
        (click)="onDelete.emit(sticky().id); $event.stopPropagation()"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
      </button>
      </div>
    </div>
  `,
  styles: [
    `
      .sticky-wrapper {
        will-change: transform;
      }
      .sticky-animate-in {
        animation: sticky-bounce-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      }
      @keyframes sticky-bounce-in {
        0% {
          opacity: 0;
          transform: scale(0.3);
        }
        60% {
          opacity: 1;
          transform: scale(1.08);
        }
        80% {
          transform: scale(0.95);
        }
        100% {
          opacity: 1;
          transform: scale(1);
        }
      }
      .sticky-note {
        box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.6);
      }
      .sticky-corners-rounded {
        border-radius: 4px;
      }
      .sticky-corners-bordered {
        border-radius: 0;
        border-width: 2px;
      }
      .sticky-active {
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.2),
          0 0 0 2px var(--color-accent);
        filter: brightness(1.02);
      }
      .pin-dot {
        background: radial-gradient(
          circle at 30% 30%,
          #e74c3c,
          #c0392b
        );
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.3);
      }
      .sticky-banner {
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 0.75rem;
        font-size: 0.875rem;
        font-weight: 500;
        white-space: nowrap;
        pointer-events: none;
        z-index: 10;
      }
      .sticky-banner.new-badge {
        background: linear-gradient(
          to right,
          var(--color-accent),
          hsl(280, 85%, 55%)
        );
        color: white;
        font-weight: 600;
        box-shadow: 0 8px 24px var(--color-accent-glow),
          0 0 0 1px rgba(255, 255, 255, 0.2) inset;
        backdrop-filter: blur(4px);
      }
      .sticky-banner.editing-banner {
        background: var(--color-surface);
        color: var(--color-text);
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
        border: 1px solid var(--color-nav-border);
        backdrop-filter: blur(4px);
      }
      .badge-animate {
        animation: badge-bounce-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      }
      @keyframes badge-bounce-in {
        0% {
          opacity: 0;
          transform: translateX(-50%) scale(0.5);
        }
        60% {
          opacity: 1;
          transform: translateX(-50%) scale(1.08);
        }
        80% {
          transform: translateX(-50%) scale(0.96);
        }
        100% {
          opacity: 1;
          transform: translateX(-50%) scale(1);
        }
      }
    `,
  ],
})
export class StickyNoteComponent {
  protected prefs = inject(PreferencesService);
  sticky = input.required<StickyModel>();
  isActive = input<boolean>(false);
  isNewlyAdded = input<boolean>(false);

  protected isDragging = signal(false);

  onUpdate = output<{ id: string; updates: Partial<StickyModel> }>();
  onDelete = output<string>();
  onDrop = output<{ id: string; x: number; y: number; width: number; height: number }>();
  onFocus = output<void>();
  onBlur = output<void>();

  protected textArea = viewChild<ElementRef<HTMLTextAreaElement>>('textArea');

  private dragStart = { x: 0, y: 0, elX: 0, elY: 0 };
  private cleanup: (() => void) | null = null;

  constructor() {
    afterNextRender(() => {
      const ta = this.textArea()?.nativeElement;
      if (ta && this.sticky().content !== ta.value) {
        ta.value = this.sticky().content;
      }
    });
  }

  onPinMouseDown(e: MouseEvent): void {
    e.preventDefault();
    this.isDragging.set(true);
    const s = this.sticky();
    this.dragStart = {
      x: e.clientX,
      y: e.clientY,
      elX: s.x,
      elY: s.y,
    };
    const move = (e2: MouseEvent) => {
      const dx = e2.clientX - this.dragStart.x;
      const dy = e2.clientY - this.dragStart.y;
      this.onDrop.emit({
        id: s.id,
        x: this.dragStart.elX + dx,
        y: this.dragStart.elY + dy,
        width: s.width,
        height: s.height,
      });
    };
    const up = () => {
      this.isDragging.set(false);
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  onContentInput(e: Event): void {
    const value = (e.target as HTMLTextAreaElement).value;
    this.onUpdate.emit({ id: this.sticky().id, updates: { content: value } });
    const ta = this.textArea()?.nativeElement;
    if (ta && ta.scrollHeight > ta.clientHeight) {
      const extra = ta.scrollHeight - ta.clientHeight;
      const newHeight = Math.min(
        STICKY_MAX_HEIGHT,
        Math.max(STICKY_MIN_HEIGHT, this.sticky().height + extra)
      );
      this.onUpdate.emit({
        id: this.sticky().id,
        updates: { height: newHeight },
      });
    }
  }
}
