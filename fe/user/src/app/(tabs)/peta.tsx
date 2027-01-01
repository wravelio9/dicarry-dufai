import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { BackHandler, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Press } from '@/components/motion';
import { useTabBarHeight } from '@/components/tab-bar';
import { rupiah } from '@/lib/format';
import { ChoiceSheet } from '@/map/choice-sheet';
import { explore, useExplore } from '@/map/explore';
import { MapView } from '@/map/map-view';
import { PEEK, ShopSheet } from '@/map/shop-sheet';
import { shops, type ShopKind } from '@/shops/data';
import { filterShops } from '@/shops/filter';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.map;
const PRICES = [{ label: t.all, value: null }, ...[5000, 10000, 15000].map((n) => ({ label: t.priceUpTo(n), value: n }))];
const KINDS = [{ label: t.all, value: null }, ...(['Keliling', 'Booth', 'Warung'] satisfies ShopKind[]).map((k) => ({ label: k, value: k }))];

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Press aria-selected={active} hitSlop={4} onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={styles.chipText}>{label}</Text>
    </Press>
  );
}

export default function Peta() {
  const insets = useSafeAreaInsets();
  const bottom = useTabBarHeight();
  const window = useWindowDimensions();
  const { filters, selected, listOpen } = useExplore();
  const [size, setSize] = useState({ screen: window.height, tools: insets.top + 124 });
  const [choosing, setChoosing] = useState<'price' | 'kind' | null>(null);
  const results = useMemo(() => filterShops(shops, filters), [filters]);

  // Tombol kembali Android menutup daftar dulu.
  useFocusEffect(useCallback(() => {
    if (!listOpen) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => { explore.setList(false); return true; });
    return () => back.remove();
  }, [listOpen]));

  return (
    <View style={styles.page} onLayout={(e) => { const { height } = e.nativeEvent.layout; setSize((s) => ({ ...s, screen: height })); }}>
      <MapView results={results} selected={selected} controlsBottom={bottom + PEEK + 14} />
      <View pointerEvents="none" style={[styles.fade, { height: insets.top + 48 }]} />

      <View pointerEvents="box-none" style={[styles.tools, { paddingTop: insets.top + 12 }]} onLayout={(e) => { const { height } = e.nativeEvent.layout; setSize((s) => ({ ...s, tools: height })); }}>
        <View style={styles.search}>
          <Icon name="search" />
          <TextInput
            accessibilityLabel={t.search}
            placeholder={t.search}
            placeholderTextColor={colors.muted}
            value={filters.query}
            onChangeText={(query) => explore.filter({ query })}
            onFocus={() => explore.setList(true)}
            onSubmitEditing={Keyboard.dismiss}
            returnKeyType="search"
            autoCorrect={false}
            style={styles.input}
          />
          {filters.query !== '' && (
            <Pressable accessibilityRole="button" accessibilityLabel={t.clearSearch} onPress={() => explore.filter({ query: '' })} style={styles.clear}>
              <Icon name="x" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.chipScroll} contentContainerStyle={styles.chips}>
          <FilterChip label={t.open} active={filters.openOnly} onPress={() => explore.filter({ openOnly: !filters.openOnly })} />
          <FilterChip label={t.near} active={filters.near} onPress={() => explore.filter({ near: !filters.near })} />
          <FilterChip label={filters.maxPrice === null ? t.price : `≤ ${rupiah(filters.maxPrice)}`} active={filters.maxPrice !== null} onPress={() => setChoosing('price')} />
          <FilterChip label={filters.kind ?? t.filter} active={filters.kind !== null} onPress={() => setChoosing('kind')} />
        </ScrollView>
      </View>

      <ShopSheet
        results={results}
        current={results.find((s) => s.id === selected?.id) ?? results[0]}
        open={listOpen}
        openOnly={filters.openOnly}
        height={size.screen - size.tools}
      />

      {choosing === 'price' && <ChoiceSheet title={t.priceTitle} options={PRICES} value={filters.maxPrice} onChange={(maxPrice) => explore.filter({ maxPrice })} onClose={() => setChoosing(null)} />}
      {choosing === 'kind' && <ChoiceSheet<ShopKind | null> title={t.kindTitle} options={KINDS} value={filters.kind} onChange={(kind) => explore.filter({ kind })} onClose={() => setChoosing(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: colors.page },
  fade: { position: 'absolute', top: 0, left: 0, right: 0, backgroundImage: 'linear-gradient(to bottom, rgba(253, 251, 247, 0.92), rgba(253, 251, 247, 0))' },
  tools: { position: 'absolute', top: 0, left: 0, right: 0, gap: 10, paddingBottom: 12 },
  search: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 15, paddingLeft: 16, borderRadius: 14, backgroundColor: colors.card, boxShadow: '0 2px 10px rgba(56, 46, 40, 0.14)' },
  input: { flex: 1, outlineWidth: 0, minHeight: 48, paddingVertical: 0, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  chipScroll: { flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: 15, paddingBottom: 4 },
  chip: { minHeight: 40, paddingHorizontal: 15, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, boxShadow: '0 2px 6px rgba(56, 46, 40, 0.10)' },
  chipActive: { backgroundColor: colors.chipActive },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
});
