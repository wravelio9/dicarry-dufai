import { Link, router } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Enter, listItem } from '@/components/motion';
import { Pill, type Tone } from '@/components/pill';
import { countdown, rupiah } from '@/lib/format';
import { itemsText, moveOrder, orderTotal, secondsLeft, useOrders, type Order, type Status } from '@/orders/store';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.orders;

type SectionKey = keyof typeof t.sections;
type FilterKey = keyof typeof t.filters;

const SECTIONS: { key: SectionKey; status: Status; icon: ComponentProps<typeof Icon>['name']; tone: Tone }[] = [
  { key: 'paid', status: 'diterima', icon: 'shield-check', tone: 'green' },
  { key: 'cooking', status: 'diproses', icon: 'flame', tone: 'clay' },
  { key: 'fresh', status: 'menunggu', icon: 'clock', tone: 'cream' },
  { key: 'unpaid', status: 'menunggu_bayar', icon: 'wallet', tone: 'cream' },
  { key: 'ready', status: 'siap', icon: 'check', tone: 'green' },
];
const FILTERS: (FilterKey | 'all')[] = ['all', 'cooking', 'fresh', 'ready'];
const ICON_TILE = { clay: colors.claySoft, cream: colors.cream, green: colors.greenSoft };

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { orders, now } = useOrders();
  const [filter, setFilter] = useState<FilterKey | 'all'>('all');

  const sections = SECTIONS.map((s) => ({ ...s, orders: orders.filter((o) => o.status === s.status) }));
  const count = (key: FilterKey | 'all') =>
    sections.reduce((n, s) => n + (key === 'all' || s.key === key ? s.orders.length : 0), 0);
  const visible = sections.filter((s) => s.orders.length > 0 && (filter === 'all' || s.key === filter));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <Text accessibilityRole="header" style={styles.title}>{strings.tabs.orders}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filterList}>
        {FILTERS.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === key }}
            onPress={() => setFilter(key)}
            hitSlop={{ top: 4, bottom: 4 }}
            style={[styles.filter, filter === key && styles.filterActive]}>
            <Text style={styles.filterText}>{key === 'all' ? t.all : t.filters[key]} {count(key)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView>
        {/* Ganti filter cukup memakai gerak Enter, bukan gerak tiap kartu. */}
        <LayoutAnimationConfig key={filter} skipEntering skipExiting>
          <Enter y={12} style={styles.content}>
            {visible.length === 0 && <Text style={styles.empty}>{t.empty}</Text>}
            {visible.map((s) => (
              <Animated.View key={s.key} {...listItem} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.sectionIcon, { backgroundColor: ICON_TILE[s.tone] }]}>
                    <Icon name={s.icon} size={16} color={s.tone === 'clay' ? colors.danger : colors.text} />
                  </View>
                  <Text accessibilityRole="header" style={styles.sectionTitle}>{t.sections[s.key]}</Text>
                  <Pill text={t.count(s.orders.length)} tone={s.tone} />
                </View>
                {s.orders.map((o) => <OrderCard key={o.id} order={o} now={now} />)}
              </Animated.View>
            ))}
          </Enter>
        </LayoutAnimationConfig>
      </ScrollView>
    </View>
  );
}

function statusText(o: Order, now: number) {
  if (o.status === 'menunggu' || o.status === 'menunggu_bayar') return strings.timeLeft(countdown(secondsLeft(o, now)));
  if (o.status === 'diproses') return t.minutes(Math.floor((now - o.startedAt!) / 60_000));
  return o.status === 'siap' ? t.waitingPickup : t.paid;
}

function OrderCard({ order: o, now }: { order: Order; now: number }) {
  return (
    <Animated.View {...listItem} style={styles.card}>
      <Link href={{ pathname: '/pesanan/[id]', params: { id: o.id } }} asChild>
        <Pressable accessibilityRole="button" style={styles.summary}>
          <View style={styles.photo}><Icon name={o.lines[0].icon} size={22} color={colors.clay} /></View>
          <View style={styles.flex}>
            <Text numberOfLines={1} style={styles.name}>{o.code}, {o.buyer}</Text>
            <Text numberOfLines={2} style={styles.small}>{itemsText(o)}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.name}>{rupiah(orderTotal(o))}</Text>
            <Text style={styles.small}>{statusText(o, now)}</Text>
          </View>
        </Pressable>
      </Link>
      {o.status === 'menunggu' && (
        <View style={styles.actions}>
          <View style={styles.reject}>
            <Button variant="secondary" label={t.reject} onPress={() => router.push({ pathname: '/pesanan/[id]/tolak', params: { id: o.id } })} />
          </View>
          <View style={styles.confirm}>
            <Button label={t.confirm} onPress={() => moveOrder(o.id, 'menunggu_bayar')} />
          </View>
        </View>
      )}
      {o.status === 'diterima' && <Button label={t.start} onPress={() => moveOrder(o.id, 'diproses')} />}
      {o.status === 'diproses' && <Button label={t.ready} onPress={() => moveOrder(o.id, 'siap')} />}
      {o.status === 'siap' && <Button label={t.pickedUp} onPress={() => moveOrder(o.id, 'selesai')} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.page },
  title: { marginTop: 12, paddingHorizontal: 14, fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  filters: { flexGrow: 0, flexShrink: 0, marginTop: 8 },
  filterList: { gap: 8, paddingHorizontal: 14, paddingVertical: 4 },
  filter: { minHeight: 40, paddingHorizontal: 15, borderRadius: 20, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  filterActive: { borderColor: colors.chipActive, backgroundColor: colors.chipActive },
  filterText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  content: { gap: 18, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 24 },
  empty: { paddingVertical: 48, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
  section: { gap: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  card: { gap: 10, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  summary: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  photo: { width: 42, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  right: { alignItems: 'flex-end' },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text, fontVariant: ['tabular-nums'] },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted, fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', gap: 8 },
  reject: { flex: 4 },
  confirm: { flex: 5 },
});
