import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { easeOut } from '@/components/motion';
import { useTabBarHeight } from '@/components/tab-bar';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: ComponentProps<typeof Icon>['name'] }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'house' },
  { name: 'peta', title: strings.tabs.map, icon: 'map' },
  { name: 'pesanan', title: strings.tabs.orders, icon: 'receipt-text' },
  { name: 'favorit', title: strings.tabs.favorites, icon: 'heart' },
  { name: 'akun', title: strings.tabs.account, icon: 'user-round' },
];

export default function TabsLayout() {
  const height = useTabBarHeight();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        transitionSpec: { animation: 'timing', config: easeOut() },
        sceneStyle: { backgroundColor: colors.page },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.label,
        tabBarLabelPosition: 'below-icon',
        tabBarIconStyle: styles.iconSlot,
        // Papan ketik tidak boleh mengangkat menu ke atas daftar.
        tabBarHideOnKeyboard: true,
        tabBarStyle: [styles.bar, { height }],
      }}>
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused, color }) => (
              <View style={[styles.icon, focused && styles.iconActive]}>
                <Icon name={icon} color={color} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    paddingTop: 6,
    borderTopWidth: 0,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: colors.card,
    boxShadow: '0 -2px 8px rgba(56, 46, 40, 0.08)',
  },
  label: { fontFamily: fonts.semibold, fontSize: 12, marginTop: 4 },
  iconSlot: { width: 48, height: 28 },
  icon: { width: 48, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconActive: { backgroundColor: colors.tabActive },
});
