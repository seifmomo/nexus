export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function pad(value: number, length = 2): string {
  return String(Math.max(0, Math.round(value))).padStart(length, '0');
}

/** Deterministic pseudo-random generator so layouts stay stable between renders. */
export function createRandom(seed = 1337): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}
