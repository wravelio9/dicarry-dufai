import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMenus, type Line } from '@/cashier/menus';
import { MethodView, PaymentView, ReceiptView, type Method } from '@/cashier/payment';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { rupiah } from '@/lib/format';
import { sell } from '@/stock/store';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.cashier;

type Step = { name: 'method' } | { name: 'pay' } | { name: 'done'; lines: Line[]; total: number; paidAt: number; undoStock: () => void };

export default function CashierScreen() {
  const insets = useSafeAreaInsets();
  const menus = useMenus();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [step, setStep] = useState<Step>({ name: 'method' });
  const [method, setMethod] = useState<Method>('qris');
  /** Terpisah dari `step`, supaya isinya tetap tampil selagi halaman bayar menutup. */
  const [paying, setPaying] = useState(false);

  const lines: Line[] = menus.filter((m) => cart[m.id] > 0).map((m) => ({ ...m, qty: cart[m.id] }));
  const total = lines.reduce((sum, l) => sum + l.price * l.qty, 0);

  const change = (id: string, by: number) => setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) }));
  const backToCart = () => setPaying(false);
  const undoSale = (undoStock: () => void) => {
    undoStock();
    backToCart();
  };
  const chooseMethod = () => setStep({ name: 'method' });
  const startPay = () => {
    setMethod('qris');
    chooseMethod();
    setPaying(true);
  };
  const newSale = () => {
    setCart({});
    backToCart();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>{strings.tabs.cashier}</Text>
          <Text style={styles.small}>{t.subtitle}</Text>
        </View>

        <View style={styles.grid}>
          {menus.map((m) => {
            const qty = cart[m.id] ?? 0;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="button"
                accessibilityLabel={`${m.name}, ${rupiah(m.price)}${qty ? `, ${t.selected(qty)}` : ''}`}
                onPress={() => change(m.id, 1)}
                style={({ pressed }) => [styles.tile, qty > 0 && styles.tileSelected, pressed && styles.pressed]}>
                <View style={styles.photo}><Icon name={m.icon} size={26} color={colors.clay} /></View>
                <Text numberOfLines={1} style={styles.name}>{m.name}</Text>
                <Text style={styles.small}>{rupiah(m.price)}</Text>
                {qty > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{qty}</Text></View>}
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            onPress={() => Alert.alert(t.otherMenu, strings.featureSoon)}
            style={({ pressed }) => [styles.tile, styles.tileOther, pressed && styles.pressed]}>
            <Icon name="plus" color={colors.green} />
            <Text style={[styles.name, { color: colors.green }]}>{t.otherMenu}</Text>
          </Pressable>
        </View>

        <Enter key={lines.length === 0 ? 'kosong' : 'isi'} y={12}>
          {lines.length === 0 ? (
            <View style={[styles.card, styles.empty]}>
              <Icon name="printer" size={24} color={colors.green} />
              <Text style={styles.emptyTitle}>{t.emptyTitle}</Text>
              <Text style={[styles.small, styles.center]}>{t.emptyHint}</Text>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text accessibilityRole="header" style={[styles.cardTitle, styles.flex]}>{t.current}</Text>
                <Pressable accessibilityRole="button" onPress={() => setCart({})} hitSlop={8} style={styles.clear}>
                  <Text style={styles.clearText}>{t.clear}</Text>
                </Pressable>
              </View>
              {lines.map((l) => (
                <View key={l.id} style={[styles.row, styles.line]}>
                  <View style={styles.flex}>
                    <Text style={styles.name}>{l.name}</Text>
                    <Text style={styles.small}>{rupiah(l.price * l.qty)}</Text>
                  </View>
                  <View style={styles.stepper}>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.remove(l.name)} onPress={() => change(l.id, -1)} style={styles.step}>
                      <Icon name="minus" size={16} color={colors.muted} />
                    </Pressable>
                    <Text accessibilityLiveRegion="polite" style={styles.qty}>{l.qty}</Text>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.add(l.name)} onPress={() => change(l.id, 1)} style={styles.step}>
                      <Icon name="plus" size={16} color={colors.muted} />
                    </Pressable>
                  </View>
                </View>
              ))}
              <View style={[styles.row, styles.totalRow]}>
                <Text style={[styles.totalLabel, styles.flex]}>{t.total}</Text>
                <Text style={styles.total}>{rupiah(total)}</Text>
              </View>
              <Button label={t.pay(rupiah(total))} onPress={startPay} />
            </View>
          )}
        </Enter>
      </ScrollView>

      {/* Modal menutupi menu bawah. Tombol kembali Android: pilih cara -> transaksi, bayar -> pilih cara, selesai -> transaksi baru. */}
      <Modal
        visible={paying}
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={{ method: backToCart, pay: chooseMethod, done: newSale }[step.name]}>
        <Enter key={step.name} x={step.name === 'method' ? 0 : 32} style={styles.flex}>
          {step.name === 'method' && (
            <MethodView
              method={method}
              count={lines.reduce((sum, l) => sum + l.qty, 0)}
              total={total}
              onSelect={setMethod}
              onBack={backToCart}
              onNext={() => setStep({ name: 'pay' })}
            />
          )}
          {step.name === 'pay' && (
            <PaymentView method={method} total={total} onChangeMethod={chooseMethod} onPaid={() => setStep({ name: 'done', lines, total, paidAt: Date.now(), undoStock: sell(lines) })} />
          )}
          {step.name === 'done' && (
            <ReceiptView method={method} lines={step.lines} total={step.total} paidAt={step.paidAt} onNew={newSale} onUndo={() => undoSale(step.undoStock)} />
          )}
        </Enter>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.7 },
  screen: { flex: 1, backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 24 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  // 31%: tiga kolom dengan sisa untuk dua jarak, lalu melebar mengisi baris.
  tile: { flexBasis: '31%', flexGrow: 1, minHeight: 110, padding: 7, borderRadius: 16, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  tileSelected: { borderColor: colors.green },
  tileOther: { gap: 6, backgroundColor: colors.page },
  photo: { width: 52, height: 52, marginBottom: 5, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  badge: { position: 'absolute', top: 5, right: 5, minWidth: 24, minHeight: 24, paddingHorizontal: 5, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenDark },
  badgeText: { fontFamily: fonts.bold, fontSize: 12, color: colors.card },
  card: { padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  empty: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 5 },
  emptyTitle: { marginTop: 4, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  clear: { minHeight: 32, justifyContent: 'center' },
  clearText: { fontFamily: fonts.bold, fontSize: 12, color: colors.danger },
  line: { marginTop: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, backgroundColor: colors.cream },
  step: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 18, textAlign: 'center', fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  totalRow: { marginTop: 12, marginBottom: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  totalLabel: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  total: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30, color: colors.text },
});
