import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { easeOut } from '@/components/motion';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: ComponentProps<typeof Icon>['name'] }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'house' },
  { name: 'kasir', title: strings.tabs.cashier, icon: 'printer' },
  { name: 'pesanan', title: strings.tabs.orders, icon: 'receipt-text' },
  { name: 'stok', title: strings.tabs.stock, icon: 'box' },
  { name: 'laporan', title: strings.tabs.report, icon: 'chart-no-axes-column' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        transitionSpec: { animation: 'timing', config: easeOut() },
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.label,
        tabBarLabelPosition: 'below-icon',
        tabBarIconStyle: styles.iconSlot,
        tabBarStyle: [styles.bar, { height: 68 + insets.bottom }],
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
