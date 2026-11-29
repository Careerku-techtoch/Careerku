import { loadFont } from '@remotion/google-fonts/Poppins';
import { Easing } from 'remotion';

export const { fontFamily: POPPINS_FONT } = loadFont('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

export const COLORS = {
  // Careerku unified earth-botanical surfaces (matches frontend/src/index.css)
  bgCream: '#f7f8f2',
  bgSage: '#e4e7db',
  bgSubtle: '#f1f2ea',
  bgCard: '#ffffff',
  borderSubtle: '#e2e5d8',
  borderStrong: '#d3d7c8',

  // Typography & primary ink
  charcoal: '#1c1e21',
  slate: '#4b5056',
  muted: '#666c73',

  // New Earth-Botanical Forest Brand Palette + Logo Greens
  emerald: '#1e5640',
  emeraldDeep: '#0d4a3a',
  emeraldBright: '#10b981',
  emeraldLogoDark: '#059669',
  emeraldLogoLight: '#34d399',
  emeraldSoft: '#dfece5',
  emeraldPill: '#79b49a',

  // Complementary accents & category tones from frontend/src/index.css
  midnight: '#1d1f3a',
  indigo: '#3c6978', // Earth-botanical internship slate-teal
  indigoSoft: '#e1ecef',
  catScholarship: '#a87f39',
  catScholarshipSoft: '#f3ead8',
  catCompetition: '#a55246',
  catCompetitionSoft: '#f2e2df',
  rose: '#a3483e',
  roseSoft: '#f2e2df',
} as const;

export const TEXT_SHADOW_SOFT = '0 4px 14px rgba(28, 30, 33, 0.14)';
export const CARD_SHADOW_ELEVATED =
  '0 28px 64px -12px rgba(28, 30, 33, 0.22), 0 8px 20px -4px rgba(28, 30, 33, 0.10)';
export const CARD_SHADOW_SUBTLE =
  '0 4px 16px -4px rgba(24, 28, 22, 0.06), 0 1px 3px rgba(24, 28, 22, 0.04)';

export const EASE_OUT_EXPO = Easing.bezier(0.2, 0.85, 0.2, 1);
export const EASE_IN_OUT_SMOOTH = Easing.bezier(0.45, 0, 0.15, 1);
