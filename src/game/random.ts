export function shuffle<T>(items: readonly T[]): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * Random permutation where nobody gets their own index.
 * `avoid` lists previous assignments; repeating one of those pairings is avoided when possible.
 */
export function derangement(n: number, avoid: number[][] = []): number[] {
  if (n < 2) throw new Error('A derangement needs at least 2 players');
  const base = Array.from({ length: n }, (_, i) => i);
  let best: number[] = [];
  let bestRepeats = Infinity;
  for (let attempt = 0; attempt < 200; attempt++) {
    const p = shuffle(base);
    if (p.some((v, i) => v === i)) continue;
    const repeats = p.filter((v, i) => avoid.some((prev) => prev[i] === v)).length;
    if (repeats < bestRepeats) {
      best = p;
      bestRepeats = repeats;
      if (repeats === 0) break;
    }
  }
  if (best.length === 0) {
    // Fallback: a simple rotation is always a valid derangement.
    const offset = 1 + Math.floor(Math.random() * (n - 1));
    best = base.map((i) => (i + offset) % n);
  }
  return best;
}
