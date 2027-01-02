import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { bottomPanel, listItem } from '@/components/motion';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { rupiah } from '@/lib/format';
import { stockAfter, type Ingredient, type Mode } from '@/stock/movement';
import { DeleteButton, DeleteSheet, TONE, UnitIcon } from '@/stock/parts';
import { moveStock, useIngredients } from '@/stock/store';
import { number, quantity, UNITS } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.stock;
const MODES: Mode[] = ['buy', 'waste', 'count'];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'back'];
const MAX_DIGITS = 6;
const toList = () => router.dismissTo('/stok');

export default function StockFormScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ingredient = useIngredients().find((i) => i.id === id);
  if (!ingredient) {
    return (
      <Page footer={<Button label={t.back} onPress={toList} />}>
        <BackHeader title={strings.tabs.stock} onBack={toList} />
        <Text style={styles.text}>{t.notFound}</Text>
      </Page>
    );
  }
  return <StockForm ingredient={ingredient} />;
}

function StockForm({ ingredient: i }: { ingredient: Ingredient }) {
  const unit = UNITS[i.unit];
  const [mode, setMode] = useState<Mode>('buy');
  const [input, setInput] = useState(unit.initial.input);
  /** Selalu dalam satuan dasar. */
  const [qty, setQty] = useState(unit.initial.qty);
  /** null = keypad tertutup; '' = baru dibuka, angka lama masih tampil. */
  const [typed, setTyped] = useState<string | null>(null);
  /** null = belum diisi, memakai perkiraan dari biaya rata-rata. */
  const [price, setPrice] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { label, factor, step } = unit.inputs[input];
  const cost = price ?? Math.round(qty * i.avgCost);
  const after = stockAfter(i.stock, mode, qty);
  const error = mode === 'waste' && after < 0 ? t.tooMuch : null;
  const canSave = !error && (qty > 0 || mode === 'count') && (mode !== 'buy' || cost > 0);

  const change = (next: number) => {
    setTyped(typed === null ? null : '');
    setQty(Math.max(0, next));
  };
  const changeMode = (next: Mode) => {
    setMode(next);
    setTyped(null);
    setInput(next === 'count' ? 0 : unit.initial.input);
    setQty(next === 'count' ? Math.max(0, i.stock) : unit.initial.qty);
  };
  const changeInput = (next: 0 | 1) => {
    setInput(next);
    setTyped(typed === null ? null : '');
    // Papan selalu utuh, jadi 10 butir menjadi 1 papan.
    if (i.unit === 'pcs' && next === 1) setQty(Math.max(1, Math.round(qty / 30)) * 30);
  };
  const press = (key: string) => {
    const current = typed ?? '';
    const next = key === 'back' ? current.slice(0, -1) : (current + key).replace(/^0+(?=\d)/, '');
    if (next.length > MAX_DIGITS) return;
    setTyped(next);
    setQty(Number(next) * factor);
  };
  const save = () => {
    moveStock(i.id, mode, qty, cost);
    toList();
  };

  return (
    <>
      <Page
        footer={
          <>
            {typed !== null && (
              <Animated.View {...bottomPanel} style={styles.keypad}>
                {KEYS.map((key) => (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={key === 'back' ? t.erase : key}
                    onPress={() => press(key)}
                    style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
                    {key === 'back' ? <Icon name="delete" /> : <Text style={styles.keyText}>{key}</Text>}
                  </Pressable>
                ))}
              </Animated.View>
            )}
            <Button
              disabled={!canSave}
              label={typed === null ? t.save : t.saveQty(`${number(qty / factor)} ${label}`)}
              onPress={save}
            />
          </>
        }>
        <BackHeader title={t.titles[mode]} onBack={toList} right={<DeleteButton name={i.name} onPress={() => setDeleting(true)} />} />
        <View style={styles.row}>
          <UnitIcon unit={i.unit} />
          <View style={styles.flex}>
            <Text style={styles.name}>{i.name}</Text>
            <Text style={styles.small}>{t.now(quantity(i.stock, i.unit))}</Text>
          </View>
        </View>
        <Segmented value={mode} onChange={changeMode} options={MODES.map((key) => ({ key, label: t.modes[key] }))} />

        <View style={[styles.amountCard, { backgroundColor: TONE[unit.tone].backgroundColor }]}>
          <View style={styles.row}>
            <Pressable accessibilityRole="button" accessibilityLabel={t.less} onPress={() => change(qty - step)} style={styles.step}>
              <Icon name="minus" color={colors.card} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${number(qty / factor)} ${label}. ${t.tapToType}`}
              onPress={() => setTyped(typed === null ? '' : null)}
              style={[styles.amount, typed !== null && styles.amountActive]}>
              <Text style={styles.amountText}>{number(qty / factor)} <Text style={styles.amountUnit}>{label}</Text></Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t.more} onPress={() => change(qty + step)} style={styles.step}>
              <Icon name="plus" color={colors.card} />
            </Pressable>
          </View>
          <Text style={[styles.small, styles.center, { color: colors.text }]}>{t.tapToType}</Text>
          <View style={styles.row}>
            {([0, 1] as const).map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityState={{ selected: input === n }}
                onPress={() => changeInput(n)}
                style={[styles.unit, input === n && styles.unitActive]}>
                <Text style={[styles.unitText, input === n && styles.unitTextActive]}>{unit.inputs[n].label}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.row}>
            {unit.quick.map((q) => (
              <Pressable key={q.label} accessibilityRole="button" onPress={() => change(qty + q.qty)} style={styles.quick}>
                <Text style={styles.quickText}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {mode === 'buy' && typed === null && (
          <Animated.View {...listItem} style={styles.price}>
            <Text style={styles.label}>{t.price}</Text>
            <View style={styles.field}>
              <TextInput
                accessibilityLabel={t.price}
                keyboardType="number-pad"
                value={rupiah(cost)}
                onChangeText={(v) => setPrice(Number(v.replace(/\D/g, '').slice(0, 9)))}
                style={styles.input}
              />
              {qty > 0 && <Text style={styles.small}>{t.perUnit(rupiah(Math.round(cost / qty)), unit.long)}</Text>}
            </View>
          </Animated.View>
        )}

        <Animated.View layout={listItem.layout} style={styles.after}>
          <Text style={[styles.text, styles.flex]}>{t.after}</Text>
          <Text style={[styles.afterQty, error && styles.error]}>{quantity(after, i.unit)}</Text>
        </Animated.View>
        {error && <Text accessibilityLiveRegion="polite" style={[styles.text, styles.error]}>{error}</Text>}
      </Page>
      <DeleteSheet ingredient={deleting ? i : null} onClose={() => setDeleting(false)} onDeleted={toList} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 21, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  error: { color: colors.danger },
  amountCard: { gap: 10, padding: 12, borderRadius: 18 },
  step: { width: 54, minHeight: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  amount: { flex: 1, minHeight: 58, paddingHorizontal: 6, borderRadius: 15, borderWidth: 1.5, borderColor: colors.card, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  amountActive: { borderColor: colors.green },
  amountText: { textAlign: 'center', fontFamily: fonts.title, fontSize: 25, color: colors.text },
  amountUnit: { fontFamily: fonts.regular, fontSize: 14 },
  unit: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  unitActive: { backgroundColor: colors.green },
  unitText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  unitTextActive: { color: colors.card },
  quick: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  quickText: { fontFamily: fonts.bold, fontSize: 12, color: colors.green },
  price: { gap: 12 },
  label: { marginTop: 2, marginBottom: -4, fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  field: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  after: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.cream },
  afterQty: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: -14, marginTop: -8, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#EDE4D7' },
  key: { flexBasis: '31%', flexGrow: 1, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  keyText: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
});
