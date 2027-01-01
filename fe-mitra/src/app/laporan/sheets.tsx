import { router } from 'expo-router';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Page } from '@/components/page';
import { rupiah } from '@/lib/format';
import { DAYS } from '@/report/data';
import { setSheets, useSheets } from '@/report/sheets';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.sheets;
const rows = DAYS.slice(-4).reverse().map((d) => ({
  date: `${Number(d.day.slice(8))} ${strings.months[Number(d.day.slice(5, 7)) - 1].slice(0, 3)}`,
  revenue: rupiah(d.revenue).slice(2),
  profit: rupiah(d.profit).replace('Rp', ''),
}));

export default function SheetsScreen() {
  const sheets = useSheets();
  const { connected } = sheets;
  return (
    <Page
      footer={connected ? (
        <>
          <Button label={t.ask} onPress={() => router.push('/laporan/tanya')} />
          <Button variant="secondary" label={t.disconnect} onPress={() => setSheets({ connected: false })} />
        </>
      ) : <Button label={t.connect} onPress={() => setSheets({ connected: true })} />}>
      <BackHeader title={t.title} onBack={() => router.dismissTo('/laporan')} />
      <View accessibilityLiveRegion="polite" style={[styles.status, !connected && styles.statusOff]}>
        <View style={styles.tile}><Icon name="table-2" color={colors.green} /></View>
        <View style={styles.flex}>
          <Text style={styles.name}>{connected ? t.connected : t.notConnected}</Text>
          <Text style={styles.small}>{connected ? t.sent(sheets.file, sheets.sentAt) : t.notConnectedHint}</Text>
        </View>
      </View>

      {connected && (
        <Enter y={12} style={styles.content}>
          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.name}>{t.latest}</Text>
            <View style={[styles.row, styles.head]}>
              <Text style={[styles.name, styles.flex]}>{t.date}</Text>
              <Text style={[styles.name, styles.number]}>{t.revenue}</Text>
              <Text style={[styles.name, styles.number]}>{t.profit}</Text>
            </View>
            {rows.map((r) => (
              <View key={r.date} accessible style={[styles.row, styles.divider]}>
                <Text style={[styles.cell, styles.flex]}>{r.date}</Text>
                <Text style={[styles.cell, styles.number]}>{r.revenue}</Text>
                <Text style={[styles.cell, styles.number]}>{r.profit}</Text>
              </View>
            ))}
          </View>
          <View style={styles.card}>
            {(['autoSend', 'tidy'] as const).map((key) => (
              <View key={key} style={styles.option}>
                <View style={styles.flex}>
                  <Text style={styles.name}>{t.options[key].name}</Text>
                  <Text style={styles.small}>{t.options[key].hint}</Text>
                </View>
                <Switch
                  accessibilityLabel={t.options[key].name}
                  value={sheets[key]}
                  onValueChange={(value) => setSheets({ [key]: value })}
                  trackColor={{ true: colors.green, false: colors.border }}
                  thumbColor={colors.card}
                  {...{ activeThumbColor: colors.card }}
                />
              </View>
            ))}
          </View>
        </Enter>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: 12 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.greenSoft },
  statusOff: { backgroundColor: colors.cream },
  tile: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  card: { padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  row: { minHeight: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 },
  head: { marginTop: 10, backgroundColor: colors.greenSoft },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  cell: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, fontVariant: ['tabular-nums'] },
  number: { width: 92, textAlign: 'right' },
  option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
});
