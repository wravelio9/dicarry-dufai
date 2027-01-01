import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { Button } from './button';
import { Icon } from './icon';

/** Lembar dari bawah layar. */
export function Sheet({ title, icon, children, onClose }: { title: string; icon?: ReactNode; children: ReactNode; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable accessibilityLabel={strings.cancel} onPress={onClose} style={styles.backdrop} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        {icon}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {children}
        <Button variant="secondary" label={strings.cancel} onPress={onClose} />
      </View>
    </Modal>
  );
}

type ConfirmProps = { title: string; text: string; action: string; onConfirm: () => void; onClose: () => void };

export function ConfirmDelete({ title, text, action, onConfirm, onClose }: ConfirmProps) {
  return (
    <Sheet title={title} icon={<View style={styles.tile}><Icon name="trash-2" color={colors.danger} /></View>} onClose={onClose}>
      <Text style={styles.text}>{text}</Text>
      <Button variant="danger" label={action} onPress={onConfirm} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tile: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.claySoft },
  backdrop: { flex: 1, backgroundColor: 'rgba(56, 46, 40, 0.45)' },
  sheet: { gap: 12, marginTop: -20, paddingHorizontal: 18, paddingTop: 20, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: colors.card },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
});
