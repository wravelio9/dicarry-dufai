import { Image, StyleSheet, Text, View } from 'react-native';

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

export function PaymentView({ total, onEdit, onPaid }: { total: number; onEdit: () => void; onPaid: () => void }) {
  return (
    <Page
      footer={<>
        <Button variant="secondary" label={t.edit} onPress={onEdit} />
        <Button label={t.paid} onPress={onPaid} />
      </>}>
      <BackHeader title={t.payTitle} onBack={onEdit} />
      <View style={[styles.card, styles.qrCard]}>
        <Text style={styles.qris}>{t.qris}</Text>
        <Text style={styles.name}>{t.showBuyer}</Text>
        {/* Gambar contoh. QRIS asli harus dibuat BE dari penyedia pembayaran. */}
        <Image source={require('../../assets/qris-dummy.png')} accessibilityLabel={t.qrLabel} style={styles.qr} />
        <Text style={styles.amount}>{rupiah(total)}</Text>
        <Text style={styles.small}>{t.qrisHint}</Text>
      </View>
      <Notice icon="clock" tone="green" text={t.waiting} />
    </Page>
  );
}

type ReceiptProps = { lines: Line[]; total: number; paidAt: number; onNew: () => void; onUndo: () => void };

export function ReceiptView({ lines, total, paidAt, onNew, onUndo }: ReceiptProps) {
  return (
    <Page
      footer={<>
        <Button label={t.newSale} onPress={onNew} />
        <Button variant="secondary" label={t.undo} onPress={onUndo} />
      </>}>
      <View style={styles.done}>
        <View style={styles.check}><Icon name="check" size={26} color={colors.card} /></View>
        <Text accessibilityRole="header" style={styles.doneTitle}>{t.done}</Text>
        <Text style={styles.small}>{t.paidAt(clock(paidAt))}</Text>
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
  qris: { fontFamily: fonts.title, fontSize: 28, lineHeight: 36, letterSpacing: 2, color: colors.text },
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
