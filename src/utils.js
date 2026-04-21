export const BERRY = '฿';

export const fmt = (v) => `${BERRY}${Math.round(v).toLocaleString('en-US')}`;

export const fmtS = (v) => {
  if (v >= 1000000) return `${BERRY}${(v / 1000000).toFixed(1)}M`;
  if (v >= 1000)    return `${BERRY}${(v / 1000).toFixed(1)}k`;
  return `${BERRY}${Math.round(v)}`;
};
