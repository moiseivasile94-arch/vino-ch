/**
 * vino-ch — small cellar calculations for small and medium wineries.
 * Units: SO2 in mg/L, volumes in litres, acidity in g/L, sugars in g/L.
 */

/** pKa of the first dissociation of SO2 used in practice (about 20 °C, wine-like medium). */
export const PKA_SO2 = 1.81;

/** Molecular SO2 (mg/L) from free SO2 (mg/L) and pH. */
export function so2Molecular(freeSo2: number, pH: number): number {
  return freeSo2 / (1 + 10 ** (pH - PKA_SO2));
}

/** Free SO2 (mg/L) needed to reach a molecular SO2 target (mg/L) at a given pH. */
export function freeSo2ForMolecular(molecularTarget: number, pH: number): number {
  return molecularTarget * (1 + 10 ** (pH - PKA_SO2));
}

/** Theoretical SO2 yield of potassium metabisulphite (K2S2O5): 2 × 64.07 / 222.32 ≈ 0.576. */
export const METABISULPHITE_SO2_YIELD = 0.576;

export interface SulphiteAddition {
  /** SO2 to add, mg/L. */
  so2MgL: number;
  /** Product to weigh, grams. */
  productGrams: number;
  /** Product dose, g/hL. */
  doseGHl: number;
}

/**
 * Potassium metabisulphite needed to raise free SO2 from `currentFree` to `targetFree`.
 * `freeShare` is the share of the added SO2 that stays free (the rest binds right away);
 * 1 = no binding. Typical values for a finished wine are 0.5–0.7: measure your own.
 */
export function metabisulphiteAddition(currentFree: number, targetFree: number, litres: number, freeShare = 1, yieldSo2 = METABISULPHITE_SO2_YIELD): SulphiteAddition {
  if (litres <= 0) throw new RangeError("litres must be > 0");
  if (freeShare <= 0 || freeShare > 1) throw new RangeError("freeShare must be in (0, 1]");
  const so2MgL = Math.max(0, targetFree - currentFree) / freeShare;
  const productGrams = (so2MgL * litres) / 1000 / yieldSo2;
  return { so2MgL, productGrams, doseGHl: (productGrams / litres) * 100 };
}

/** SO2 (mg/L) brought by a dose of product in g/hL with a given SO2 yield. */
export function so2FromDose(doseGHl: number, yieldSo2 = METABISULPHITE_SO2_YIELD): number {
  return doseGHl * 10 * yieldSo2;
}

export type WineType = "red" | "white" | "rose" | "sparkling";

/**
 * Maximum total SO2 (mg/L) for still wines, as in the Swiss ordinance (aligned with EU rules):
 * red 150, white/rosé 200; +50 when residual sugars are ≥ 5 g/L; quality sparkling 185.
 * Special categories (late harvest, sweet wines, liqueur wines) have their own limits: check the law.
 */
export function maxTotalSo2(type: WineType, residualSugarGL = 0): number {
  if (type === "sparkling") return 185;
  const sweet = residualSugarGL >= 5;
  if (type === "red") return sweet ? 200 : 150;
  return sweet ? 250 : 200;
}

/** Maximum volatile acidity (g/L as acetic acid): red 1.20, white and rosé 1.08 (20 and 18 meq/L). */
export function maxVolatileAcidity(type: WineType): number {
  return type === "red" ? 1.2 : 1.08;
}

export interface LegalCheck { ok: boolean; problems: string[] }

/** Check an analysis against the total SO2 and volatile acidity limits. */
export function checkLegalLimits(a: { type: WineType; totalSo2?: number | null; volatileAcidity?: number | null; residualSugar?: number | null }): LegalCheck {
  const problems: string[] = [];
  const so2Max = maxTotalSo2(a.type, a.residualSugar ?? 0);
  if (a.totalSo2 != null && a.totalSo2 > so2Max) problems.push(`total SO2 ${a.totalSo2} mg/L over the ${so2Max} mg/L limit`);
  const vaMax = maxVolatileAcidity(a.type);
  if (a.volatileAcidity != null && a.volatileAcidity > vaMax) problems.push(`volatile acidity ${a.volatileAcidity} g/L over the ${vaMax} g/L limit`);
  return { ok: problems.length === 0, problems };
}

/** Product quantity (grams or millilitres) for a dose per hectolitre on a volume in litres. */
export function quantityForDose(dosePerHl: number, litres: number): number {
  return (dosePerHl * litres) / 100;
}

/** Bottles of a given format (litres) from a volume, rounded down, and the volume left over. */
export function bottlesFromVolume(litres: number, format = 0.75): { bottles: number; leftoverLitres: number } {
  const bottles = Math.floor(litres / format + 1e-9);
  return { bottles, leftoverLitres: Math.round((litres - bottles * format) * 1000) / 1000 };
}
