import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Screen, Heading, Text } from '@/components/ui';
import { color, space, radius } from '@/theme';

export function ComingSoon({ title, blurb, Icon }: { title: string; blurb: string; Icon: LucideIcon }) {
  return (
    <Screen contentStyle={{ flexGrow: 1 }}>
      <Heading variant="h1">{title}</Heading>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[4], paddingVertical: space[12] }}>
        <View style={{ width: 88, height: 88, borderRadius: radius.pill, backgroundColor: color.accent2100, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={40} color={color.accent2600} strokeWidth={2.75} />
        </View>
        <Heading variant="h3" style={{ textAlign: 'center' }}>
          Coming soon
        </Heading>
        <Text variant="bodyMuted" style={{ textAlign: 'center', maxWidth: 300 }}>
          {blurb}
        </Text>
      </View>
    </Screen>
  );
}
