import { useEffect, useState } from 'react';
import { Animated, FlatList, Image, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { easeOut, Press } from '@/components/motion';
import { useTabBarHeight } from '@/components/tab-bar';
import type { Shop } from '@/shops/data';
import { noFilters } from '@/shops/filter';
import { shopImages } from '@/shops/images';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { explore } from './explore';

const t = strings.map;
/** Tinggi lembar saat ringkas, di atas menu bawah. */
export const PEEK = 128;

/** Posisi lembar: 0 terbuka penuh, 1 ringkas. Bisa ditarik dari bagian atasnya. */
function createDrag() {
  const closed = new Animated.Value(1);
  let now = 1;
  let from = 1;
  let travel = 1;
  closed.addListener(({ value }) => { now = value; });
  const settle = (open: boolean) => Animated.timing(closed, { toValue: open ? 0 : 1, ...easeOut(380) }).start();
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderGrant: () => {
      from = now;
      closed.stopAnimation((value) => { from = value; });
    },
    onPanResponderMove: (_, g) => closed.setValue(Math.min(1, Math.max(0, from + g.dy / travel))),
    onPanResponderRelease: (_, g) => {
      const open = Math.abs(g.vy) > 0.4 ? g.vy < 0 : now < 0.5;
      settle(open);
      explore.setList(open);
    },
    onPanResponderTerminate: () => settle(now < 0.5),
  });
  return { closed, settle, panHandlers: pan.panHandlers, setTravel: (px: number) => { travel = Math.max(1, px); } };
}

function Row({ shop }: { shop: Shop }) {
  return (
    <Press onPress={() => explore.openShop(shop.id)} style={styles.row}>
      <View style={styles.thumb}><Image source={shopImages[shop.id]} resizeMode="contain" style={styles.thumbImage} /></View>
      <View style={styles.flex}>
        <Text style={styles.name}>{shop.name}</Text>
        <Text style={styles.detail}>{t.detail(shop.kind, shop.priceFrom)}</Text>
        <Text style={styles.detail}>{shop.open ? t.rating(shop.rating, shop.reviews) : t.closed}</Text>
      </View>
      <Text style={styles.distance}>{strings.meters(shop.distance)}</Text>
    </Press>
  );
}

type Props = { results: Shop[]; current?: Shop; open: boolean; openOnly: boolean; /** Tinggi lembar saat terbuka penuh. */ height: number };

export function ShopSheet({ results, current, open, openOnly, height }: Props) {
  const bottom = useTabBarHeight();
  const [drag] = useState(createDrag);
  const travel = Math.max(0, height - PEEK - bottom);

  useEffect(() => drag.setTravel(travel), [drag, travel]);
  useEffect(() => drag.settle(open), [drag, open]);

  const fade = (from: number, to: number) => drag.closed.interpolate({ inputRange: [0, 0.6, 1], outputRange: [from, 0, to] });
  const hide = (hidden: boolean) => ({
    'aria-hidden': hidden,
    importantForAccessibility: hidden ? 'no-hide-descendants' as const : 'auto' as const,
    pointerEvents: hidden ? 'none' as const : 'auto' as const,
  });

  return (
    <Animated.View style={[styles.sheet, { height, transform: [{ translateY: Animated.multiply(drag.closed, travel) }] }]}>
      <View {...drag.panHandlers} style={styles.top}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>{t.count(results.length, openOnly)}</Text>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={() => explore.setList(!open)} style={styles.toggle}>
            <Text style={styles.toggleText}>{open ? t.hideList : t.showList}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.flex}>
        <Animated.View {...hide(!open)} style={[styles.flex, { opacity: fade(1, 0) }]}>
          <FlatList
            data={results}
            keyExtractor={(s) => s.id}
            renderItem={({ item }) => <Row shop={item} />}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: bottom + 16 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>{t.empty}</Text>
                <Button variant="secondary" label={t.reset} onPress={() => explore.filter(noFilters)} />
              </View>
            }
          />
        </Animated.View>

        <Animated.View {...hide(open)} {...drag.panHandlers} style={[styles.peek, { opacity: fade(0, 1) }]}>
          {current ? (
            <Press onPress={() => explore.openShop(current.id)} style={styles.peekRow}>
              <View style={styles.flex}>
                <Text numberOfLines={1} style={styles.name}>{current.name}</Text>
                <Text numberOfLines={1} style={styles.detail}>{t.detail(current.kind, current.priceFrom)}</Text>
              </View>
              <Text style={styles.distance}>{strings.meters(current.distance)}</Text>
            </Press>
          ) : (
            <Text style={[styles.detail, styles.peekRow]}>{t.empty}</Text>
          )}
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.page, userSelect: 'none', boxShadow: '0 -2px 12px rgba(56, 46, 40, 0.12)' },
  top: { paddingHorizontal: 15, paddingTop: 8 },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#E8DFD1' },
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1, fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  toggle: { minHeight: 44, justifyContent: 'center' },
  toggleText: { fontFamily: fonts.bold, fontSize: 13, color: colors.greenDark },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.border },
  thumb: { width: 62, height: 62, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  thumbImage: { width: 54, height: 60 },
  name: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  detail: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  distance: { fontFamily: fonts.bold, fontSize: 14, color: colors.greenDark, fontVariant: ['tabular-nums'] },
  peek: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 15 },
  peekRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  empty: { gap: 14, paddingVertical: 32 },
  emptyText: { textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.muted },
});
