import { View, StyleSheet, ViewStyle, ImageStyle, StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Leaf } from 'lucide-react-native';
import { color, radius } from '@/theme';

interface Props {
  /** latest journal photo url — the "living thumbnail" */
  photoUrl?: string | null;
  /** per-plant tag color, used to tint the placeholder */
  tint?: string;
  size?: number;
  rounded?: number;
  style?: ViewStyle;
}

/**
 * A plant's living thumbnail. Shows the most recent journal photo when present,
 * otherwise a washed sage gradient with a leaf — matching the design comp.
 */
export function PlantThumb({ photoUrl, tint, size, rounded = radius.md, style }: Props) {
  const dims: ViewStyle = size ? { width: size, height: size } : { width: '100%', height: '100%' };
  const r = { borderRadius: rounded } as ViewStyle;

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={[dims, r, style] as StyleProp<ImageStyle>}
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <View style={[dims, r, styles.placeholder, style]}>
      <LinearGradient
        colors={[color.neutral100, tint ?? color.accent2400]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFill, r]}
      />
      <View style={styles.iconLayer}>
        <Leaf size={Math.min(34, (size ?? 100) * 0.34)} color={color.accent2800} strokeWidth={1.8} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  iconLayer: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
});
