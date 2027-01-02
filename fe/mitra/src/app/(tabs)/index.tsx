import { Link, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useRef, useState, type ComponentProps } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Confirm } from '@/components/sheet';
import { fetchHome, setStoreOpen, UserError, type Home } from '@/home/api';
import { OrdersCard } from '@/home/orders-card';
import { ProfitCard } from '@/home/profit-card';
import { clock } from '@/lib/format';
import { quantity } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

// shortcut: polling, ganti ke channel realtime merchant:{id}:orders saat halaman Pesanan dibuat
const REFRESH_MS = 15_000;

type IconName = ComponentProps<typeof Icon>['name'];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = useState<{ home: Home; at: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Toko yang ditanyakan di lembar konfirmasi; null = tertutup. */
  const [asking, setAsking] = useState<Home['merchant'] | null>(null);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const showError = (e: unknown) => {
    console.warn(e);
    setError(e instanceof UserError ? e.message : strings.offline);
  };

  const load = useCallback(async () => {
    // Jawaban lama tidak boleh menimpa status toko yang baru diubah.
    const request = ++latest.current;
    try {
      const home = await fetchHome();
      if (request !== latest.current) return;
      setLoaded({ home, at: Date.now() });
      setError(null);
    } catch (e) {
      if (request === latest.current) showError(e);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]));

  const toggle = async ({ id, is_open }: Home['merchant']) => {
    setBusy(true);
    try {
      await setStoreOpen(id, !is_open);
      await load();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const home = loaded?.home;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      {error && (
        <View accessibilityLiveRegion="assertive" style={styles.error}>
          <Text style={[styles.errorText, styles.flex]}>
            {error}{loaded ? ` ${strings.lastUpdated(clock(loaded.at))}` : ''}
          </Text>
          <Pressable accessibilityRole="button" onPress={load} style={styles.retry}>
            <Text style={styles.retryText}>{strings.retry}</Text>
          </Pressable>
        </View>
      )}
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.green]} />}>
        {!loaded && !error && (
          <View accessible accessibilityLabel={strings.loading} style={styles.skeletons}>
            {[44, 270, 62, 50].map((height) => <View key={height} style={[styles.skeleton, { height }]} />)}
          </View>
        )}

        {home && (
          <>
            <View style={styles.header}>
              <View style={styles.tile}><Icon name="store" size={22} color={colors.clay} /></View>
              <View style={styles.flex}>
                <Text style={styles.hello}>{strings.hello(home.merchant.owner_name)}</Text>
                <Text accessibilityRole="header" numberOfLines={1} style={styles.storeName}>{home.merchant.name}</Text>
              </View>
            </View>

            {home.merchant.is_open && <Enter y={-16}><OrdersCard orders={home.orders} receivedAt={loaded.at} /></Enter>}
            <ProfitCard home={home} busy={busy} onToggle={() => setAsking(home.merchant)} />

            <Link href="/kasir" asChild>
              <Pressable accessibilityRole="button" style={styles.cashier}>
                <View style={styles.tile}><Icon name="printer" color={colors.green} /></View>
                <View style={styles.flex}>
                  <Text style={styles.cashierTitle}>{strings.openCashier}</Text>
                  <Text style={styles.cashierText}>{strings.openCashierHint}</Text>
                </View>
                <Icon name="chevron-right" />
              </Pressable>
            </Link>

            <View style={styles.actions}>
              <Action href="/suara" icon="mic" label={strings.speak} />
              <Action href="/nota" icon="camera" label={strings.scanReceipt} />
            </View>

            {(home.low_stock.length > 0 || home.menus_without_recipe > 0) && (
              <View style={styles.checks}>
                <Text accessibilityRole="header" style={styles.cashierTitle}>{strings.needsCheck}</Text>
                {home.low_stock.map((i) => (
                  <Check key={i.id} icon="triangle-alert" color={colors.danger} href="/stok"
                    label={strings.lowStock(i.name, quantity(i.qty, i.unit))} />
                ))}
                {home.menus_without_recipe > 0 && (
                  <Check icon="receipt-text" color={colors.green} href="/stok" label={strings.noRecipe(home.menus_without_recipe)} />
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
      {asking && (
        <Confirm
          {...(asking.is_open ? strings.confirmClose : strings.confirmOpen)}
          icon="store"
          variant={asking.is_open ? 'danger' : 'primary'}
          onConfirm={() => {
            setAsking(null);
            toggle(asking);
          }}
          onClose={() => setAsking(null)}
        />
      )}
    </View>
  );
}

function Action({ icon, label, href }: { icon: IconName; label: string; href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" style={styles.action}>
        <Icon name={icon} color={colors.card} />
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    </Link>
  );
}

function Check({ icon, color, label, href }: { icon: IconName; color: string; label: string; href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" style={styles.check}>
        <Icon name={icon} color={color} />
        <Text style={[styles.checkText, styles.flex]}>{label}</Text>
        <Icon name="chevron-right" />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.page },
  content: { gap: 18, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tile: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  hello: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  storeName: { fontFamily: fonts.title, fontSize: 18, lineHeight: 23, color: colors.text },
  cashier: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  cashierTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  cashierText: { marginTop: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, backgroundColor: colors.green },
  actionText: { fontFamily: fonts.bold, fontSize: 14, color: colors.card },
  checks: { paddingHorizontal: 17, paddingTop: 16, paddingBottom: 6, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  check: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  checkText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  skeletons: { gap: 18 },
  skeleton: { borderRadius: 16, backgroundColor: colors.cream },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8, marginHorizontal: 16, paddingLeft: 14, borderRadius: 14, backgroundColor: colors.claySoft },
  errorText: { paddingVertical: 8, fontFamily: fonts.regular, fontSize: 13, color: colors.danger },
  retry: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 14 },
  retryText: { fontFamily: fonts.bold, fontSize: 13, color: colors.danger },
});
