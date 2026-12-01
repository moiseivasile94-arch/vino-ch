/** Must density and sugar scales. SG = specific gravity at 20 °C (water = 1.000). */

/** Oechsle degrees from specific gravity: °Oe = (SG − 1) × 1000. */
export function oechsleFromSg(sg: number): number {
  return (sg - 1) * 1000;
}

/** Specific gravity from Oechsle degrees. */
export function sgFromOechsle(oechsle: number): number {
  return 1 + oechsle / 1000;
}

/** °Brix from specific gravity (polynomial fit used in brewing and winemaking; good for 0–35 °Brix). */
export function brixFromSg(sg: number): number {
  return ((182.4601 * sg - 775.6821) * sg + 1262.7794) * sg - 669.5622;
}

/** Specific gravity from °Brix (inverse approximation, within about 0.0005 of `brixFromSg`). */
export function sgFromBrix(brix: number): number {
  return 1 + brix / (258.6 - (brix / 258.2) * 227.1);
}

export const brixFromOechsle = (oechsle: number) => brixFromSg(sgFromOechsle(oechsle));
export const oechsleFromBrix = (brix: number) => oechsleFromSg(sgFromBrix(brix));

/** Grams of sugar per litre that give 1 % vol of alcohol in the EU/Swiss conversion used for enrichment. */
export const SUGAR_PER_PERCENT_VOL = 16.83;

/** Potential alcohol (% vol) from fermentable sugar in g/L. */
export function potentialAlcohol(sugarGL: number, gramsPerPercent = SUGAR_PER_PERCENT_VOL): number {
  return sugarGL / gramsPerPercent;
}

/** Sugar (g/L) needed for a given alcohol increase (% vol), e.g. for chaptalisation planning. */
export function sugarForAlcohol(percentVol: number, gramsPerPercent = SUGAR_PER_PERCENT_VOL): number {
  return percentVol * gramsPerPercent;
}
