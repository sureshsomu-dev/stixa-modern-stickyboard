/**
 * Stixa Brand Colors - Maintainable palette for dark/light themes
 */

export const STICKY_COLORS = [
  '#FFE5B4', // Warm cream
  '#B5EAD7', // Mint fresh
  '#C7CEEA', // Lavender dream
  '#FFDAC1', // Peach smoothie
  '#E2F0CB', // Light lime
  '#FFDFD3', // Blush pink
  '#F9E79F', // Sunny yellow
  '#D5F5E3', // Spearmint
  '#FADBD8', // Rose quartz
  '#D6EAF8', // Sky blue
  '#FDEBD0', // Apricot
  '#E8DAEF', // Wisteria
];

export const LIGHT_THEME: Record<string, string> = {
  bg: 'hsl(220, 20%, 97%)',
  bgBoard: 'hsl(220, 25%, 93%)',
  surface: 'hsl(0, 0%, 100%)',
  text: 'hsl(220, 20%, 15%)',
  textMuted: 'hsl(220, 10%, 45%)',
  accent: 'hsl(265, 85%, 58%)',
  accentGlow: 'hsla(265, 85%, 68%, 0.4)',
  navBg: 'hsla(220, 25%, 98%, 0.92)',
  navBorder: 'hsla(265, 30%, 80%, 0.4)',
  shadow: 'hsla(265, 20%, 30%, 0.12)',
};

export const DARK_THEME: Record<string, string> = {
  bg: 'hsl(225, 20%, 8%)',
  bgBoard: 'hsl(225, 25%, 11%)',
  surface: 'hsl(225, 20%, 14%)',
  text: 'hsl(220, 15%, 95%)',
  textMuted: 'hsl(220, 10%, 65%)',
  accent: 'hsl(270, 90%, 65%)',
  accentGlow: 'hsla(270, 90%, 70%, 0.35)',
  navBg: 'hsla(225, 25%, 12%, 0.95)',
  navBorder: 'hsla(270, 40%, 30%, 0.5)',
  shadow: 'hsla(0, 0%, 0%, 0.4)',
};
