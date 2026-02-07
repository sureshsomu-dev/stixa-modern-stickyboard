import { Injectable, signal, computed } from '@angular/core';

export type FontSize = 'small' | 'medium' | 'large';
export type BoardBackground = 'grid' | 'lines' | 'dots';
export type StickyCorners = 'rounded' | 'bordered';

const STORAGE_KEY = 'stixa-preferences';

const FONT_SIZES: Record<FontSize, number> = {
  small: 12,
  medium: 14,
  large: 16,
};

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  private fontSizeSignal = signal<FontSize>(this.load<FontSize>('fontSize', 'medium'));
  private boardBgSignal = signal<BoardBackground>(this.load<BoardBackground>('boardBg', 'grid'));
  private stickyCornersSignal = signal<StickyCorners>(this.load<StickyCorners>('stickyCorners', 'rounded'));

  fontSize = this.fontSizeSignal.asReadonly();
  boardBackground = this.boardBgSignal.asReadonly();
  stickyCorners = this.stickyCornersSignal.asReadonly();

  stickyFontSizePx = computed(() => FONT_SIZES[this.fontSizeSignal()]);

  constructor() {
    this.applyToDocument();
  }

  private load<T>(key: string, defaultValue: T): T {
    if (typeof localStorage === 'undefined') return defaultValue;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultValue;
      const parsed = JSON.parse(raw);
      return (parsed[key] as T) ?? defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private persist(): void {
    if (typeof localStorage === 'undefined') return;
    const prefs = {
      fontSize: this.fontSizeSignal(),
      boardBg: this.boardBgSignal(),
      stickyCorners: this.stickyCornersSignal(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  }

  private applyToDocument(): void {
    const root = document.documentElement;
    root.dataset['boardBg'] = this.boardBgSignal();
    root.dataset['stickyCorners'] = this.stickyCornersSignal();
  }

  setFontSize(size: FontSize): void {
    this.fontSizeSignal.set(size);
    this.persist();
    this.applyToDocument();
  }

  setBoardBackground(bg: BoardBackground): void {
    this.boardBgSignal.set(bg);
    this.persist();
    this.applyToDocument();
  }

  setStickyCorners(corners: StickyCorners): void {
    this.stickyCornersSignal.set(corners);
    this.persist();
    this.applyToDocument();
  }
}
