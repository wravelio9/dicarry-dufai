import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useMenus, type Menu } from '@/cashier/menus';
import { Notice } from '@/components/notice';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { DeleteButton, DeleteRecipeSheet, MenuPhoto } from './parts';
import { costOf } from './pricing';
import { useIngredients, useRecipes } from './store';

const t = strings.recipes;

/** Isi tab Menu dan resep. Menu tanpa resep tampil dulu. */
export function RecipeList() {
  const menus = useMenus();
  const recipes = useRecipes();
  const ingredients = useIngredients();
  const [deleting, setDeleting] = useState<Menu | null>(null);
  const sorted = [...menus.filter((m) => !recipes[m.id]), ...menus.filter((m) => recipes[m.id])];

  return (
    <>
      <Notice icon="receipt-text" tone="info" text={t.intro} />
      <View style={styles.card}>
        {sorted.map((m, index) => {
          const recipe = recipes[m.id];
          const href = { pathname: '/resep/[id]', params: { id: m.id } } as const;
          if (!recipe) {
            return (
              <View key={m.id} style={[styles.row, index > 0 && styles.divider]}>
                <MenuPhoto menu={m} />
                <View style={styles.flex}>
                  <Text style={styles.name}>{m.name}</Text>
                  <Text style={[styles.small, styles.warn]}>{t.none}</Text>
                </View>
                <Link href={href} asChild>
                  <Pressable accessibilityRole="button" accessibilityLabel={t.makeOf(m.name)} style={styles.make}>
                    <Text style={styles.makeText}>{t.make}</Text>
                  </Pressable>
                </Link>
              </View>
            );
          }
          const { hpp, complete } = costOf(recipe, ingredients);
          return (
            <View key={m.id} style={[styles.row, index > 0 && styles.divider]}>
              <Link href={href} asChild>
                <Pressable accessibilityRole="button" accessibilityLabel={t.editOf(m.name)} style={styles.open}>
                  <MenuPhoto menu={m} />
                  <View style={styles.flex}>
                    <Text style={styles.name}>{m.name}</Text>
                    <Text style={[styles.small, !complete && styles.warn]}>
                      {complete ? t.summary(recipe.lines.length, rupiah(m.price)) : t.incomplete}
                    </Text>
                  </View>
                  <View style={styles.hpp}>
                    <Text style={styles.name}>{rupiah(hpp)}</Text>
                    <Text style={styles.small}>{t.hpp}</Text>
                  </View>
                </Pressable>
              </Link>
              <DeleteButton name={t.removeOf(m.name)} onPress={() => setDeleting(m)} />
            </View>
          );
        })}
      </View>
      <DeleteRecipeSheet menu={deleting} onClose={() => setDeleting(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 9 },
  open: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  warn: { color: colors.danger },
  hpp: { alignItems: 'flex-end' },
  make: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 11, backgroundColor: colors.claySoft },
  makeText: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
});
