import { describe, expect, it } from "vitest";
import { bottlesFromVolume, checkLegalLimits, freeSo2ForMolecular, maxTotalSo2, maxVolatileAcidity, metabisulphiteAddition, quantityForDose, so2FromDose, so2Molecular } from "./index";

describe("SO2", () => {
  it("molecular SO2 from free SO2 and pH", () => {
    expect(so2Molecular(30, 3.5)).toBeCloseTo(0.6, 1);
    expect(so2Molecular(17, 3.54)).toBeCloseTo(0.311, 3);
  });
  it("free SO2 for a molecular target is the inverse", () => {
    expect(so2Molecular(freeSo2ForMolecular(0.5, 3.4), 3.4)).toBeCloseTo(0.5, 6);
  });
  it("metabisulphite for +10 mg/L on 1000 L is about 17 g", () => {
    const a = metabisulphiteAddition(20, 30, 1000);
    expect(a.productGrams).toBeCloseTo(17.4, 1);
    expect(a.doseGHl).toBeCloseTo(1.74, 2);
  });
  it("accounts for the share that binds", () => {
    expect(metabisulphiteAddition(10, 20, 1000, 0.5).so2MgL).toBe(20);
    expect(metabisulphiteAddition(30, 20, 1000).productGrams).toBe(0);
  });
  it("SO2 brought by a dose", () => { expect(so2FromDose(10)).toBeCloseTo(57.6, 1); });
});

describe("legal limits", () => {
  it("total SO2", () => {
    expect(maxTotalSo2("red", 1.3)).toBe(150);
    expect(maxTotalSo2("red", 6)).toBe(200);
    expect(maxTotalSo2("white", 2)).toBe(200);
    expect(maxTotalSo2("rose", 8)).toBe(250);
    expect(maxTotalSo2("sparkling")).toBe(185);
  });
  it("volatile acidity", () => { expect(maxVolatileAcidity("red")).toBe(1.2); expect(maxVolatileAcidity("rose")).toBe(1.08); });
  it("flags a red over the total SO2 limit", () => {
    expect(checkLegalLimits({ type: "red", totalSo2: 184, volatileAcidity: 1.1, residualSugar: 1.3 })).toEqual({ ok: false, problems: ["total SO2 184 mg/L over the 150 mg/L limit"] });
    expect(checkLegalLimits({ type: "rose", volatileAcidity: 1.16 }).ok).toBe(false);
  });
});

describe("cellar arithmetic", () => {
  it("quantity for a dose", () => { expect(quantityForDose(35, 1000)).toBe(350); });
  it("bottles from volume", () => { expect(bottlesFromVolume(1000)).toEqual({ bottles: 1333, leftoverLitres: 0.25 }); });
});
