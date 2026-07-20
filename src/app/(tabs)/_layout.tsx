import { Redirect, Tabs } from 'expo-router';
import { View, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sun, Leaf, CalendarDays, Compass, User } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useStore } from '@/data/store';
import { color, space, font } from '@/theme';
import { Text } from '@/components/ui';

const ICONS: Record<string, LucideIcon> = {
  index: Sun,
  plants: Leaf,
  calendar: CalendarDays,
  explore: Compass,
  profile: User,
};
const LABELS: Record<string, string> = {
  index: 'Today',
  plants: 'Plants',
  calendar: 'Calendar',
  explore: 'Explore',
  profile: 'Profile',
};

function TabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space[2]) }]}>
      {state.routes.map((route: any, i: number) => {
        const focused = state.index === i;
        const Icon = ICONS[route.name] ?? Sun;
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={styles.item} accessibilityRole="button" accessibilityState={{ selected: focused }}>
            <Icon size={22} strokeWidth={2.75} color={focused ? color.accent600 : color.neutral500} />
            <Text style={[styles.label, { color: focused ? color.accent700 : color.neutral500 }]}>{LABELS[route.name]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { user } = useStore();
  if (!user) return <Redirect href="/(auth)/sign-in" />;

  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }} tabBar={(p) => <TabBar {...p} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="plants" />
      <Tabs.Screen name="calendar" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: color.surface,
    borderTopWidth: 1,
    borderTopColor: color.divider,
    paddingTop: space[2],
    paddingHorizontal: space[2],
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minWidth: 56 },
  label: { fontFamily: font.bodyMedium, fontSize: 10 },
});
