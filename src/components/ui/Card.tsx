import { View, ViewProps, StyleSheet } from 'react-native';
import { color, radius, space, shadow } from '@/theme';

type Elevation = 'none' | 'sm' | 'md' | 'lg';

export function Card({
  style,
  elevation = 'sm',
  ...props
}: ViewProps & { elevation?: Elevation }) {
  return (
    <View
      {...props}
      style={[styles.card, elevation !== 'none' && shadow[elevation], style]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: color.neutral100,
    borderRadius: radius.lg,
    padding: space[4],
  },
});
