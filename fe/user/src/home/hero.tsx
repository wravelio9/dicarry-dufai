import { useEffect, useState } from 'react';
import { Alert, Animated, Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Enter, Press } from '@/components/motion';
import { shops } from '@/shops/data';
import { shopImages } from '@/shops/images';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const PROMOS = [
  { id: 'geprek', title: 'Ayam geprek hangat, dekat sini' },
  { id: 'esteh', title: 'Es teh dingin buat sore ini' },
  { id: 'bakso', title: 'Bakso kuah panas, tinggal jalan' },
].map((p) => ({ ...p, shop: shops.find((s) => s.id === p.id)! }));

type Props = { /** Posisi geser dalam px, dibaca juga oleh HeroDots. */ scroll: Animated.Value; onSeeShop: (id: string) => void };

export function Hero({ scroll, onSeeShop }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.hero}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        // Lebar titik penanda tidak bisa digerakkan native driver.
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scroll } } }], { useNativeDriver: false })}>
        {PROMOS.map(({ id, title, shop }) => (
          <View key={id} style={[styles.slide, { width, paddingTop: insets.top + 28 }]}>
            <View style={styles.circle} />
            <Enter x={48} delay={80} style={styles.art}>
              <Image source={shopImages[id]} resizeMode="contain" style={styles.image} />
            </Enter>
            <Enter y={16} style={styles.copy}>
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              <Text style={styles.text}>{strings.home.heroText(shop.name, strings.meters(shop.distance))}</Text>
              <Press onPress={() => onSeeShop(id)} style={styles.button}>
                <Text style={styles.buttonText}>{strings.home.seeMenu}</Text>
              </Press>
            </Enter>
          </View>
        ))}
      </ScrollView>
      <Press
        accessibilityLabel={strings.home.notifications}
        onPress={() => Alert.alert(strings.home.notifications, strings.home.noNotifications)}
        style={[styles.bell, { top: insets.top + 12 }]}>
        <Icon name="bell" color={colors.green} />
      </Press>
    </View>
  );
}

export function HeroDots({ scroll }: { scroll: Animated.Value }) {
  const { width } = useWindowDimensions();
  const [page] = useState(() => new Animated.Value(width));
  useEffect(() => page.setValue(width), [page, width]);
  const position = Animated.divide(scroll, page);
  return (
    <View style={styles.dots}>
      {PROMOS.map(({ id }, i) => {
        const near = (on: number | string, off: number | string) =>
          position.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [off, on, off] as number[], extrapolate: 'clamp' });
        return <Animated.View key={id} style={[styles.dot, { width: near(16, 6), backgroundColor: near(colors.green, '#C5D0BB') }]} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.greenSoft },
  slide: { minHeight: 290, paddingBottom: 44, paddingLeft: 18, overflow: 'hidden' },
  circle: { position: 'absolute', right: -60, top: 36, width: 270, height: 270, borderRadius: 135, backgroundColor: '#EBE9DA' },
  art: { position: 'absolute', right: 2, bottom: 26 },
  image: { width: 186, height: 212 },
  copy: { width: '48%', maxWidth: 260, alignItems: 'flex-start', gap: 8 },
  title: { fontFamily: fonts.title, fontSize: 23, lineHeight: 28, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.text },
  button: { minHeight: 48, marginTop: 2, paddingHorizontal: 21, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  buttonText: { fontFamily: fonts.bold, fontSize: 14, color: colors.card },
  bell: { position: 'absolute', right: 16, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { height: 6, borderRadius: 3 },
});
