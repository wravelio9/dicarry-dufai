import { Pressable, StyleSheet, View } from 'react-native';

import type { Menu } from '@/cashier/menus';
import { Icon } from '@/components/icon';
import { Confirm } from '@/components/sheet';
import { strings } from '@/strings';
import { colors } from '@/theme';
import type { Ingredient } from './movement';
import { menusUsing, removeIngredient, removeRecipe } from './store';
import { UNITS, type BaseUnit } from './units';

const t = strings.stock;
const r = strings.recipes;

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
  if (!ingredient) return null;
  const remove = () => {
    onClose();
    onDeleted?.();
    removeIngredient(ingredient.id);
  };
  return (
    <Confirm
      icon="trash-2"
      title={t.removeTitle(ingredient.name)}
      text={t.removeText(ingredient.name, menusUsing(ingredient.id))}
      action={t.remove(ingredient.name.toLowerCase())}
      onConfirm={remove}
      onClose={onClose}
    />
  );
}

/** `menu` null = tertutup. */
export function DeleteRecipeSheet({ menu, onClose, onDeleted }: { menu: Menu | null; onClose: () => void; onDeleted?: () => void }) {
  if (!menu) return null;
  const remove = () => {
    onClose();
    onDeleted?.();
    removeRecipe(menu.id);
  };
  return (
    <Confirm icon="trash-2" title={r.removeTitle(menu.name)} text={r.removeText} action={r.remove} onConfirm={remove} onClose={onClose} />
  );
}

export function MenuPhoto({ menu, light }: { menu: Menu; light?: boolean }) {
  return <View style={[styles.photo, light && styles.photoLight]}><Icon name={menu.icon} size={24} color={colors.clay} /></View>;
}

const styles = StyleSheet.create({
  tile: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  delete: { width: 42, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.claySoft },
  photo: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  photoLight: { backgroundColor: colors.card },
});
