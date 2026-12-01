# vino-ch

Small, dependency-free TypeScript calculations for wine cellars, written by a winemaker for small and medium wineries.

Most small wineries keep their cellar records on paper and in spreadsheets. The everyday numbers are always the same: how much metabisulphite to add, whether the molecular SO2 protects the wine, whether an analysis is inside the legal limits. This library puts those formulas in one tested place, so anyone building tools for small wineries can reuse them.

## What's inside

- `so2Molecular(free, pH)` and `freeSo2ForMolecular(target, pH)`: molecular SO2 (pKa 1.81).
- `metabisulphiteAddition(currentFree, targetFree, litres, freeShare?)`: grams of potassium metabisulphite to weigh.
- `so2FromDose(doseGHl)`: SO2 brought by a dose in g/hL.
- `maxTotalSo2(type, residualSugar)` and `maxVolatileAcidity(type)`: legal limits for still wines (Swiss ordinance, aligned with EU rules).
- `checkLegalLimits(analysis)`: flags total SO2 and volatile acidity over the limit.
- `quantityForDose(dosePerHl, litres)` and `bottlesFromVolume(litres, format)`: everyday cellar arithmetic.

```ts
import { metabisulphiteAddition, checkLegalLimits } from "vino-ch";

metabisulphiteAddition(20, 30, 1000);          // so2MgL 10, productGrams ≈ 17.4, doseGHl ≈ 1.74
checkLegalLimits({ type: "red", totalSo2: 184 }); // { ok: false, problems: ["total SO2 184 mg/L over the 150 mg/L limit"] }
```

## Limits and responsibility

The legal limits cover ordinary still and quality sparkling wines. Late-harvest, sweet and liqueur wines have their own limits. Always check the law in force and your lab results: this library helps with arithmetic, it does not replace the winemaker's judgement.

## Roadmap

- Swiss cellar register (CSCV) helpers: yearly volumes sold and stock by category.
- Acidification and deacidification limits.
- Sugar scales (Oechsle, Brix, Babo) and potential alcohol.

Contributions from winemakers and developers are welcome: open an issue with the calculation you need and a reference.

## Italiano

Calcoli di cantina per piccole e medie cantine: SO2 molecolare, aggiunte di metabisolfito, limiti di legge svizzeri (allineati all'UE). Licenza MIT.

## License

MIT © 2026 Vasile Moisei
