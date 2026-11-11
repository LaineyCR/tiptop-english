/** Random order of 0..n-1 that is never the original order (when n > 1 and words differ). */
export function shuffleNotSorted(n: number, rand: () => number = Math.random): number[] {
  const idx = Array.from({ length: n }, (_, k) => k);
  if (n < 2) return idx;
  for (let tries = 0; tries < 20; tries++) {
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j]!, idx[i]!]; }
    if (idx.some((v, k) => v !== k)) return idx;
  }
  return [...idx.slice(1), idx[0]!];
}
