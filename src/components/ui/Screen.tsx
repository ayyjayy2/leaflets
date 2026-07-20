import { ScrollView, View, ViewStyle, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, space } from '@/theme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  /** extra bottom padding so content clears the tab bar */
  padBottom?: number;
}

/** Cream-ground page wrapper that respects the notch and tab bar. */
export function Screen({ children, scroll = true, contentStyle, padBottom = space[6] }: Props) {
  const insets = useSafeAreaInsets();
  const pad = {
    paddingTop: insets.top + space[4],
    paddingBottom: padBottom + insets.bottom,
    paddingHorizontal: space[5],
  };

  if (!scroll) {
    return <View style={[styles.root, pad, contentStyle]}>{children}</View>;
  }
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[pad, contentStyle]}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.bg },
});
