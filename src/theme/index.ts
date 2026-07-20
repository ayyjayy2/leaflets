import { TextStyle } from 'react-native';
import { color, font, fontSize } from './tokens';

export * from './tokens';

/** Reusable text styles that echo the design system's type roles. */
export const type = {
  h1: { fontFamily: font.heading, fontSize: fontSize.h1, color: color.text, lineHeight: fontSize.h1 * 1.05 } as TextStyle,
  h2: { fontFamily: font.heading, fontSize: fontSize.h2, color: color.text, lineHeight: fontSize.h2 * 1.08 } as TextStyle,
  h3: { fontFamily: font.heading, fontSize: fontSize.h3, color: color.text } as TextStyle,
  h4: { fontFamily: font.heading, fontSize: fontSize.h4, color: color.text } as TextStyle,
  body: { fontFamily: font.body, fontSize: fontSize.body, color: color.text, lineHeight: fontSize.body * 1.5 } as TextStyle,
  bodyMuted: { fontFamily: font.body, fontSize: fontSize.body, color: color.neutral700 } as TextStyle,
  small: { fontFamily: font.body, fontSize: fontSize.small, color: color.neutral700 } as TextStyle,
  // Uppercased section labels — "TODAY'S WATERING", "NEEDS ATTENTION"
  kicker: {
    fontFamily: font.bodyBold,
    fontSize: fontSize.tiny,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: color.neutral600,
  } as TextStyle,
};
