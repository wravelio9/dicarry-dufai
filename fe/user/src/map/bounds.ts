import { WORLD } from './world.ts';

export type Size = { width: number; height: number };
export type View = { x: number; y: number; scale: number };

/** Skala terkecil yang masih menutup seluruh layar. */
export const fitScale = (screen: Size) => Math.max(screen.width / WORLD.width, screen.height / WORLD.height);

/** Menahan peta supaya tepinya tidak pernah masuk ke layar. */
export function clampView({ x, y, scale }: View, screen: Size): View {
  const s = Math.max(scale, fitScale(screen));
  return {
    x: Math.min(0, Math.max(screen.width - WORLD.width * s, x)),
    y: Math.min(0, Math.max(screen.height - WORLD.height * s, y)),
    scale: s,
  };
}

/** Meletakkan satu titik peta di tengah layar, sedikit ke atas karena bagian bawah tertutup lembar daftar. */
export const centerOn = (point: { x: number; y: number }, scale: number, screen: Size) => {
  const s = Math.max(scale, fitScale(screen));
  return clampView({ x: screen.width / 2 - point.x * s, y: screen.height * 0.45 - point.y * s, scale: s }, screen);
};
