import { Pressable, PressableProps, StyleSheet, View, ViewStyle } from 'react-native';
import { color, radius, space, font, fontSize, shadow } from '@/theme';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost';

interface Props extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  block?: boolean;
  icon?: React.ReactNode;
  small?: boolean;
}

export function Button({ title, variant = 'primary', block, icon, small, style, disabled, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        block && styles.block,
        variantStyle(variant, pressed),
        disabled && { opacity: 0.45 },
        typeof style === 'function' ? undefined : (style as ViewStyle),
      ]}
      {...rest}>
      {icon ? <View style={{ marginRight: space[2] }}>{icon}</View> : null}
      <Text style={[styles.label, small && { fontSize: fontSize.small }, labelColor(variant)]}>{title}</Text>
    </Pressable>
  );
}

function variantStyle(v: Variant, pressed: boolean): ViewStyle {
  switch (v) {
    case 'primary':
      return { backgroundColor: pressed ? color.accent600 : color.accent500, ...shadow.sm };
    case 'secondary':
      return {
        backgroundColor: pressed ? color.accent2200 : color.accent2100,
        borderWidth: 1,
        borderColor: color.accent2300,
      };
    case 'ghost':
      return { backgroundColor: pressed ? color.neutral200 : 'transparent' };
  }
}

function labelColor(v: Variant) {
  if (v === 'primary') return { color: color.white };
  if (v === 'secondary') return { color: color.accent2700 };
  return { color: color.accent700 };
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: space[5],
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  small: { minHeight: 38, paddingHorizontal: space[4] },
  block: { alignSelf: 'stretch' },
  label: { fontFamily: font.heading, fontSize: fontSize.body },
});
