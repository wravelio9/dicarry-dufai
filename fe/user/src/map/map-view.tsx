import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Press } from '@/components/motion';
import { shops, type Shop } from '@/shops/data';
import { strings } from '@/strings';
import { colors } from '@/theme';
import { createCamera } from './camera';
import { ShopLabel } from './shop-label';
import { me, place, WORLD } from './world';

type Props = { results: Shop[]; selected: { id: string } | null; /** Jarak tombol dari bawah layar. */ controlsBottom: number };

const targetOf = (selected: Props['selected']) => {
  const shop = shops.find((s) => s.id === selected?.id);
  return shop ? place(shop.lot) : me;
};

// shortcut: peta ilustrasi dengan petak tetap, ganti ke MapLibre saat toko memakai koordinat asli.
export function MapView({ results, selected, controlsBottom }: Props) {
  const [camera] = useState(createCamera);
  const [counterScale] = useState(() => camera.values.scale.interpolate({ inputRange: [0.65, 1, 1.4], outputRange: [1.35, 1, 0.71] }));
  const [far, setFar] = useState(false);
  const [focused, setFocused] = useState(selected);
  if (focused !== selected) {
    setFocused(selected);
    setFar(false);
  }

  useEffect(() => {
    if (selected) camera.focus(targetOf(selected));
  }, [camera, selected]);

  return (
    <View style={styles.screen} onLayout={(e) => camera.resize(e.nativeEvent.layout, targetOf(selected))} {...camera.panHandlers}>
      <Animated.View
        style={[styles.world, { transform: [{ translateX: camera.values.x }, { translateY: camera.values.y }, { scale: camera.values.scale }] }]}>
        <Image source={require('../../assets/art/map.webp')} fadeDuration={0} style={styles.image} />
        {shops.map((s) => (
          <ShopLabel key={s.id} shop={s} shown={results.includes(s)} active={s.id === selected?.id} compact={far} counterScale={counterScale} />
        ))}
      </Animated.View>
      <View pointerEvents="box-none" style={[styles.controls, { bottom: controlsBottom }]}>
        <Press
          accessibilityLabel={far ? strings.map.zoomIn : strings.map.zoomOut}
          onPress={() => { camera.zoom(far ? 1 : 0); setFar(!far); }}
          style={styles.control}>
          <Icon name={far ? 'plus' : 'minus'} color={colors.green} />
        </Press>
        <Press accessibilityLabel={strings.map.locate} onPress={() => { camera.focus(me); setFar(false); }} style={styles.control}>
          <Icon name="locate" color={colors.green} />
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { ...StyleSheet.absoluteFill, overflow: 'hidden', backgroundColor: '#EBDACC', userSelect: 'none' },
  world: { position: 'absolute', left: 0, top: 0, ...WORLD, transformOrigin: '0 0' },
  image: WORLD,
  controls: { position: 'absolute', right: 15, gap: 8 },
  control: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card, boxShadow: '0 2px 8px rgba(56, 46, 40, 0.18)' },
});
