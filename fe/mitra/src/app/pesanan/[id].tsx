import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { MenuLine } from '@/components/menu-line';
import { Enter } from '@/components/motion';
import { Notice } from '@/components/notice';
import { Pill } from '@/components/pill';
import { clock, countdown, rupiah } from '@/lib/format';
import { moveOrder, orderTotal, secondsLeft, useOrders, type Order } from '@/orders/store';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.orders;
const toList = () => router.dismissTo('/pesanan');

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, now } = useOrders();
  const order = orders.find((o) => o.id === id);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <BackHeader title={order ? t.title(order.code) : strings.tabs.orders} onBack={toList} right={order && <StatusPill order={order} now={now} />} />
      {order && (
        <View style={styles.card}>
          <Text style={styles.buyer}>{order.buyer}</Text>
          {order.lines.map((l) => <MenuLine key={l.id} line={l} />)}
          {order.note && <Text style={styles.note}>{t.note(order.note)}</Text>}
        </View>
      )}
      <Enter key={order?.status} y={12} style={styles.actions}>{order ? <Actions order={order} /> : <Closed />}</Enter>
    </ScrollView>
  );
}

function StatusPill({ order, now }: { order: Order; now: number }) {
  switch (order.status) {
    case 'menunggu':
    case 'menunggu_bayar':
      return <Pill icon="clock" tone="clay" text={t.left(countdown(secondsLeft(order, now)))} />;
    case 'diterima':
      return <Pill icon="check" tone="green" text={t.chips.paid} />;
    case 'diproses':
      return <Pill icon="flame" tone="clay" text={t.chips.cooking} />;
    case 'siap':
      return <Pill icon="check" tone="green" text={t.chips.ready} />;
    default:
      return null;
  }
}

function Actions({ order }: { order: Order }) {
  const total = rupiah(orderTotal(order));
  const paid = order.paidAt !== undefined && (
    <Notice icon="shield-check" tone="green" title={t.paidTitle(total)} text={t.paidAt(clock(order.paidAt))} />
  );
  const finish = (to: 'selesai' | 'tidak_diambil') => {
    moveOrder(order.id, to);
    toList();
  };

  switch (order.status) {
    case 'menunggu':
      return (
        <>
          <Notice icon="wallet" tone="cream" title={t.unpaidTitle(total)} text={t.unpaidText} />
          <Button label={t.confirmOrder} onPress={() => moveOrder(order.id, 'menunggu_bayar')} />
          <Button variant="secondary" label={t.rejectOrder} onPress={() => router.push({ pathname: '/pesanan/[id]/tolak', params: { id: order.id } })} />
          <Text style={styles.hint}>{t.confirmHint}</Text>
        </>
      );
    case 'menunggu_bayar':
      return (
        <>
          <Notice icon="clock" tone="clay" title={t.waitingTitle} text={t.waitingText} />
          <Button variant="secondary" label={t.back} onPress={toList} />
          <Text style={styles.hint}>{t.waitingHint}</Text>
        </>
      );
    case 'diterima':
      return (
        <>
          {paid}
          <Text style={styles.text}>{t.paidHint}</Text>
          <Button label={t.start} onPress={() => moveOrder(order.id, 'diproses')} />
        </>
      );
    case 'diproses':
      return (
        <>
          {paid}
          <Button label={t.ready} onPress={() => moveOrder(order.id, 'siap')} />
        </>
      );
    case 'siap':
      return (
        <>
          {paid}
          <Text style={styles.text}>{t.readyHint(order.code)}</Text>
          <Button label={t.pickedUp} onPress={() => finish('selesai')} />
          <Button variant="secondary" label={t.notPickedUp} onPress={() => finish('tidak_diambil')} />
        </>
      );
    default:
      return <Closed />;
  }
}

function Closed() {
  return (
    <>
      <Notice icon="clock" tone="cream" text={t.closed} />
      <Button variant="secondary" label={t.back} onPress={toList} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14 },
  actions: { gap: 12 },
  card: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  buyer: { marginBottom: 2, fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  note: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8, overflow: 'hidden', fontFamily: fonts.regular, fontSize: 12, color: colors.text, backgroundColor: colors.cream },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  hint: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.muted },
});
