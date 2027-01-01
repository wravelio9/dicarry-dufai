import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { setMenuPrice, useMenus, type Menu } from '@/cashier/menus';
import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Enter } from '@/components/motion';
import { Notice } from '@/components/notice';
import { Page } from '@/components/page';
import { Sheet } from '@/components/sheet';
import { rupiah } from '@/lib/format';
import { DeleteButton, DeleteRecipeSheet, MenuPhoto, UnitIcon } from '@/stock/parts';
import { costOf, type Recipe } from '@/stock/pricing';
import { PickView } from '@/stock/recipe-pick';
import { PriceView } from '@/stock/recipe-price';
import { saveRecipe, useIngredients, useRecipes } from '@/stock/store';
import { number, UNITS } from '@/stock/units';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.recipes;
const EMPTY: Recipe = { lines: [], packaging: 0, overhead: 0 };
const toList = () => router.dismissTo('/stok');
const digits = (v: string, max: number) => Number(v.replace(/\D/g, '').slice(0, max));

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const menu = useMenus().find((m) => m.id === id);
  if (!menu) {
    return (
      <Page footer={<Button label={strings.stock.back} onPress={toList} />}>
        <BackHeader title={strings.tabs.stock} onBack={toList} />
        <Text style={styles.text}>{t.notFound}</Text>
      </Page>
    );
  }
  return <RecipeForm key={id} initial={menu} />;
}

