import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { StickiesService, AddStickyResult } from './core/stickies/stickies.service';
import { HangingStickiesService } from './core/hanging-stickies/hanging-stickies.service';
import { ThemeService } from './core/theme/theme.service';
import { PreferencesService } from './core/preferences/preferences.service';
import { View } from './models/view';
import type { Sticky } from './models/sticky';
import { BoardComponent } from './components/board/board';
import { HangingBoardComponent } from './components/hanging-board/hanging-board';
import { FloatingNavComponent } from './components/floating-nav/floating-nav';
import { CountdownBadgeComponent } from './components/countdown-badge/countdown-badge';
import { LogoComponent } from './components/logo/logo';
import { AboutModalComponent } from './components/modals/about-modal';
import { GuideModalComponent } from './components/modals/guide-modal';
import { SettingsModalComponent } from './components/modals/settings-modal';

@Component({
  selector: 'app-root',
  imports: [
    BoardComponent,
    HangingBoardComponent,
    FloatingNavComponent,
    CountdownBadgeComponent,
    LogoComponent,
    AboutModalComponent,
    GuideModalComponent,
    SettingsModalComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  private stickiesService = inject(StickiesService);
  private timeInterval: ReturnType<typeof setInterval> | null = null;

  protected currentTime = signal(this.formatTime(new Date()));
  private themeService = inject(ThemeService);
  private prefs = inject(PreferencesService); // ensure preferences are applied at startup

  protected view = signal<View>('board');
  protected lastAddResult = signal<AddStickyResult | null>(null);
  protected stickies = this.stickiesService.stickies;
  protected earliestExpiry = this.stickiesService.earliestExpiry;

  protected onAddSticky(event: { position?: { x: number; y: number } }): void {
    const result = this.stickiesService.addSticky(event.position);
    this.lastAddResult.set(result ?? null);
  }

  protected onClearNewBadge(): void {
    this.lastAddResult.set(null);
  }

  protected onUpdateSticky(event: { id: string; updates: Partial<Sticky> }): void {
    this.stickiesService.updateSticky(event.id, event.updates);
  }

  protected onDeleteSticky(id: string): void {
    if (this.lastAddResult()?.id === id) {
      this.lastAddResult.set(null);
    }
    this.stickiesService.deleteSticky(id);
  }

  protected onDropSticky(event: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }): void {
    this.stickiesService.dropSticky(event.id, event.x, event.y, event.width, event.height);
  }

  private hangingService = inject(HangingStickiesService);

  protected onEraseAll(): void {
    this.stickiesService.eraseAll();
  }

  protected setView(v: View): void {
    this.view.set(v);
  }

  ngOnInit(): void {
    this.timeInterval = setInterval(() => {
      this.currentTime.set(this.formatTime(new Date()));
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timeInterval) clearInterval(this.timeInterval);
  }

  private formatTime(d: Date): string {
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  protected closeModals(): void {
    this.view.set('board');
  }
}
