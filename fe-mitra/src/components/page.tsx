import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme';

/** Halaman tanpa menu bawah: isi bisa digulir, tombol utama menempel di bawah. */
export function Page({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const insets = useSafeAreaInsets();
  // Android sudah mengecilkan layar saat keyboard terbuka; padding akan menggesernya dua kali.
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>{footer}</View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14, paddingBottom: 16 },
  footer: { gap: 8, paddingHorizontal: 14, paddingTop: 8 },
});
