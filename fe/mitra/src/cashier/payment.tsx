import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { MenuLine } from '@/components/menu-line';
import { Notice } from '@/components/notice';
import { Page } from '@/components/page';
import { clock, rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import type { Line } from './menus';

const t = strings.cashier;

const METHODS = ['qris', 'gopay', 'cash'] as const;
export type Method = (typeof METHODS)[number];

const LOGOS = { qris: require('../../assets/pay/qris.png'), gopay: require('../../assets/pay/gopay.png') };

function MethodLogo({ method, large }: { method: Method; large?: boolean }) {
  if (method === 'cash') return <Icon name="banknote" size={large ? 72 : 26} color={colors.green} />;
  return <Image source={LOGOS[method]} accessible={false} resizeMode="contain" style={large ? styles.logoLarge : styles.logo} />;
}

type MethodProps = { method: Method; count: number; total: number; onSelect: (method: Method) => void; onBack: () => void; onNext: () => void };

export function MethodView({ method, count, total, onSelect, onBack, onNext }: MethodProps) {
  return (
    <Page
      footer={<>
        <View style={styles.totalRow}>
          <Text style={[styles.count, styles.flex]}>{t.totalItems(count)}</Text>
          <Text style={styles.total}>{rupiah(total)}</Text>
        </View>
        <Button label={t.next} onPress={onNext} />
      </>}>
      <BackHeader title={t.methodTitle} onBack={onBack} />
      <View accessibilityRole="radiogroup" style={styles.methods}>
        {METHODS.map((m) => {
          const checked = m === method;
          return (
            <Pressable
              key={m}
              accessibilityRole="radio"
              accessibilityLabel={`${t.methods[m].name}, ${t.methods[m].hint}`}
              aria-checked={checked}
              onPress={() => onSelect(m)}
              style={({ pressed }) => [styles.method, checked && styles.methodChecked, pressed && styles.pressed]}>
              <View style={styles.logoBox}><MethodLogo method={m} /></View>
              <View style={styles.flex}>
                <Text style={styles.name}>{t.methods[m].name}</Text>
                <Text style={styles.small}>{t.methods[m].hint}</Text>
              </View>
              <View style={[styles.radio, checked && styles.radioChecked]} />
            </Pressable>
          );
        })}
      </View>
    </Page>
  );
}

type PaymentProps = { method: Method; total: number; onChangeMethod: () => void; onPaid: () => void };

export function PaymentView({ method, total, onChangeMethod, onPaid }: PaymentProps) {
  const cash = method === 'cash';
  return (
    <Page
      footer={<>
        <Button variant="secondary" label={t.changeMethod} onPress={onChangeMethod} />
        <Button label={t.paid} onPress={onPaid} />
      </>}>
      <BackHeader title={t.payTitle} onBack={onChangeMethod} />
      <View style={[styles.card, styles.qrCard]}>
        <MethodLogo method={method} large />
        {!cash && <Text style={styles.name}>{t.showBuyer}</Text>}
        {/* Gambar contoh. QR asli harus dibuat BE dari penyedia pembayaran. */}
        {!cash && <Image source={require('../../assets/qris-dummy.png')} accessibilityLabel={t.qrLabel} style={styles.qr} />}
        <Text style={styles.amount}>{rupiah(total)}</Text>
        <Text style={styles.small}>{t.methods[method].payHint}</Text>
      </View>
      <Notice icon="clock" tone="green" text={t.waiting} />
    </Page>
  );
}

type ReceiptProps = { method: Method; lines: Line[]; total: number; paidAt: number; onNew: () => void; onUndo: () => void };

export function ReceiptView({ method, lines, total, paidAt, onNew, onUndo }: ReceiptProps) {
  return (
    <Page
      footer={<>
        <Button label={t.newSale} onPress={onNew} />
        <Button variant="secondary" label={t.undo} onPress={onUndo} />
      </>}>
      <View style={styles.done}>
        <View style={styles.check}><Icon name="check" size={26} color={colors.card} /></View>
        <Text accessibilityRole="header" style={styles.doneTitle}>{t.done}</Text>
        <Text style={styles.small}>{t.paidAt(t.methods[method].name, clock(paidAt))}</Text>
      </View>
      <View style={styles.card}>
        {lines.map((l) => (
          <MenuLine key={l.id} line={l} />
        ))}
        <View style={styles.totalRow}>
          <Text style={[styles.name, styles.flex]}>{t.total}</Text>
          <Text style={styles.total}>{rupiah(total)}</Text>
        </View>
      </View>
      <Notice icon="clock" tone="warm" text={t.savedLocally} />
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  qrCard: { alignItems: 'center', paddingVertical: 18 },
  pressed: { opacity: 0.7 },
  methods: { gap: 8 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 11, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  methodChecked: { borderColor: colors.green },
  logoBox: { width: 54, height: 38, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 42, height: 24 },
  logoLarge: { width: 110, height: 40, marginBottom: 6 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border },
  radioChecked: { borderWidth: 6, borderColor: colors.green },
  count: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  qr: { width: 212, height: 212, marginVertical: 12 },
  amount: { fontFamily: fonts.title, fontSize: 26, lineHeight: 32, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  done: { alignItems: 'center', paddingTop: 28, paddingBottom: 6 },
  check: { width: 54, height: 54, marginBottom: 12, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenDark },
  doneTitle: { fontFamily: fonts.title, fontSize: 22, lineHeight: 28, color: colors.text },
  totalRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  total: { fontFamily: fonts.title, fontSize: 17, color: colors.text },
});
