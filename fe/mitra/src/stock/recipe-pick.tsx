import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { UnitIcon } from './parts';
import { useIngredients } from './store';
import { quantity } from './units';

const t = strings.recipes;

/** Pilih bahan (R24). Yang sudah dipakai resep tampil di atas. */
export function PickView({ selected, onBack, onUse }: { selected: string[]; onBack: () => void; onUse: (ids: string[]) => void }) {
  const ingredients = useIngredients();
  const [ids, setIds] = useState(selected);
  const [query, setQuery] = useState('');

  const sorted = [...ingredients.filter((i) => selected.includes(i.id)), ...ingredients.filter((i) => !selected.includes(i.id))];
  const shown = sorted.filter((i) => i.name.toLowerCase().includes(query.trim().toLowerCase()));
  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);

  return (
    <Page footer={<Button disabled={ids.length === 0} label={t.use(ids.length)} onPress={() => onUse(ids)} />}>
      <BackHeader title={t.pickTitle} onBack={onBack} />
      <View style={styles.search}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput
          accessibilityLabel={t.search}
          placeholder={t.search}
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.input}
        />
      </View>
      {shown.length === 0 ? <Text style={styles.empty}>{t.noMatch}</Text> : (
        <View style={styles.card}>
          {shown.map((i, index) => {
            const checked = ids.includes(i.id);
            return (
              <Pressable
                key={i.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={i.name}
                onPress={() => toggle(i.id)}
                style={[styles.row, index > 0 && styles.divider]}>
                <UnitIcon unit={i.unit} />
                <View style={styles.flex}>
                  <Text style={styles.name}>{i.name}</Text>
                  <Text style={styles.small}>{quantity(i.stock, i.unit)}</Text>
                </View>
                <View style={[styles.box, checked && styles.boxChecked]}>{checked && <Icon name="check" size={16} color={colors.card} />}</View>
              </Pressable>
            );
          })}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/stok/baru', params: { dari: 'resep' } })}
        style={styles.add}>
        <Icon name="plus" size={16} color={colors.green} />
        <Text style={styles.addText}>{t.notListed}</Text>
      </Pressable>
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  card: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { borderColor: colors.green, backgroundColor: colors.green },
  add: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, backgroundColor: colors.greenSoft },
  addText: { fontFamily: fonts.bold, fontSize: 13, color: colors.green },
  empty: { paddingVertical: 32, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
});
