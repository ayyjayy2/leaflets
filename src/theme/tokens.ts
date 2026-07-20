/**
 * Organic design-system tokens, ported from the design system's styles.css.
 * This file is the source of truth for the app's look — colors, ramps,
 * spacing, radii, shadows and type. Never hard-code a hex, font or px value
 * a token already carries.
 */

export const color = {
  bg: '#f5ead8',
  surface: '#ebddc5',
  text: '#201e1d',
  accent: '#c67139',
  accent2: '#7a8a5e',
  divider: 'rgba(32,30,29,0.16)',

  // Neutral ramp
  neutral100: '#f9f4ed',
  neutral200: '#eee7db',
  neutral300: '#dcd3c4',
  neutral400: '#c0b6a5',
  neutral500: '#a19786',
  neutral600: '#82796a',
  neutral700: '#645c50',
  neutral800: '#474238',
  neutral900: '#2e2b25',

  // Terracotta accent ramp (needs-attention + primary actions)
  accent100: '#fff2eb',
  accent200: '#ffe1d0',
  accent300: '#ffc6a5',
  accent400: '#f6a06b',
  accent500: '#d67f48',
  accent600: '#b2622d',
  accent700: '#8c491a',
  accent800: '#643312',
  accent900: '#402310',

  // Sage second accent ramp
  accent2100: '#f0fae1',
  accent2200: '#e1eecc',
  accent2300: '#ccdbb2',
  accent2400: '#aebf92',
  accent2500: '#8fa073',
  accent2600: '#728157',
  accent2700: '#56633f',
  accent2800: '#3d472b',
  accent2900: '#272e1b',

  white: '#ffffff',
} as const;

export const font = {
  heading: 'Caprasimo_400Regular',
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
} as const;

// Density 1.10x baked into the scale, per the design system.
export const space = {
  1: 4.4,
  2: 8.8,
  3: 13.2,
  4: 17.6,
  5: 22,
  6: 26.4,
  8: 35.2,
  10: 44,
  12: 52.8,
} as const;

export const radius = {
  sm: 8,
  md: 16,
  lg: 28,
  pill: 999,
} as const;

// Elevation — soft ink-tinted shadows tuned to the cream ground.
// Expressed as RN shadow props so they render on iOS + web.
export const shadow = {
  sm: {
    shadowColor: '#2e2b25',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#2e2b25',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  lg: {
    shadowColor: '#2e2b25',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 32,
    elevation: 12,
  },
} as const;

export const fontSize = {
  h1: 40,
  h2: 30,
  h3: 24,
  h4: 20,
  body: 15,
  small: 13,
  tiny: 11,
  micro: 9.5,
} as const;
