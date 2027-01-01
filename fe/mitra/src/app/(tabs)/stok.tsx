import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMenus } from '@/cashier/menus';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Segmented } from '@/components/segmented';
import { isLow, type Ingredient } from '@/stock/movement';
import { DeleteButton, DeleteSheet, UnitIcon } from '@/stock/parts';
import { RecipeList } from '@/stock/recipe-list';
import { useIngredients, useRecipes } from '@/stock/store';
import { quantity, UNITS } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.stock;

export default function StockScreen() {
  const insets = useSafeAreaInsets();
  const ingredients = useIngredients();
  const menus = useMenus();
  const recipes = useRecipes();
  const [tab, setTab] = useState<'ingredients' | 'menus'>('ingredients');
  const [deleting, setDeleting] = useState<Ingredient | null>(null);

  const withoutRecipe = menus.find((m) => !recipes[m.id]);
  const addHref: Href | undefined = tab === 'ingredients' ? '/stok/baru'
    : withoutRecipe && { pathname: '/resep/[id]', params: { id: withoutRecipe.id } };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>{strings.tabs.stock}</Text>
          {addHref && (
            <Link href={addHref} asChild>
              <Pressable accessibilityRole="button" style={styles.add}>
                <Icon name="plus" size={16} color={colors.green} />
                <Text style={styles.addText}>{tab === 'menus' ? strings.recipes.create : t.newIngredient}</Text>
              </Pressable>
            </Link>
          )}
        </View>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[{ key: 'ingredients', label: t.ingredients }, { key: 'menus', label: t.menus }]}
        />

        <Enter key={tab} x={tab === 'menus' ? 24 : -24} style={styles.list}>
          {tab === 'menus' && <RecipeList />}
          {tab === 'ingredients' && ingredients.length === 0 && <Text style={styles.empty}>{t.empty}</Text>}
          {tab === 'ingredients' && ingredients.length > 0 && (
            <View style={styles.card}>
              {ingredients.map((i, index) => (
                <View key={i.id} style={[styles.row, index > 0 && styles.divider]}>
                  <UnitIcon unit={i.unit} />
                  <View style={styles.flex}>
                    <Text style={styles.name}>{i.name}</Text>
                    <Text style={[styles.small, isLow(i) && styles.low]}>{isLow(i) ? t.low : t.countedPer(UNITS[i.unit].long)}</Text>
                  </View>
                  <Text style={[styles.name, isLow(i) && styles.low]}>{quantity(i.stock, i.unit)}</Text>
                  <Link href={{ pathname: '/stok/[id]', params: { id: i.id } }} asChild>
                    <Pressable accessibilityRole="button" accessibilityLabel={t.addTo(i.name)} hitSlop={3} style={styles.plus}>
                      <Icon name="plus" size={18} color={colors.green} />
                    </Pressable>
                  </Link>
                  <DeleteButton name={i.name} onPress={() => setDeleting(i)} />
                </View>
              ))}
            </View>
          )}
        </Enter>
      </ScrollView>
      <DeleteSheet ingredient={deleting} onClose={() => setDeleting(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.page },
  content: { gap: 12, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 24 },
  list: { gap: 12 },
  header: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  add: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, borderRadius: 13, backgroundColor: colors.greenSoft },
  addText: { fontFamily: fonts.bold, fontSize: 12, color: colors.green },
  card: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 9 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  low: { color: colors.danger },
  plus: { width: 42, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  empty: { paddingVertical: 48, textAlign: 'center', fontFamily: fonts.regular, fontSize: 14, color: colors.muted },
});
