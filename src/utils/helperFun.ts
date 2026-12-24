// whole number >= 1; anything else falls back to the default
export const toPositiveInt = (value: unknown, fallback: number): number => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : fallback;
};
