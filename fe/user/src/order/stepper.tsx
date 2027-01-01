import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '@/components/icon';
import { easeOut } from '@/components/motion';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const BUTTON = 44;
const OPEN = 112;

type Props = { name: string; qty: number; onChange: (by: number) => void };

/** Tombol tambah yang melebar menjadi - jumlah + setelah ada isinya. */
export function Stepper({ name, qty, onChange }: Props) {
  const [open] = useState(() => new Animated.Value(qty > 0 ? 1 : 0));
  const [shown, setShown] = useState(qty);
  // Angka terakhir tetap terlihat selagi tombolnya menyempit.
  if (qty > 0 && shown !== qty) setShown(qty);
  const some = qty > 0;

  useEffect(() => {
    // Lebar tidak bisa digerakkan native driver.
    Animated.timing(open, { toValue: some ? 1 : 0, ...easeOut(), useNativeDriver: false }).start();
  }, [open, some]);

  return (
    <Animated.View style={[styles.box, { width: open.interpolate({ inputRange: [0, 1], outputRange: [BUTTON, OPEN] }) }]}>
      <Animated.View
        aria-hidden={!some}
        importantForAccessibility={some ? 'auto' : 'no-hide-descendants'}
        pointerEvents={some ? 'auto' : 'none'}
        style={[styles.less, { opacity: open }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={strings.shop.less(name)} disabled={!some} onPress={() => onChange(-1)} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Icon name="minus" size={18} color={colors.green} />
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.qty}>{shown}</Text>
      </Animated.View>
      <Pressable accessibilityRole="button" accessibilityLabel={strings.shop.more(name)} onPress={() => onChange(1)} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Icon name="plus" size={18} color={colors.green} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { height: BUTTON, flexDirection: 'row', justifyContent: 'flex-end', borderRadius: 12, overflow: 'hidden', backgroundColor: colors.cream },
  less: { position: 'absolute', right: BUTTON, width: OPEN - BUTTON, flexDirection: 'row', alignItems: 'center' },
  button: { width: BUTTON, height: BUTTON, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
  qty: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 15, color: colors.text, fontVariant: ['tabular-nums'] },
});
