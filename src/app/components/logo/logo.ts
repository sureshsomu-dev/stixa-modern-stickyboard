import { Component } from '@angular/core';

/**
 * Stixa logo with penguin mascot.
 * Penguin = viral icon who chose its own path. Stixa = stickies for choosing your own day.
 */
@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <div class="logo flex items-center gap-2.5 select-none" role="img" aria-label="Stixa - Choose your own day">
      <!-- Penguin mascot: confident, walking its own path, with sticky note -->
      <svg
        class="logo-icon flex-shrink-0"
        width="44"
        height="38"
        viewBox="0 0 32 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <!-- Sticky note (product tie-in) - penguin's "chosen" task -->
        <g class="logo-sticky">
          <path
            d="M4 2h12v14l-3 3H4V2z"
            fill="currentColor"
            class="text-sticky-fill"
            opacity="0.92"
          />
          <path
            d="M16 16l-3 3"
            stroke="currentColor"
            stroke-width="0.8"
            stroke-linecap="round"
            class="text-sticky-fold"
            opacity="0.6"
          />
        </g>
        <!-- Penguin body -->
        <ellipse cx="18" cy="18" rx="7" ry="8" class="logo-penguin-body" />
        <!-- Belly patch -->
        <ellipse cx="18" cy="18" rx="4" ry="5" class="logo-penguin-belly" />
        <!-- Head -->
        <circle cx="18" cy="10" r="6" class="logo-penguin-body" />
        <!-- Beak -->
        <path
          d="M20 10l4 1.5-1 1.5-3-1z"
          class="logo-penguin-beak"
        />
        <!-- Eye -->
        <circle cx="20" cy="9" r="1.2" class="logo-penguin-eye" />
        <!-- Left flipper (raised - "my way") -->
        <ellipse cx="12" cy="17" rx="2.5" ry="4" class="logo-penguin-body" transform="rotate(-20 12 17)" />
        <!-- Right flipper -->
        <ellipse cx="24" cy="17" rx="2.5" ry="4" class="logo-penguin-body" transform="rotate(20 24 17)" />
        <!-- Feet - walking pose -->
        <ellipse cx="15" cy="25" rx="2" ry="1" class="logo-penguin-beak" />
        <ellipse cx="21" cy="25" rx="2" ry="1" class="logo-penguin-beak" />
      </svg>
      <!-- Wordmark -->
      <span class="logo-text font-bold text-xl tracking-tight" style="font-family: 'Outfit', sans-serif;">
        Stixa
      </span>
    </div>
  `,
  styles: [
    `
      .logo {
        color: var(--color-accent);
      }
      .logo:hover {
        color: var(--color-accent);
        filter: brightness(1.05);
      }
      .logo-icon {
        transition: transform 0.25s ease;
      }
      .logo:hover .logo-icon {
        transform: translateX(2px);
      }
      .logo-sticky {
        color: #FFE5B4;
      }
      .logo-penguin-body {
        fill: hsl(220, 15%, 12%);
      }
      :host-context(.dark) .logo-penguin-body {
        fill: hsl(220, 12%, 35%);
      }
      .logo-penguin-belly {
        fill: hsl(0, 0%, 98%);
      }
      :host-context(.dark) .logo-penguin-belly {
        fill: hsl(40, 25%, 72%);
      }
      .logo-penguin-beak {
        fill: hsl(25, 95%, 55%);
      }
      :host-context(.dark) .logo-penguin-beak {
        fill: hsl(30, 95%, 60%);
      }
      .logo-penguin-eye {
        fill: hsl(220, 15%, 12%);
      }
      :host-context(.dark) .logo-penguin-eye {
        fill: hsl(220, 12%, 35%);
      }
      :host-context(.dark) .logo-sticky {
        color: hsl(40, 55%, 50%);
      }
    `,
  ],
})
export class LogoComponent {}
