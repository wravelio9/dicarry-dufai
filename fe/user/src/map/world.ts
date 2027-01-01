/** Ukuran ilustrasi peta dalam dp, dengan pembeli di titik `me`. */
export const WORLD = { width: 1000, height: 1300 };
export const me = { x: 500, y: 640 };

/** Koordinat lantai isometrik ke posisi di ilustrasi, relatif ke pembeli. */
export const iso = (i: number, j: number) => ({ x: (i - j) * 0.866, y: (i + j) * 0.5 });

export const place = ([i, j]: readonly [number, number]) => {
  const p = iso(i, j);
  return { x: me.x + p.x, y: me.y + p.y };
};
