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
import type { HangingStickyView } from '../../core/hanging-stickies/hanging-stickies.service';
import { PreferencesService } from '../../core/preferences/preferences.service';

@Component({
  selector: 'app-hanging-sticky',
  standalone: true,
  template: `
    <div
      class="hanging-sticky-wrapper absolute"
      [class.hanging-dragging]="isDragging()"
      [class.hanging-sway]="!isDragging()"
      [style.left.px]="left"
      [style.top.px]="lineY()"
      [style.width.px]="sticky().width"
      [style.z-index]="isActive() ? 100 : 1"
      [style.transition]="
        isDragging() ? 'none' : 'left 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      "
    >
      <!-- Modern clip - sleek ring tab on the line -->
      <div
        class="hanging-clip absolute left-1/2 -translate-x-1/2 cursor-grab active:cursor-grabbing"
        [style.top.px]="-6"
        (mousedown)="onClipMouseDown($event)"
      >
        <div class="clip-ring"></div>
        <div class="clip-tab"></div>
      </div>

      <!-- Thread - connects clip to sticky -->
      <div class="hanging-thread absolute left-1/2 -translate-x-1/2 w-px thread-line" [class.thread-sway]="!isDragging()"></div>

      <!-- Sticky note body -->
      <div
        #stickyEl
        class="hanging-sticky-note overflow-visible rounded flex flex-col border border-black/10"
        [style.width.px]="sticky().width"
        [style.height.px]="sticky().height"
        [style.background-color]="sticky().color"
        [class.sticky-active]="isActive()"
      >
        <textarea
          #textArea
          class="sticky-textarea flex-1 min-h-[60px] px-3 py-2 border-0 bg-transparent resize-none overflow-hidden overflow-y-auto leading-relaxed text-black/75 outline-none focus:ring-0 font-[inherit] mt-1"
          [style.font-size.px]="prefs.stickyFontSizePx()"
          [value]="sticky().content"
          (input)="onContentInput($event)"
          (focus)="onFocus.emit()"
          (blur)="onBlur.emit()"
          placeholder="Write something..."
        ></textarea>

        <button
          type="button"
          class="delete-btn absolute top-2 right-2 w-6 h-6 rounded-full border-0 bg-black/12 text-black/60 cursor-pointer flex items-center justify-center transition-opacity hover:bg-black/18"
          [style.opacity]="isActive() ? 1 : 0.6"
          (click)="onDelete.emit(sticky().id); $event.stopPropagation()"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .hanging-sticky-wrapper {
        transform-origin: top center;
        will-change: transform;
      }
      .hanging-sway {
        animation: hanging-sway 5s ease-in-out infinite;
      }
      .hanging-sticky-wrapper:nth-child(odd) .hanging-sway {
        animation-delay: -1.5s;
      }
      .hanging-sticky-wrapper:nth-child(3n) .hanging-sway {
        animation-delay: -3s;
      }
      .hanging-dragging {
        animation: none;
      }
      @keyframes hanging-sway {
        0%, 100% {
          transform: rotate(-2.8deg);
        }
        20% {
          transform: rotate(0.5deg);
        }
        40% {
          transform: rotate(2.8deg);
        }
        60% {
          transform: rotate(0.5deg);
        }
        80% {
          transform: rotate(-1.5deg);
        }
      }
      .hanging-clip {
        width: 48px;
        height: 28px;
        z-index: 2;
        touch-action: none;
      }
      .clip-ring {
        position: absolute;
        left: 50%;
        top: 0;
        transform: translateX(-50%);
        width: 20px;
        height: 20px;
        border: 2px solid rgba(0, 0, 0, 0.2);
        border-radius: 50%;
        background: linear-gradient(145deg, #f5f5f5, #e8e8e8);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.8);
      }
      :host-context(.dark) .clip-ring {
        border-color: rgba(255, 255, 255, 0.25);
        background: linear-gradient(145deg, #3a3a3a, #2d2d2d);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      .clip-tab {
        position: absolute;
        left: 50%;
        top: 10px;
        transform: translateX(-50%);
        width: 40px;
        height: 12px;
        background: linear-gradient(180deg, #e0e0e0, #d0d0d0);
        border-radius: 0 0 8px 8px;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
      }
      :host-context(.dark) .clip-tab {
        background: linear-gradient(180deg, #404040, #353535);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
      }
      .hanging-clip:hover .clip-ring {
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
      }
      .hanging-clip:hover .clip-tab {
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
      }
      .hanging-thread {
        top: 22px;
        height: 20px;
        background: linear-gradient(to bottom, rgba(0,0,0,0.25), rgba(0,0,0,0.15));
        transform-origin: top center;
        z-index: 1;
      }
      :host-context(.dark) .hanging-thread {
        background: linear-gradient(to bottom, rgba(255,255,255,0.2), rgba(255,255,255,0.1));
      }
      .thread-sway {
        animation: thread-sway 5s ease-in-out infinite;
      }
      .hanging-dragging .hanging-thread {
        animation: none;
      }
      @keyframes thread-sway {
        0%, 100% { transform: translateX(-50%) rotate(-2deg); }
        50% { transform: translateX(-50%) rotate(2deg); }
      }
      .hanging-sticky-note {
        margin-top: 42px;
      }
      .hanging-sticky-note {
        box-shadow: 2px 4px 12px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.6);
        border-radius: 4px;
      }
      .sticky-active .hanging-sticky-note {
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.2), 0 0 0 2px var(--color-accent);
        filter: brightness(1.02);
      }
    `,
  ],
})
export class HangingStickyComponent {
  protected prefs = inject(PreferencesService);
  private el = inject(ElementRef<HTMLElement>);
  sticky = input.required<HangingStickyView>();
  isActive = input<boolean>(false);
  lineY = input.required<number>();

