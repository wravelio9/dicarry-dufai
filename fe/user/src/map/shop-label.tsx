import { memo, useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { easeOut } from '@/components/motion';
import type { Shop } from '@/shops/data';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { explore } from './explore';
import { place } from './world';

const WIDTH = 240;

type Props = { shop: Shop; shown: boolean; active: boolean; /** Peta diperkecil: cukup namanya, supaya label tidak bertumpuk. */ compact: boolean; /** Melawan skala peta, supaya tulisan tetap terbaca. */ counterScale: Animated.AnimatedInterpolation<number> };

export const ShopLabel = memo(function ShopLabel({ shop, shown, active, compact, counterScale }: Props) {
  const [progress] = useState(() => new Animated.Value(shown ? 1 : 0));
  useEffect(() => {
    Animated.timing(progress, { toValue: shown ? 1 : 0, ...easeOut() }).start();
  }, [progress, shown]);
  const { x, y } = place(shop.lot);

  return (
    <Animated.View
      pointerEvents={shown ? 'box-none' : 'none'}
      aria-hidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}
      style={[styles.anchor, { left: x - WIDTH / 2, top: y + 20, opacity: progress, transform: [{ scale: Animated.multiply(counterScale, progress) }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${shop.name}, ${strings.meters(shop.distance)}${shop.open ? '' : `, ${strings.map.closed}`}`}
        aria-selected={active}
        disabled={!shown}
        hitSlop={9}
        onPress={() => explore.openShop(shop.id)}
        style={({ pressed }) => [styles.label, active && styles.active, pressed && styles.pressed]}>
        <View style={[styles.dot, !shop.open && styles.dotClosed, active && styles.dotActive]} />
        <Text style={[styles.name, active && styles.textActive]}>{shop.name}</Text>
        {!compact && <Text style={[styles.distance, active && styles.textActive]}>{shop.open ? strings.meters(shop.distance) : strings.map.closed}</Text>}
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  anchor: { position: 'absolute', width: WIDTH, alignItems: 'center' },
  label: { minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 15, backgroundColor: colors.card, boxShadow: '0 2px 6px rgba(56, 46, 40, 0.16)' },
  active: { backgroundColor: colors.green },
  pressed: { opacity: 0.75 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.greenDark },
  dotClosed: { backgroundColor: colors.danger },
  dotActive: { backgroundColor: colors.card },
  name: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  distance: { fontFamily: fonts.regular, fontSize: 12.5, color: colors.muted },
  textActive: { color: colors.card },
});
