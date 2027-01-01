import { Animated, PanResponder } from 'react-native';

import { easeOut } from '@/components/motion';
import { centerOn, clampView, fitScale, type Size, type View } from './bounds';

/** Posisi peta di layar: digeser jari, meluncur saat dilepas, dan terbang ke satu titik. */
export function createCamera() {
  const values = { x: new Animated.Value(0), y: new Animated.Value(0), scale: new Animated.Value(1) };
  const now: View = { x: 0, y: 0, scale: 1 };
  let screen: Size | null = null;
  let from = { x: 0, y: 0 };
  // Animasi berjalan di native, jadi posisi terakhirnya dipantau di sini.
  for (const key of ['x', 'y', 'scale'] as const) values[key].addListener(({ value }) => { now[key] = value; });

  const jump = (view: View) => {
    for (const key of ['x', 'y', 'scale'] as const) values[key].setValue(view[key]);
  };
  const fly = (view: View, duration = 600) =>
    Animated.parallel((['x', 'y', 'scale'] as const).map((key) => Animated.timing(values[key], { toValue: view[key], ...easeOut(duration) }))).start();

  const pan = PanResponder.create({
    // Ketukan pada label toko tetap sampai ke labelnya.
    onMoveShouldSetPanResponder: (_, g) => Math.hypot(g.dx, g.dy) > 6,
    onPanResponderGrant: () => {
      from = { x: now.x, y: now.y };
      values.x.stopAnimation((x) => { from.x = x; });
      values.y.stopAnimation((y) => { from.y = y; });
      values.scale.stopAnimation();
    },
    onPanResponderMove: (_, g) => {
      if (screen) jump(clampView({ x: from.x + g.dx, y: from.y + g.dy, scale: now.scale }, screen));
    },
    // Jarak 200 ms kecepatan jari dalam 600 ms cubic ease-out membuat kecepatan awalnya sama dengan jari.
    onPanResponderRelease: (_, g) => {
      if (screen) fly(clampView({ x: now.x + g.vx * 200, y: now.y + g.vy * 200, scale: now.scale }, screen));
    },
    onPanResponderTerminationRequest: () => false,
  });

  return {
    values,
    panHandlers: pan.panHandlers,
    /** Ukuran layar berubah. Yang pertama kali membuka peta dengan mendekat dari jauh. */
    resize(size: Size, target: { x: number; y: number }) {
      const first = !screen;
      screen = size;
      if (!first) return jump(clampView(now, size));
      jump(centerOn(target, fitScale(size), size));
      fly(centerOn(target, 1, size), 900);
    },
    focus(target: { x: number; y: number }) {
      if (screen) fly(centerOn(target, 1, screen));
    },
    /** Memperbesar atau memperkecil di sekitar titik tengah layar. */
    zoom(scale: number) {
      if (!screen) return;
      const cx = screen.width / 2, cy = screen.height * 0.45;
      fly(centerOn({ x: (cx - now.x) / now.scale, y: (cy - now.y) / now.scale }, scale, screen), 420);
    },
  };
}
