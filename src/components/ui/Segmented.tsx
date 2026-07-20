import { View, Pressable, StyleSheet } from 'react-native';
import { color, radius, space, font, fontSize, shadow } from '@/theme';
import { Text } from './Text';

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.track}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.opt, active && styles.optActive]}>
            <Text style={[styles.label, active && styles.labelActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: color.neutral200,
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
  },
  opt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space[2],
    borderRadius: radius.pill,
  },
  optActive: { backgroundColor: color.neutral100, ...shadow.sm },
  label: { fontFamily: font.bodyMedium, fontSize: fontSize.small, color: color.neutral600 },
  labelActive: { color: color.accent700, fontFamily: font.bodyBold },
});
