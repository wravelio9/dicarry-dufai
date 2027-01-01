import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { UnitIcon } from '@/stock/parts';
import { addIngredient, useIngredients } from '@/stock/store';
import { number, UNITS, type BaseUnit } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.stock;

export default function NewIngredientScreen() {
  const { dari } = useLocalSearchParams<{ dari?: 'resep' }>();
  const close = () => (dari === 'resep' ? router.back() : router.dismissTo('/stok'));
  const ingredients = useIngredients();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState<BaseUnit>('g');
  const [low, setLow] = useState('');
  const [focused, setFocused] = useState(false);

  const trimmed = name.trim();
  const duplicate = ingredients.some((i) => i.name.toLowerCase() === trimmed.toLowerCase());
  const save = () => {
    close();
    addIngredient({ name: trimmed, unit, low: low === '' ? undefined : Number(low) });
  };

  return (
    <Page footer={<Button disabled={trimmed === '' || duplicate} label={t.saveIngredient} onPress={save} />}>
      <BackHeader title={t.newIngredient} onBack={close} />
      <Text style={styles.label}>{t.name}</Text>
      <TextInput
        accessibilityLabel={t.name}
        autoFocus
        maxLength={40}
        placeholder={t.namePlaceholder}
        placeholderTextColor={colors.muted}
        value={name}
        onChangeText={setName}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.field, styles.input, focused && styles.selected]}
      />
      {duplicate && <Text accessibilityLiveRegion="polite" style={[styles.small, styles.error]}>{t.duplicate(trimmed)}</Text>}

      <View style={styles.question}>
        <Text style={styles.label}>{t.unitQuestion}</Text>
        <Text style={styles.small}>{t.unitHint}</Text>
      </View>
      <View accessibilityRole="radiogroup" style={styles.options}>
        {(Object.keys(UNITS) as BaseUnit[]).map((key) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: unit === key }}
            onPress={() => setUnit(key)}
            style={[styles.option, unit === key && styles.selected]}>
            <UnitIcon unit={key} />
            <View style={styles.flex}>
              <Text style={styles.label}>{UNITS[key].title}</Text>
              <Text style={styles.small}>{UNITS[key].examples}</Text>
            </View>
            {unit === key && <Icon name="check" color={colors.green} />}
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>{t.remindAt}</Text>
      <View style={[styles.field, styles.row]}>
        <TextInput
          accessibilityLabel={t.remindAt}
          keyboardType="number-pad"
          placeholder={t.optional}
          placeholderTextColor={colors.muted}
          value={low === '' ? '' : number(Number(low))}
          onChangeText={(v) => setLow(v.replace(/\D/g, '').slice(0, 7))}
          style={[styles.input, styles.flex]}
        />
        <Text style={styles.small}>{UNITS[unit].long}</Text>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  error: { color: colors.danger },
  field: { minHeight: 50, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  input: { minHeight: 48, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  question: { marginTop: 8 },
  options: { gap: 10, marginBottom: 6 },
  option: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  selected: { borderColor: colors.green },
});
