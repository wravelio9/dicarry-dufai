import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PurchaseRow, usePurchases, type Purchase } from '@/capture/purchase-row';
import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Page } from '@/components/page';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.capture;

// Data dummy, diganti kamera dan `POST /ai-extract` saat BE tersambung.
const SHOP = 'Toko Sembako Pasar Lama';
const LINES = ['Ayam 2 kg 76.000', 'Cabai ... kg 30.000', 'Beras 5 kg 70.000', 'Telur 10 btr 22.000'];
const READ: Purchase[] = [
  { id: 'ayam', name: 'Ayam potong', qty: 2000, cost: 76000 },
  { id: 'cabai', name: 'Cabai', qty: null, cost: 30000 },
  { id: 'beras', name: 'Beras', qty: 5000, cost: 70000 },
  { id: 'telur', name: 'Telur', qty: 10, cost: 22000 },
];

export default function ReceiptScanScreen() {
  const { items, count, ready, setQty, save } = usePurchases(READ);
  const toStock = () => router.dismissTo('/stok');
  return (
    <Page
      footer={
        <>
          <Text style={styles.small}>{t.notSaved}</Text>
          <Button disabled={!ready || count === 0} label={t.saveItems(count)} onPress={() => { save(); toStock(); }} />
          <Button variant="secondary" label={t.manual} onPress={toStock} />
        </>
      }>
      <BackHeader title={t.receiptTitle} onBack={() => router.back()} />
      <View style={styles.card}>
        <Text style={styles.shop}>{SHOP}</Text>
        {LINES.map((l) => <Text key={l} style={styles.line}>{l}</Text>)}
      </View>
      <View style={[styles.card, styles.list]}>
        {items.map((item, n) => (
          <PurchaseRow key={item.id} item={item} doubtful={READ[n].qty === null} hint={t.checkAmount} onChange={(qty) => setQty(item.id, qty)} />
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  list: { paddingVertical: 6 },
  shop: { marginBottom: 2, fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.text },
  line: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: colors.muted },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
});
