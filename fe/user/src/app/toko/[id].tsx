import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Animated, Image, Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Enter, Press } from '@/components/motion';
import { rupiah } from '@/lib/format';
import { clampView } from '@/map/bounds';
import { place, WORLD } from '@/map/world';
import { summary } from '@/order/cart';
import { ORDER_BAR, OrderBar } from '@/order/order-bar';
import { Stepper } from '@/order/stepper';
import { addToCart, useCart } from '@/order/store';
import { shops, type Shop } from '@/shops/data';
import { toggleFavorite, useFavorites } from '@/shops/favorites';
import { menuImages, shopImages } from '@/shops/images';
import { menus } from '@/shops/menus';
import { strings } from '@/strings';
import { colors, fonts } from '@/theme';

const t = strings.shop;
const SCALE = 1.25;
/** Bagian peta yang tertutup sudut lembar. */
const OVERLAP = 24;

export default function Toko() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shop = shops.find((s) => s.id === id);
  return shop ? <Detail shop={shop} /> : <Redirect href="/peta" />;
}

function Detail({ shop }: { shop: Shop }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [scroll] = useState(() => new Animated.Value(0));
  const favorite = useFavorites().includes(shop.id);
  const cart = useCart(shop.id);
  const menu = menus[shop.id];

  const mapHeight = insets.top + 270;
  const spot = place(shop.lot);
  const view = clampView({ x: width / 2 - spot.x * SCALE, y: mapHeight * 0.7 - spot.y * SCALE, scale: SCALE }, { width, height: mapHeight });
  const barOpacity = scroll.interpolate({ inputRange: [mapHeight - 110, mapHeight - 60], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <View style={styles.page}>
      {/* Peta bergerak lebih lambat dari lembarnya saat digulir. */}
      <Animated.View style={[styles.map, { height: mapHeight, transform: [{ translateY: scroll.interpolate({ inputRange: [0, mapHeight], outputRange: [0, -mapHeight * 0.35], extrapolate: 'clamp' }) }] }]}>
        <Image
          source={require('../../../assets/art/map.webp')}
          fadeDuration={0}
          style={[styles.world, { transform: [{ translateX: view.x }, { translateY: view.y }, { scale: view.scale }] }]}
        />
        <View style={[styles.fade, { height: insets.top + 48 }]} />
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scroll } } }], { useNativeDriver: Platform.OS !== 'web' })}
        contentContainerStyle={[styles.content, { paddingTop: mapHeight - OVERLAP }]}>
        <Enter y={48} style={[styles.sheet, { paddingBottom: insets.bottom + ORDER_BAR + 16 }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.thumb}><Image source={shopImages[shop.id]} resizeMode="contain" style={styles.thumbImage} /></View>
            <Text accessibilityRole="header" style={styles.title}>{shop.name}</Text>
            <Press
              accessibilityLabel={favorite ? t.removeFavorite : t.addFavorite}
              onPress={() => toggleFavorite(shop.id)}
              style={[styles.heart, favorite && styles.heartActive]}>
              <Icon name="heart" size={22} color={favorite ? colors.danger : colors.muted} />
            </Press>
          </View>

          <View style={styles.facts}>
            <View style={styles.fact}>
              <View style={[styles.status, !shop.open && styles.statusClosed]}><Text style={styles.statusText}>{shop.open ? t.open : t.closed}</Text></View>
              <Text style={styles.factText}>{t.where(shop.kind, strings.meters(shop.distance))}</Text>
            </View>
            {shop.updatedSeconds !== undefined && (
              <View style={styles.fact}>
                <Icon name="clock" size={16} color={colors.muted} />
                <Text style={styles.factText}>{t.updated(shop.updatedSeconds)}</Text>
              </View>
            )}
            {shop.halal && (
              <View style={styles.fact}>
                <Icon name="check" size={16} color={colors.greenDark} />
                <Text style={[styles.factText, styles.halal]}>{t.halal}</Text>
              </View>
            )}
          </View>

          {!shop.open && <Text style={styles.closedNote}>{t.closedNote}</Text>}
          {menu.map((m) => (
            <View key={m.id} style={styles.row}>
              <View style={styles.photo}><Image source={menuImages[m.art]} resizeMode="contain" style={styles.photoImage} /></View>
              <View style={styles.flex}>
                <Text style={styles.name}>{m.name}</Text>
                <Text style={styles.note}>{m.note}</Text>
                <Text style={styles.price}>{rupiah(m.price)}</Text>
              </View>
              {shop.open && <Stepper name={m.name} qty={cart[m.id] ?? 0} onChange={(by) => addToCart(shop.id, m.id, by)} />}
            </View>
          ))}
        </Enter>
      </Animated.ScrollView>

      <Animated.View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.topBar, { height: insets.top + 64, paddingTop: insets.top, opacity: barOpacity }]}>
        <Text numberOfLines={1} style={styles.topTitle}>{shop.name}</Text>
      </Animated.View>
      <Press accessibilityLabel={strings.back} onPress={() => router.back()} style={[styles.back, { top: insets.top + 8 }]}>
        <Icon name="chevron-left" size={24} />
      </Press>
      <OrderBar {...summary(cart, menu)} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: colors.page },
  map: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden', backgroundColor: '#EBDACC' },
  world: { position: 'absolute', left: 0, top: 0, ...WORLD, transformOrigin: '0 0' },
  fade: { position: 'absolute', top: 0, left: 0, right: 0, backgroundImage: 'linear-gradient(to bottom, rgba(253, 251, 247, 0.92), rgba(253, 251, 247, 0))' },
  content: { flexGrow: 1 },
  sheet: { flexGrow: 1, paddingHorizontal: 15, paddingTop: 8, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.page, boxShadow: '0 -2px 12px rgba(56, 46, 40, 0.12)' },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#E8DFD1' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 10 },
  thumb: { width: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.greenSoft },
  thumbImage: { width: 44, height: 50 },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 20, lineHeight: 26, color: colors.text },
  heart: { width: 48, height: 48, marginRight: -6, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  heartActive: { backgroundColor: colors.claySoft },
  facts: { gap: 7, marginTop: 8, marginBottom: 10 },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  factText: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colors.muted },
  status: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7, backgroundColor: '#D2AE99' },
  statusClosed: { backgroundColor: colors.cream },
  statusText: { fontFamily: fonts.bold, fontSize: 12.5, lineHeight: 17, color: colors.text },
  halal: { fontFamily: fonts.bold, color: colors.greenDark },
  closedNote: { padding: 12, borderRadius: 12, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text, backgroundColor: colors.cream },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  photo: { width: 58, height: 58, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  photoImage: { width: 54, height: 46 },
  name: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  note: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18, color: colors.muted },
  price: { marginTop: 1, fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text, fontVariant: ['tabular-nums'] },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'center', paddingLeft: 76, paddingRight: 16, backgroundColor: colors.page, boxShadow: '0 2px 8px rgba(56, 46, 40, 0.08)' },
  topTitle: { fontFamily: fonts.title, fontSize: 17, lineHeight: 23, color: colors.text },
  back: { position: 'absolute', left: 15, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, boxShadow: '0 2px 8px rgba(56, 46, 40, 0.16)' },
});
