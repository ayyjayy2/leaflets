import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { type } from '@/theme';

type Variant = keyof typeof type;

export function Text({
  variant = 'body',
  style,
  ...props
}: TextProps & { variant?: Variant }) {
  return <RNText {...props} style={[type[variant], style]} />;
}

export const Heading = (p: TextProps & { variant?: 'h1' | 'h2' | 'h3' | 'h4' }) => (
  <Text {...p} variant={p.variant ?? 'h2'} />
);

export const Kicker = (p: TextProps) => <Text {...p} variant="kicker" />;

// convenience for muted small copy
export const Muted = (p: TextProps) => <Text {...p} variant="bodyMuted" />;

export const styles = StyleSheet.create({});
