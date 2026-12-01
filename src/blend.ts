/** Blends (tagli): shares, weighted analysis and the 85 % labelling rule. */

export interface BlendPart {
  litres: number;
  vintage?: number | null;
  variety?: string | null;
  /** Analysis values of this part, e.g. { alcohol: 13.2, totalAcidity: 5.6 }. */
  values?: Record<string, number | null | undefined>;
}

export interface Blend {
  litres: number;
  /** Share of each part, 0–100, same order as the input. */
  shares: number[];
  /** Volume-weighted mean of each value, computed only on the parts that have it. */
  values: Record<string, number>;
}

/** Volume and volume-weighted analysis of a blend. Weighted means are a forecast: measure the blend. */
export function blend(parts: BlendPart[]): Blend {
  if (parts.some((p) => !(p.litres > 0))) throw new RangeError("every part needs litres > 0");
  const litres = parts.reduce((s, p) => s + p.litres, 0);
  const sums: Record<string, { v: number; l: number }> = {};
  for (const p of parts) for (const [k, v] of Object.entries(p.values ?? {})) {
    if (v == null) continue;
    const s = (sums[k] ??= { v: 0, l: 0 });
    s.v += v * p.litres; s.l += p.litres;
  }
  return {
    litres,
    shares: parts.map((p) => (litres ? (p.litres / litres) * 100 : 0)),
    values: Object.fromEntries(Object.entries(sums).map(([k, s]) => [k, s.v / s.l])),
  };
}

/** Minimum share (%) of one vintage or one variety to name it on the label (Swiss and EU rule). */
export const LABEL_MIN_SHARE = 85;

export interface LabelCheck { name: string | number | null; share: number; allowed: boolean }

function dominant(parts: BlendPart[], key: "vintage" | "variety"): LabelCheck {
  const total = parts.reduce((s, p) => s + p.litres, 0);
  const byName = new Map<string | number, number>();
  for (const p of parts) { const n = p[key]; if (n != null) byName.set(n, (byName.get(n) ?? 0) + p.litres); }
  let best: [string | number | null, number] = [null, 0];
  for (const [n, l] of byName) if (l > best[1]) best = [n, l];
  const share = total ? (best[1] / total) * 100 : 0;
  return { name: best[0], share, allowed: best[0] != null && share >= LABEL_MIN_SHARE };
}

/** Can the blend carry a vintage on the label? (at least 85 % of one vintage) */
export const vintageCheck = (parts: BlendPart[]) => dominant(parts, "vintage");
/** Can the blend carry a single variety on the label? (at least 85 % of one variety) */
export const varietyCheck = (parts: BlendPart[]) => dominant(parts, "variety");

/** Litres of a second wine you can add and still keep at least `minShare` % of the first. */
export function maxAddition(baseLitres: number, minShare = LABEL_MIN_SHARE): number {
  return (baseLitres * (100 - minShare)) / minShare;
}
