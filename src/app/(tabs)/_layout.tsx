import { Redirect, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '@/components/ui';
import { useStore } from '@/lib/store';
import { C } from '@/lib/theme';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: 'rgba(247,245,241,0.97)',
        borderTopWidth: 1,
        borderTopColor: '#ECE8E2',
        paddingBottom: insets.bottom,
        paddingHorizontal: 10,
      }}
    >
      {state.routes.map((route, i) => {
        const on = state.index === i;
        const label = descriptors[route.key].options.title ?? route.name;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!on && !e.defaultPrevented) navigateToTab(route.key);
            }}
            style={{ flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Txt w="m" size={13} color={on ? C.ink : C.faint}>
              {label}
            </Txt>
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: on ? C.ink : 'transparent' }} />
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const { data } = useStore();
  if (!data.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Bugün' }} />
      <Tabs.Screen name="goals" options={{ title: 'Hedefler' }} />
      <Tabs.Screen name="stats" options={{ title: 'İstatistik' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
    </Tabs>
  );
}
