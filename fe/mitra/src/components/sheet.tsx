import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { Button } from './button';
import { Icon } from './icon';
import { easeOut } from './motion';

type Props = {
  title: string;
  icon?: ReactNode;
  /** `dismiss` menurunkan lembar dulu, baru menjalankan aksinya. */
  children: (dismiss: (then: () => void) => void) => ReactNode;
  onClose: () => void;
};

/** Lembar dari bawah layar. */
export function Sheet({ title, icon, children, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(0);
  const [closing, setClosing] = useState(false);

  // Menunggu tinggi lembar diketahui supaya mulai tepat dari bawah layar.
  useEffect(() => {
    if (height > 0) Animated.timing(progress, { toValue: 1, ...easeOut() }).start();
  }, [progress, height]);
  const dismiss = (then: () => void) => {
    // Ketukan kedua selagi menutup tidak boleh mengulang aksi.
    if (closing) return;
    setClosing(true);
    Animated.timing(progress, { toValue: 0, ...easeOut() }).start(then);
  };
  const close = () => dismiss(onClose);

  return (
    <Modal transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <Animated.View style={[styles.backdrop, { opacity: progress }]} />
      <Pressable accessibilityLabel={strings.cancel} onPress={close} style={styles.outside} />
      <Animated.View
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + 16, opacity: height > 0 ? 1 : 0 },
          { transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] },
        ]}>
        {icon}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {children(dismiss)}
        <Button variant="secondary" label={strings.cancel} onPress={close} />
      </Animated.View>
    </Modal>
  );
}

type ConfirmProps = {
  title: string;
  text: string;
  action: string;
  icon: ComponentProps<typeof Icon>['name'];
  variant?: 'danger' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
};

export function Confirm({ title, text, action, icon, variant = 'danger', onConfirm, onClose }: ConfirmProps) {
  const danger = variant === 'danger';
  return (
    <Sheet
      title={title}
      icon={<View style={[styles.tile, !danger && styles.tilePrimary]}><Icon name={icon} color={danger ? colors.danger : colors.green} /></View>}
      onClose={onClose}>
      {(dismiss) => (
        <>
          <Text style={styles.text}>{text}</Text>
          <Button variant={variant} label={action} onPress={() => dismiss(onConfirm)} />
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tile: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.claySoft },
  tilePrimary: { backgroundColor: colors.greenSoft },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(56, 46, 40, 0.45)' },
  outside: { flex: 1 },
  sheet: { gap: 12, paddingHorizontal: 18, paddingTop: 20, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: colors.card },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
});