  protected isDragging = signal(false);

  onUpdate = output<{ id: string; updates: Partial<{ content: string }> }>();
  onDelete = output<string>();
  onMove = output<{ id: string; lineIndex: number; positionAlongLine: number }>();
  onFocus = output<void>();
  onBlur = output<void>();

  protected textArea = viewChild<ElementRef<HTMLTextAreaElement>>('textArea');

  get left(): number {
    const s = this.sticky();
    return s.positionAlongLine - s.width / 2;
  }

  constructor() {
    afterNextRender(() => {
      const ta = this.textArea()?.nativeElement;
      if (ta && this.sticky().content !== ta.value) {
        ta.value = this.sticky().content;
      }
    });
  }

  private lastMoveEmit = 0;
  private readonly MOVE_THROTTLE_MS = 16; // ~60fps for smooth updates

  onClipMouseDown(e: MouseEvent): void {
    e.preventDefault();
    this.isDragging.set(true);
    const s = this.sticky();

    const move = (e2: MouseEvent) => {
      const now = performance.now();
      if (now - this.lastMoveEmit < this.MOVE_THROTTLE_MS) return;
      this.lastMoveEmit = now;

      const board = this.el.nativeElement.closest('.hanging-board');
      const rect = board?.getBoundingClientRect();
      if (!rect) return;
      const relY = e2.clientY - rect.top;
      const relX = e2.clientX - rect.left;
      const pcts = [0.3, 0.6];
      const lineIndex = relY < rect.height * pcts[0] ? 0 : relY < rect.height * pcts[1] ? 1 : 2;
      this.onMove.emit({
        id: s.id,
        lineIndex,
        positionAlongLine: relX,
      });
    };

    const up = (eUp: MouseEvent) => {
      this.isDragging.set(false);
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
      // Emit final position on mouseup (in case throttle skipped it)
      move(eUp);
    };

    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  }

  onContentInput(e: Event): void {
    const value = (e.target as HTMLTextAreaElement).value;
    this.onUpdate.emit({ id: this.sticky().id, updates: { content: value } });
  }
}
