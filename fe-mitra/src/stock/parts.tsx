import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import type { Ingredient } from './movement';
import { menusUsing, removeIngredient } from './store';
import { UNITS, type BaseUnit } from './units';

const t = strings.stock;

export const TONE = {
  clay: { backgroundColor: colors.claySoft, color: colors.danger },
  green: { backgroundColor: colors.greenSoft, color: colors.green },
  cream: { backgroundColor: colors.cream, color: colors.text },
};

export function UnitIcon({ unit }: { unit: BaseUnit }) {
  const { backgroundColor, color } = TONE[UNITS[unit].tone];
  return <View style={[styles.tile, { backgroundColor }]}><Icon name={UNITS[unit].icon} color={color} /></View>;
}

export function DeleteButton({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.remove(name)} hitSlop={3} onPress={onPress} style={styles.delete}>
      <Icon name="trash-2" size={18} color={colors.danger} />
    </Pressable>
  );
}

/** `ingredient` null = tertutup. */
export function DeleteSheet({ ingredient, onClose, onDeleted }: { ingredient: Ingredient | null; onClose: () => void; onDeleted?: () => void }) {
  const insets = useSafeAreaInsets();
  if (!ingredient) return null;
  const remove = () => {
    onClose();
    onDeleted?.();
    removeIngredient(ingredient.id);
  };
  return (
    <Modal transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable accessibilityLabel={t.cancel} onPress={onClose} style={styles.backdrop} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={[styles.tile, { backgroundColor: colors.claySoft }]}><Icon name="trash-2" color={colors.danger} /></View>
        <Text accessibilityRole="header" style={styles.title}>{t.removeTitle(ingredient.name)}</Text>
        <Text style={styles.text}>{t.removeText(ingredient.name, menusUsing(ingredient.id))}</Text>
        <Button variant="danger" label={t.remove(ingredient.name.toLowerCase())} onPress={remove} />
        <Button variant="secondary" label={t.cancel} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tile: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  delete: { width: 42, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.claySoft },
  backdrop: { flex: 1, backgroundColor: 'rgba(56, 46, 40, 0.45)' },
  sheet: { gap: 12, marginTop: -20, paddingHorizontal: 18, paddingTop: 20, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: colors.card },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
});
