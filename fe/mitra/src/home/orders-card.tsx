import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { countdown, rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import type { Order } from './api';

/** `receivedAt`: waktu HP saat data diterima, dasar hitung mundur. */
export function OrdersCard({ orders, receivedAt }: { orders: Order[]; receivedAt: number }) {
  const [now, setNow] = useState(receivedAt);
  const [scroll, setScroll] = useState({ x: 0, view: 1, content: 1 });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const elapsed = Math.max(0, Math.floor((now - receivedAt) / 1000));
  const pending = orders.filter((o) => o.expires_in > elapsed);
  if (pending.length === 0) return null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{pending.length}</Text>
        </View>
        <Text accessibilityRole="header" style={styles.title}>{strings.newOrders(pending.length)}</Text>
        <Link href="/pesanan" style={styles.all}>{strings.seeAll}</Link>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        scrollEventThrottle={16}
        onLayout={(e) => {
          const view = e.nativeEvent.layout.width;
          setScroll((s) => ({ ...s, view }));
        }}
        onContentSizeChange={(content) => setScroll((s) => ({ ...s, content }))}
        onScroll={(e) => {
          const x = e.nativeEvent.contentOffset.x;
          setScroll((s) => ({ ...s, x }));
        }}>
        {pending.map((order) => (
          <Link key={order.id} href="/pesanan" asChild>
            <Pressable accessibilityRole="button" style={styles.order}>
              <View style={styles.row}>
                <View style={styles.thumb}>
                  <Icon name="utensils" color={colors.clay} />
                </View>
                <View style={styles.flex}>
                  <Text numberOfLines={1} style={styles.name}>{order.code}, {order.buyer_name}</Text>
                  <Text numberOfLines={1} style={styles.items}>{order.items}</Text>
                </View>
              </View>
              <View style={styles.footer}>
                <Text style={styles.total}>{rupiah(order.total)}</Text>
                <View style={styles.chip}>
                  <Icon name="clock" size={14} color={colors.danger} />
                  <Text style={styles.chipText}>{strings.timeLeft(countdown(order.expires_in - elapsed))}</Text>
                </View>
              </View>
            </Pressable>
          </Link>
        ))}
      </ScrollView>

      {scroll.content > scroll.view && (
        <View style={styles.track}>
          <View
            style={[styles.thumbBar, {
              width: `${(scroll.view / scroll.content) * 100}%`,
              left: `${(Math.min(Math.max(scroll.x, 0), scroll.content - scroll.view) / scroll.content) * 100}%`,
            }]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: 18, paddingVertical: 14, backgroundColor: colors.claySoft, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  badge: { minWidth: 30, minHeight: 30, paddingHorizontal: 4, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.clay },
  badgeText: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  all: { paddingVertical: 14, paddingLeft: 8, fontFamily: fonts.semibold, fontSize: 13, color: colors.green },
  list: { gap: 10, paddingHorizontal: 14, paddingTop: 4 },
  order: { width: 226, minHeight: 116, padding: 12, borderRadius: 14, justifyContent: 'space-between', gap: 12, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 42, height: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  items: { marginTop: 2, fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 4 },
  total: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, fontVariant: ['tabular-nums'] },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.claySoft },
  chipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.danger, fontVariant: ['tabular-nums'] },
  track: { height: 4, marginTop: 12, marginHorizontal: 14 },
  thumbBar: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: colors.clay },
});
