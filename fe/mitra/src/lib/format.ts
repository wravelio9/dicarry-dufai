export const rupiah = (n: number) => `${n < 0 ? '-' : ''}Rp${Math.abs(n).toLocaleString('id-ID')}`;

/** 112 -> "1.52" */
export const countdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}.${String(seconds % 60).padStart(2, '0')}`;

export const clock = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};
