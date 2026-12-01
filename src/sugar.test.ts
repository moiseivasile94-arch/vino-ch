import { describe, expect, it } from "vitest";
import { brixFromOechsle, brixFromSg, oechsleFromBrix, oechsleFromSg, potentialAlcohol, sgFromBrix, sgFromOechsle, sugarForAlcohol } from "./sugar";

describe("sugar scales", () => {
  it("Oechsle and specific gravity", () => {
    expect(oechsleFromSg(1.09)).toBeCloseTo(90, 6);
    expect(sgFromOechsle(85)).toBeCloseTo(1.085, 6);
  });
  it("Brix from specific gravity", () => {
    expect(brixFromSg(1.0)).toBeCloseTo(0, 0);
    expect(brixFromSg(1.09)).toBeCloseTo(21.6, 0);
  });
  it("Brix and SG round trip", () => {
    for (const b of [10, 18, 22, 26]) expect(brixFromSg(sgFromBrix(b))).toBeCloseTo(b, 0);
  });
  it("Oechsle and Brix", () => {
    expect(brixFromOechsle(90)).toBeCloseTo(21.6, 0);
    expect(oechsleFromBrix(brixFromOechsle(80))).toBeCloseTo(80, 0);
  });
  it("potential alcohol with the 16.83 g/L factor", () => {
    expect(potentialAlcohol(210)).toBeCloseTo(12.48, 2);
    expect(sugarForAlcohol(1)).toBe(16.83);
  });
});
