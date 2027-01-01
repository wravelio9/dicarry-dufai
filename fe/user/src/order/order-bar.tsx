import { useEffect, useState } from 'react';
import { Alert, Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { easeOut } from '@/components/motion';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.shop;
export const ORDER_BAR = 76;

/** Ringkasan pesanan yang naik dari bawah setelah ada menu dipilih. */
export function OrderBar({ count, total }: { count: number; total: number }) {
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState({ count, total });
  // Isi terakhir tetap terlihat selagi batangnya turun.
  if (count > 0 && (shown.count !== count || shown.total !== total)) setShown({ count, total });
  const some = count > 0;
  const height = ORDER_BAR + insets.bottom;

  useEffect(() => {
    Animated.timing(progress, { toValue: some ? 1 : 0, ...easeOut(320) }).start();
  }, [progress, some]);

  return (
    <Animated.View
      aria-hidden={!some}
      importantForAccessibility={some ? 'auto' : 'no-hide-descendants'}
      pointerEvents={some ? 'auto' : 'none'}
      style={[styles.bar, { minHeight: height, paddingBottom: insets.bottom + 12, opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) }] }]}>
      <View style={styles.sum}>
        <Text style={styles.count}>{t.items(shown.count)}</Text>
        <Text style={styles.total}>{rupiah(shown.total)}</Text>
      </View>
      <View style={styles.action}>
        <Button label={t.order} disabled={!some} onPress={() => Alert.alert(t.order, strings.featureSoon)} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 15, paddingTop: 12, backgroundColor: colors.page, boxShadow: '0 -2px 10px rgba(56, 46, 40, 0.10)' },
  sum: { flex: 4 },
  action: { flex: 5 },
  count: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  total: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text, fontVariant: ['tabular-nums'] },
});
