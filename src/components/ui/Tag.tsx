import { View, StyleSheet } from 'react-native';
import { color, radius, space, font, fontSize } from '@/theme';
import { Text } from './Text';

type Variant = 'accent' | 'accent2' | 'neutral' | 'outline';

export function Tag({ label, variant = 'neutral', dotColor }: { label: string; variant?: Variant; dotColor?: string }) {
  const s = variantStyle(variant);
  return (
    <View style={[styles.tag, s.container]}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <Text style={[styles.label, s.label]}>{label}</Text>
    </View>
  );
}

function variantStyle(v: Variant) {
  switch (v) {
    case 'accent':
      return { container: { backgroundColor: color.accent100 }, label: { color: color.accent700 } };
    case 'accent2':
      return { container: { backgroundColor: color.accent2100 }, label: { color: color.accent2700 } };
    case 'outline':
      return {
        container: { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.divider },
        label: { color: color.neutral700 },
      };
    default:
      return { container: { backgroundColor: color.neutral200 }, label: { color: color.neutral800 } };
  }
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderRadius: radius.pill,
    gap: space[1],
  },
  dot: { width: 8, height: 8, borderRadius: 999 },
  label: { fontFamily: font.bodyBold, fontSize: fontSize.tiny, letterSpacing: 0.3 },
});
