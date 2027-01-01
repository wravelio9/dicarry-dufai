import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PurchaseRow, usePurchases, type Purchase } from '@/capture/purchase-row';
import { useMenus } from '@/cashier/menus';
import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { rupiah } from '@/lib/format';
import { sell } from '@/stock/store';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.capture;

// Data dummy, diganti rekaman dan `POST /ai-extract` saat BE tersambung.
const SAID = 'Laku 5 ayam geprek, beli cabai 30 ribu';
const SALE = { id: 'ayam-geprek', qty: 5 };
const READ: Purchase[] = [{ id: 'cabai', name: 'Cabai', qty: null, cost: 30000 }];

export default function VoiceScreen() {
  const menu = useMenus().find((m) => m.id === SALE.id)!;
  const { items, count, ready, setQty, reset, save } = usePurchases(READ);
  const [noMic, setNoMic] = useState(false);

  const saveAll = () => {
    sell([SALE]);
    save();
    router.dismissTo('/stok');
  };
  const again = () => {
    reset();
    setNoMic(true);
  };

  return (
    <Page
      footer={
        <>
          <Text accessibilityLiveRegion="polite" style={styles.small}>{noMic ? t.noRecording : t.recordingDeleted}</Text>
          <Button disabled={!ready} label={t.saveNotes(1 + count)} onPress={saveAll} />
          <Button variant="secondary" label={t.again} onPress={again} />
        </>
      }>
      <BackHeader title={t.voiceTitle} onBack={() => router.back()} />
      <View style={styles.said}>
        <View style={styles.row}>
          <Icon name="mic" size={18} color={colors.bar} />
          <Text style={styles.saidLabel}>{t.youSaid}</Text>
        </View>
        <Text style={styles.saidText}>{SAID}</Text>
      </View>
      <View style={styles.card}>
        <View style={[styles.row, styles.sale]}>
          <View style={styles.flex}>
            <Text style={styles.name}>{t.sale(menu.name)}</Text>
            <Text style={styles.small}>{SALE.qty} {menu.unit}</Text>
          </View>
          <Text style={styles.name}>{rupiah(menu.price * SALE.qty)}</Text>
        </View>
        {items.map((item) => (
          <PurchaseRow key={item.id} item={item} doubtful title={t.purchase(item.name)} hint={t.fillWeight} onChange={(qty) => setQty(item.id, qty)} />
        ))}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  said: { gap: 6, padding: 16, borderRadius: 18, backgroundColor: colors.green },
  saidLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.card },
  saidText: { fontFamily: fonts.title, fontSize: 17, lineHeight: 23, color: colors.card },
  card: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  sale: { minHeight: 62, borderBottomWidth: 1, borderBottomColor: colors.border },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
});
