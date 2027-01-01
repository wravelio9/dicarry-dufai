import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const TABS: { name: string; title: string; icon: ComponentProps<typeof Icon>['name'] }[] = [
  { name: 'index', title: strings.tabs.home, icon: 'house' },
  { name: 'kasir', title: strings.tabs.cashier, icon: 'printer' },
  { name: 'pesanan', title: strings.tabs.orders, icon: 'receipt-text' },
  { name: 'stok', title: strings.tabs.stock, icon: 'box' },
  { name: 'laporan', title: strings.tabs.report, icon: 'chart-no-axes-column' },
];

export default function Layout() {
  const insets = useSafeAreaInsets();
  const [loaded, error] = useFonts({
    BricolageGrotesque_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });
  // Jika font gagal dimuat, lanjut dengan font sistem.
  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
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
    </>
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
