import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { rupiah } from '@/lib/format';
import { moveStock, useIngredients } from '@/stock/store';
import { number, quantity, UNITS } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.capture;

/** Hasil baca AI. `qty` null = ragu, wajib diisi pengguna dan tidak ditebak (PRD M-08). */
export type Purchase = { id: string; name: string; qty: number | null; cost: number };

/** Draf pembelian yang bisa diperiksa. Bahan yang tidak ada di stok tidak ikut disimpan. */
export function usePurchases(read: Purchase[]) {
  const ingredients = useIngredients();
  const [items, setItems] = useState(read);
  const known = items.filter((p) => ingredients.some((i) => i.id === p.id));
  return {
    items,
    count: known.length,
    ready: known.every((p) => p.qty),
    setQty: (id: string, qty: number | null) => setItems(items.map((p) => (p.id === id ? { ...p, qty } : p))),
    reset: () => setItems(read),
    save: () => known.forEach((p) => moveStock(p.id, 'buy', p.qty!, p.cost)),
  };
}

type Props = { item: Purchase; doubtful: boolean; title?: string; hint: string; onChange: (qty: number | null) => void };

/** Jumlah yang diragukan langsung bisa diisi; yang lain diketuk dulu. */
export function PurchaseRow({ item, doubtful, title = item.name, hint, onChange }: Props) {
  const ingredient = useIngredients().find((i) => i.id === item.id);
  const [editing, setEditing] = useState(doubtful);
  const warning = !ingredient ? t.unknown : item.qty ? null : hint;
  const content = (
    <>
      <View style={styles.flex}>
        <Text style={styles.name}>{title}</Text>
        {warning ? (
          <View style={styles.warning}>
            <Icon name="triangle-alert" size={14} color={colors.danger} />
            <Text style={[styles.warningText, styles.flex]}>{warning}</Text>
          </View>
        ) : <Text style={styles.small}>{quantity(item.qty!, ingredient!.unit)}</Text>}
      </View>
      {editing && ingredient && (
        <View style={[styles.field, !item.qty && styles.fieldEmpty]}>
          <TextInput
            accessibilityLabel={t.amountOf(item.name)}
            autoFocus={!doubtful}
            keyboardType="number-pad"
            placeholder="..."
            placeholderTextColor={colors.muted}
            value={item.qty === null ? '' : number(item.qty)}
            onChangeText={(v) => onChange(Number(v.replace(/\D/g, '').slice(0, 6)) || null)}
            style={styles.input}
          />
          <Text style={styles.small}>{UNITS[ingredient.unit].short}</Text>
        </View>
      )}
      <Text style={styles.name}>{rupiah(item.cost)}</Text>
    </>
  );
  if (editing || !ingredient) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.editOf(item.name)} onPress={() => setEditing(true)} style={styles.row}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  warningText: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 17, color: colors.danger },
  field: { width: 88, minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, borderRadius: 11, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  fieldEmpty: { borderColor: colors.danger },
  input: { flex: 1, minWidth: 0, minHeight: 42, padding: 0, paddingRight: 4, textAlign: 'right', fontFamily: fonts.bold, fontSize: 13, color: colors.text },
});
