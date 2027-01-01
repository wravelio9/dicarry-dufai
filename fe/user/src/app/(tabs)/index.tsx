import { router } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Animated, Image, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { Icon } from '@/components/icon';
import { Enter, Press } from '@/components/motion';
import { useTabBarHeight } from '@/components/tab-bar';
import { Hero, HeroDots } from '@/home/hero';
import { explore } from '@/map/explore';
import { shops, type Food } from '@/shops/data';
import { useFavorites } from '@/shops/favorites';
import { foodImages, shopImages } from '@/shops/images';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.home;
const open = shops.filter((s) => s.open);

function openMap(...args: Parameters<typeof explore.start>) {
  explore.start(...args);
  router.navigate('/peta');
}

function Chip({ icon, label, onPress }: { icon: ComponentProps<typeof Icon>['name']; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} hitSlop={4} style={styles.chip}>
      <Icon name={icon} size={17} color={colors.green} />
      <Text style={styles.chipText}>{label}</Text>
    </Press>
  );
}

type WayProps = { title: string; hint: string; image: ImageSourcePropType; imageStyle: ComponentProps<typeof Image>['style']; color: string; onPress: () => void };

function Way({ title, hint, image, imageStyle, color, onPress }: WayProps) {
  return (
    <Press accessibilityLabel={`${title}. ${hint}`} onPress={onPress} style={[styles.way, { backgroundColor: color }]}>
      <Image source={image} resizeMode="contain" style={imageStyle} />
      <Text style={styles.wayTitle}>{title}</Text>
      <Text style={styles.wayHint}>{hint}</Text>
    </Press>
  );
}

export default function Beranda() {
  const bottom = useTabBarHeight();
  const favorites = useFavorites();
  const [scroll] = useState(() => new Animated.Value(0));

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: bottom + 20 }}>
      <Hero scroll={scroll} onSeeShop={(id) => router.push({ pathname: '/toko/[id]', params: { id } })} />

      <Enter y={24} delay={60} style={styles.hello}>
        <View style={styles.helloTop}>
          <Text style={styles.helloText}>{t.hello('Raka')}</Text>
          <HeroDots scroll={scroll} />
        </View>
        <View style={styles.chips}>
          <Chip icon="map" label={t.openShops(open.length)} onPress={() => openMap({ listOpen: true })} />
          <Chip icon="heart" label={t.favorites(open.filter((s) => favorites.includes(s.id)).length)} onPress={() => router.navigate('/favorit')} />
        </View>
      </Enter>

      <Enter y={24} delay={120} style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>{t.how}</Text>
        <View style={styles.ways}>
          <Way title={t.pickup} hint={t.pickupHint} image={require('../../../assets/art/buyer.webp')} imageStyle={styles.buyer} color={colors.claySoft} onPress={() => openMap({ listOpen: true })} />
          <Way title={t.map} hint={t.mapHint} image={shopImages.bakso} imageStyle={styles.stall} color={colors.greenSoft} onPress={() => openMap()} />
        </View>
      </Enter>

      <Enter y={24} delay={180} style={styles.section}>
        <Text accessibilityRole="header" style={styles.heading}>{t.craving}</Text>
        <View style={styles.foods}>
          {(Object.keys(foodImages) as Food[]).map((food) => (
            <Press key={food} onPress={() => openMap({ filters: { query: food }, listOpen: true })} style={styles.food}>
              <View style={styles.foodTile}><Image source={foodImages[food]} resizeMode="contain" style={styles.foodImage} /></View>
              <Text numberOfLines={1} style={styles.foodText}>{food}</Text>
            </Press>
          ))}
        </View>
      </Enter>

      <Enter y={24} delay={240} style={styles.nearest}>
        <Text accessibilityRole="header" style={[styles.heading, styles.inset]}>{t.nearest}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards}>
          {open.slice(0, 6).map((s) => (
            <Press key={s.id} accessibilityLabel={`${s.name}, ${strings.meters(s.distance)}`} onPress={() => router.push({ pathname: '/toko/[id]', params: { id: s.id } })} style={styles.card}>
              <View style={styles.cardArt}><Image source={shopImages[s.id]} resizeMode="contain" style={styles.cardImage} /></View>
              <Text numberOfLines={1} style={styles.cardName}>{s.name}</Text>
              <Text numberOfLines={1} style={styles.cardDistance}>{strings.meters(s.distance)}</Text>
            </Press>
          ))}
        </ScrollView>
      </Enter>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  hello: { gap: 12, marginTop: -26, marginHorizontal: 15, padding: 16, borderRadius: 16, backgroundColor: colors.card, boxShadow: '0 3px 12px rgba(56, 46, 40, 0.10)' },
  helloTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  helloText: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 20, backgroundColor: colors.card },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  section: { gap: 12, marginTop: 24, paddingHorizontal: 15 },
  heading: { fontFamily: fonts.title, fontSize: 18, lineHeight: 24, color: colors.text },
  ways: { flexDirection: 'row', gap: 11 },
  way: { flex: 1, minHeight: 118, gap: 4, padding: 14, borderRadius: 16, overflow: 'hidden' },
  wayTitle: { fontFamily: fonts.title, fontSize: 17, lineHeight: 22, color: colors.text },
  wayHint: { maxWidth: 82, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18, color: colors.text },
  buyer: { position: 'absolute', right: 10, bottom: 2, width: 62, height: 93 },
  stall: { position: 'absolute', right: -8, bottom: -8, width: 96, height: 110 },
  foods: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  food: { flex: 1, maxWidth: 96, alignItems: 'center', gap: 6 },
  foodTile: { width: '100%', maxWidth: 60, aspectRatio: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  foodImage: { width: '92%', height: '78%' },
  foodText: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.text },
  nearest: { gap: 12, marginTop: 24 },
  inset: { paddingHorizontal: 15 },
  cards: { gap: 11, paddingHorizontal: 15 },
  card: { width: 142 },
  cardArt: { height: 128, marginBottom: 8, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  cardImage: { width: 106, height: 120 },
  cardName: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  cardDistance: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.greenDark },
});
