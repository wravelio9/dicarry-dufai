import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme';

/** KeyboardAvoidingView menggeser dua kali di Android: Expo Go melaporkan screenY yang sudah dikurangi keyboard. Tingginya benar. */
function useAndroidKeyboard() {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', (e) => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

type Props = { children: ReactNode; footer: ReactNode; /** Gulir ke bawah saat isi bertambah, untuk percakapan. */ followEnd?: boolean };

/** Halaman tanpa menu bawah: isi bisa digulir, tombol utama menempel di bawah. */
export function Page({ children, footer, followEnd }: Props) {
  const insets = useSafeAreaInsets();
  const keyboard = useAndroidKeyboard();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.page, { paddingTop: insets.top }, keyboard > 0 && { paddingBottom: keyboard }]}>
      <ScrollView
        ref={scroll}
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={followEnd ? () => scroll.current?.scrollToEnd() : undefined}>
        {children}
      </ScrollView>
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
