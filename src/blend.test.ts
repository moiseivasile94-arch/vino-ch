import { describe, expect, it } from "vitest";
import { blend, maxAddition, varietyCheck, vintageCheck } from "./blend";

describe("blend", () => {
  it("shares and weighted values", () => {
    const b = blend([{ litres: 3000, values: { alcohol: 12.72, acidity: 6.17 } }, { litres: 1000, values: { alcohol: 13.54 } }]);
    expect(b.litres).toBe(4000);
    expect(b.shares).toEqual([75, 25]);
    expect(b.values.alcohol).toBeCloseTo(12.925, 3);
    expect(b.values.acidity).toBeCloseTo(6.17, 6);
  });
  it("rejects empty parts", () => { expect(() => blend([{ litres: 0 }])).toThrow(); });
});

describe("labelling 85 % rule", () => {
  it("topping up 2600 L with 20 L of an older vintage keeps the vintage", () => {
    const v = vintageCheck([{ litres: 2600, vintage: 2026 }, { litres: 20, vintage: 2019 }]);
    expect(v.name).toBe(2026);
    expect(v.share).toBeCloseTo(99.24, 2);
    expect(v.allowed).toBe(true);
  });
  it("a 60/40 blend of two vintages cannot carry a vintage", () => {
    expect(vintageCheck([{ litres: 3000, vintage: 2023 }, { litres: 2000, vintage: 2026 }]).allowed).toBe(false);
  });
  it("variety share", () => {
    expect(varietyCheck([{ litres: 900, variety: "Merlot" }, { litres: 100, variety: "Cabernet" }]).allowed).toBe(true);
  });
  it("max addition keeping 85 %", () => { expect(maxAddition(850)).toBeCloseTo(150, 6); });
});