/** Isian disimpan di sini sampai tombol simpan ditekan, juga saat memilih bahan atau harga. */
function RecipeForm({ initial }: { initial: Menu }) {
  const menus = useMenus();
  const recipes = useRecipes();
  const ingredients = useIngredients();
  const [menu, setMenu] = useState(initial);
  const [draft, setDraft] = useState(recipes[initial.id] ?? EMPTY);
  const [price, setPrice] = useState(initial.price);
  const [step, setStep] = useState<{ name: 'form' | 'pick' | 'price'; /** Arah datang; 0 saat layar baru dibuka. */ x: number }>({ name: 'form', x: 0 });
  const [changing, setChanging] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isNew = !recipes[menu.id];
  const others = menus.filter((m) => m.id !== menu.id && !recipes[m.id] === isNew);
  // Bahan bisa dihapus dari stok selagi layar ini terbuka.
  const lines = draft.lines.flatMap((l) => {
    const ingredient = ingredients.find((i) => i.id === l.id);
    return ingredient ? [{ ...l, ingredient }] : [];
  });
  const { hpp, complete } = costOf(draft, ingredients);
  const toForm = () => setStep({ name: 'form', x: -32 });

  // Tombol kembali Android: pilih bahan atau harga -> isian resep.
  useEffect(() => {
    if (step.name === 'form') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!router.canGoBack()) return false;
      toForm();
      return true;
    });
    return () => sub.remove();
  }, [step]);

  const setQty = (id: string, qty: number) =>
    setDraft({ ...draft, lines: draft.lines.map((l) => (l.id === id ? { ...l, qty: Math.max(0, qty) } : l)) });
  const changeMenu = (next: Menu) => {
    setChanging(false);
    setMenu(next);
    setPrice(next.price);
    // Resep baru: isian yang sudah diketik ikut pindah. Resep lama: buka resep menu itu.
    if (!isNew) setDraft(recipes[next.id]);
  };
  const pick = (ids: string[]) => {
    const kept = draft.lines.filter((l) => ids.includes(l.id));
    const added = ids.filter((id) => !kept.some((l) => l.id === id))
      .map((id) => ({ id, qty: UNITS[ingredients.find((i) => i.id === id)!.unit].recipeStep }));
    setDraft({ ...draft, lines: [...kept, ...added] });
    toForm();
  };
  const save = () => {
    toList();
    saveRecipe(menu.id, draft);
    if (price !== menu.price) setMenuPrice(menu.id, price);
  };

  const gesture = <Stack.Screen options={{ gestureEnabled: step.name === 'form' }} />;
  if (step.name === 'pick') {
    return <>{gesture}<Enter key="pick" x={step.x} style={styles.flex}><PickView selected={draft.lines.map((l) => l.id)} onBack={toForm} onUse={pick} /></Enter></>;
  }
  if (step.name === 'price') {
    return <>{gesture}<Enter key="price" x={step.x} style={styles.flex}><PriceView menu={menu} hpp={hpp} price={price} onBack={toForm} onUse={(p) => { setPrice(p); toForm(); }} /></Enter></>;
  }

  return (
    <>
      {gesture}
      <Enter key="form" x={step.x} style={styles.flex}>
        <Page
          footer={
            <Button
              disabled={lines.length === 0 || lines.some((l) => l.qty === 0)}
              label={isNew ? t.save : t.saveChanges}
              onPress={save}
            />
          }>
          <BackHeader
            title={isNew ? t.create : t.edit}
            onBack={toList}
            right={isNew ? undefined : <DeleteButton name={t.removeOf(menu.name)} onPress={() => setDeleting(true)} />}
          />
          <View style={styles.menu}>
            <MenuPhoto menu={menu} light />
            <View style={styles.flex}>
              <Text style={styles.menuName}>{menu.name}</Text>
              <Text style={styles.small}>{price === menu.price ? t.soldAt(rupiah(price)) : t.willSellAt(rupiah(price))}</Text>
            </View>
            {others.length > 0 && (
              <Pressable accessibilityRole="button" onPress={() => setChanging(true)} hitSlop={4} style={styles.change}>
                <Text style={styles.link}>{t.change}</Text>
              </Pressable>
            )}
          </View>
          {draft.missing && <Notice icon="triangle-alert" tone="clay" text={t.missing} />}

          <View style={styles.card}>
            <Text accessibilityRole="header" style={styles.name}>{t.linesTitle(menu.unit)}</Text>
            {lines.map(({ id, qty, ingredient: i }) => (
              <View key={id} style={styles.line}>
                <UnitIcon unit={i.unit} />
                <View style={styles.flex}>
                  <Text style={styles.name}>{i.name}</Text>
                  <Text style={[styles.small, i.avgCost === 0 && styles.warn]}>
                    {i.avgCost === 0 ? t.noCost : rupiah(Math.round(qty * i.avgCost))}
                  </Text>
                </View>
                <View style={styles.stepper}>
                  <Pressable accessibilityRole="button" accessibilityLabel={t.less(i.name)} hitSlop={{ top: 4, bottom: 4, left: 4 }}
                    onPress={() => setQty(id, Math.max(Math.min(qty, 1), qty - UNITS[i.unit].recipeStep))} style={styles.step}>
                    <Icon name="minus" size={15} color={colors.green} />
                  </Pressable>
                  <TextInput
                    accessibilityLabel={t.amount(i.name)}
                    keyboardType="number-pad"
                    selectTextOnFocus
                    value={number(qty)}
                    onChangeText={(v) => setQty(id, digits(v, 5))}
                    style={[styles.qty, { width: 12 + number(qty).length * 8 }]}
                  />
                  <Text style={styles.unit}>{UNITS[i.unit].short}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={t.more(i.name)} hitSlop={{ top: 4, bottom: 4 }}
                    onPress={() => setQty(id, qty + UNITS[i.unit].recipeStep)} style={styles.step}>
                    <Icon name="plus" size={15} color={colors.green} />
                  </Pressable>
                </View>
                <DeleteButton name={i.name} onPress={() => setDraft({ ...draft, lines: draft.lines.filter((l) => l.id !== id) })} />
              </View>
            ))}
            <Pressable accessibilityRole="button" onPress={() => setStep({ name: 'pick', x: 32 })} style={styles.add}>
              <Icon name="plus" size={16} color={colors.green} />
              <Text style={styles.link}>{t.add}</Text>
            </Pressable>
          </View>

          <View style={styles.costs}>
            {(['packaging', 'overhead'] as const).map((key) => (
              <View key={key} style={styles.cost}>
                <Text style={styles.small}>{t[key]}</Text>
                <TextInput
                  accessibilityLabel={t[key]}
                  keyboardType="number-pad"
                  value={rupiah(draft[key])}
                  onChangeText={(v) => setDraft({ ...draft, [key]: digits(v, 7) })}
                  style={styles.costInput}
                />
              </View>
            ))}
          </View>

          <View style={styles.hpp}>
            <View style={styles.flex}>
              <Text style={styles.small}>{complete || lines.length === 0 ? t.hppFull : t.incomplete}</Text>
              <Text style={styles.hppValue}>{rupiah(hpp)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !complete }}
              disabled={!complete}
              onPress={() => setStep({ name: 'price', x: 32 })}
              style={[styles.help, !complete && styles.disabled]}>
              <Icon name="sparkles" size={16} />
              <Text style={styles.name}>{t.helpPrice}</Text>
            </Pressable>
          </View>
          {lines.some((l) => l.ingredient.avgCost === 0) && <Text style={styles.small}>{t.noCostHint}</Text>}
        </Page>
      </Enter>

      {changing && (
        <Sheet title={t.changeTitle} onClose={() => setChanging(false)}>
          {(dismiss) => others.map((m) => (
            <Pressable key={m.id} accessibilityRole="button" accessibilityLabel={m.name} onPress={() => dismiss(() => changeMenu(m))} style={styles.other}>
              <MenuPhoto menu={m} />
              <Text style={[styles.name, styles.flex]}>{m.name}</Text>
              <Text style={styles.small}>{rupiah(m.price)}</Text>
            </Pressable>
          ))}
        </Sheet>
      )}
      <DeleteRecipeSheet menu={deleting ? menu : null} onClose={() => setDeleting(false)} onDeleted={toList} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  disabled: { opacity: 0.45 },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  name: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  warn: { color: colors.danger },
  link: { fontFamily: fonts.bold, fontSize: 13, color: colors.green },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, backgroundColor: colors.greenSoft },
  menuName: { fontFamily: fonts.title, fontSize: 16, lineHeight: 22, color: colors.text },
  change: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  card: { paddingHorizontal: 12, paddingVertical: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: colors.border },
  stepper: { minHeight: 42, flexDirection: 'row', alignItems: 'center', borderRadius: 11, backgroundColor: colors.cream },
  step: { width: 30, minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  qty: { minHeight: 42, padding: 0, textAlign: 'right', fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  unit: { marginLeft: 3, fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  add: { minHeight: 46, marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, borderWidth: 1.5, borderColor: colors.green },
  costs: { flexDirection: 'row', gap: 10 },
  cost: { flex: 1, paddingHorizontal: 14, paddingTop: 10, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  costInput: { minHeight: 40, padding: 0, fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  hpp: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 18, backgroundColor: colors.cream },
  hppValue: { fontFamily: fonts.title, fontSize: 24, lineHeight: 30, color: colors.text },
  help: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#D2AE99' },
  other: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10 },
});
