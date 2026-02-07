import { Component, signal, inject } from '@angular/core';
import { StickiesService, AddStickyResult } from './core/stickies/stickies.service';
import { ThemeService } from './core/theme/theme.service';
import { PreferencesService } from './core/preferences/preferences.service';
import { View } from './models/view';
import type { Sticky } from './models/sticky';
import { BoardComponent } from './components/board/board';
import { FloatingNavComponent } from './components/floating-nav/floating-nav';
import { CountdownBadgeComponent } from './components/countdown-badge/countdown-badge';
import { AboutModalComponent } from './components/modals/about-modal';
import { GuideModalComponent } from './components/modals/guide-modal';
import { SettingsModalComponent } from './components/modals/settings-modal';

@Component({
  selector: 'app-root',
  imports: [
    BoardComponent,
    FloatingNavComponent,
    CountdownBadgeComponent,
    AboutModalComponent,
    GuideModalComponent,
    SettingsModalComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private stickiesService = inject(StickiesService);
  private themeService = inject(ThemeService);
  private prefs = inject(PreferencesService); // ensure preferences are applied at startup

  protected view = signal<View>('board');
  protected lastAddResult = signal<AddStickyResult | null>(null);
  protected stickies = this.stickiesService.stickies;
  protected earliestExpiry = this.stickiesService.earliestExpiry;

  protected onAddSticky(event: { position?: { x: number; y: number } }): void {
    const result = this.stickiesService.addSticky(event.position);
    this.lastAddResult.set(result);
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

  protected onEraseAll(): void {
    this.stickiesService.eraseAll();
  }

  protected setView(v: View): void {
    this.view.set(v);
  }

  protected closeModals(): void {
    this.view.set('board');
  }
}
