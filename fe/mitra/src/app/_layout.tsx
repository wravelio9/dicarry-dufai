import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet } from 'react-native';

import { Enter } from '@/components/motion';
import { colors } from '@/theme';

// Tombol kembali dari halaman detail selalu punya tujuan, juga saat dibuka langsung.
export const unstable_settings = { anchor: '(tabs)' };

export default function Layout() {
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
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.page },
          animation: Platform.OS === 'android' ? 'slide_from_right' : 'default',
        }}
        // Stack tidak punya animasi di web.
        screenLayout={({ children }) => (Platform.OS === 'web' ? <Enter x={32} style={styles.flex}>{children}</Enter> : <>{children}</>)}
      />
    </>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
