import { View, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { color, radius, space, font, fontSize } from '@/theme';
import { Text } from './Text';

interface Props extends TextInputProps {
  label?: string;
  error?: string | null;
}

export function Field({ label, error, style, ...props }: Props) {
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={color.neutral500}
        style={[styles.input, !!error && styles.inputError, style]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space[2] },
  label: { fontFamily: font.bodyMedium, fontSize: fontSize.small, color: color.neutral800 },
  input: {
    backgroundColor: color.neutral100,
    borderWidth: 1,
    borderColor: color.divider,
    borderRadius: radius.pill,
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    fontFamily: font.body,
    fontSize: fontSize.body,
    color: color.text,
  },
  inputError: { borderColor: color.accent500 },
  error: { fontFamily: font.body, fontSize: fontSize.small, color: color.accent700 },
});
