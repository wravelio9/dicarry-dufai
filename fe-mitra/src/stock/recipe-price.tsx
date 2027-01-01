import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { Menu } from '@/cashier/menus';
import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { Page } from '@/components/page';
import { rupiah } from '@/lib/format';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';
import { MenuPhoto } from './parts';
import { suggestPrice } from './pricing';

const t = strings.recipes;
const TARGET = 1;

type Props = { menu: Menu; hpp: number; price: number; onBack: () => void; onUse: (price: number) => void };

/** Bantu tentukan harga (R25). Semua angka dari rumus, bukan AI. */
export function PriceView({ menu, hpp, price, onBack, onUse }: Props) {
  const options = t.options.map((o) => ({ ...o, price: suggestPrice(hpp, o.margin) }));
  const target = options[TARGET].price;
  const enough = price > target;
  /** null = tetap memakai harga sekarang. */
  const [choice, setChoice] = useState<number | 'own' | null>(enough ? null : TARGET);
  const [own, setOwn] = useState(price);
  const chosen = choice === null ? price : choice === 'own' ? own : options[choice].price;

  const profit = (at: number) => (
    <Text style={[styles.small, { color: at < hpp ? colors.danger : colors.greenDark }]}>
      {at < hpp ? t.loss(rupiah(hpp - at)) : t.profit(rupiah(at - hpp))}
    </Text>
  );

  return (
    <Page
      footer={
        <>
          {choice !== 'own' && <Button variant="secondary" label={t.own} onPress={() => setChoice('own')} />}
          <Button
            disabled={chosen === 0}
            label={choice === null ? t.keepPrice(rupiah(price)) : t.usePrice(rupiah(chosen))}
            onPress={() => onUse(chosen)}
          />
        </>
      }>
      <BackHeader title={t.priceTitle} onBack={onBack} />
      <View style={styles.row}>
        <MenuPhoto menu={menu} />
        <View style={styles.flex}>
          <Text style={styles.name}>{menu.name}</Text>
          <Text style={styles.small}>{t.priceNow(rupiah(hpp), rupiah(price))}</Text>
        </View>
      </View>

      {choice === 'own' && (
        <View style={[styles.option, styles.ownSelected]}>
          <View style={styles.flex}>
            <Text style={styles.small}>{t.ownLabel}</Text>
            <TextInput
              accessibilityLabel={t.ownLabel}
              autoFocus
              keyboardType="number-pad"
              value={rupiah(own)}
              onChangeText={(v) => setOwn(Number(v.replace(/\D/g, '').slice(0, 8)))}
              style={styles.input}
            />
          </View>
          {profit(own)}
        </View>
      )}

      <View accessibilityRole="radiogroup" style={styles.options}>
        {options.map((o, n) => (
          <Pressable
            key={o.name}
            accessibilityRole="radio"
            accessibilityState={{ checked: choice === n }}
            onPress={() => setChoice(n)}
            style={[styles.option, choice === n && styles.selected]}>
            <View style={styles.flex}>
              <View style={styles.row}>
                <Text style={styles.name}>{o.name}</Text>
                {n === TARGET && !enough && <Text style={styles.badge}>{t.suggested}</Text>}
              </View>
              <Text style={styles.small}>{o.text}</Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.price}>{rupiah(o.price)}</Text>
              {profit(o.price)}
            </View>
          </Pressable>
        ))}
      </View>

      <Notice
        icon="sparkles"
        tone="green"
        title={enough ? t.enough : t.why(rupiah(target))}
        text={enough ? t.whyKeep(rupiah(price)) : price === target ? t.whySame : t.whyRaise(rupiah(target - price))}
      />
      <Text style={styles.small}>{t.disclaimer}</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  name: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 19, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.muted },
  options: { gap: 10 },
  option: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  selected: { borderColor: colors.clay, backgroundColor: colors.claySoft },
  ownSelected: { borderColor: colors.green },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden', fontFamily: fonts.bold, fontSize: 11, lineHeight: 16, color: colors.text, backgroundColor: colors.clay },
  right: { alignItems: 'flex-end' },
  price: { fontFamily: fonts.title, fontSize: 17, lineHeight: 23, color: colors.text },
  input: { minHeight: 44, fontFamily: fonts.title, fontSize: 20, color: colors.text },
});
