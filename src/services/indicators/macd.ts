// ============================================================
// MACD
// AlphaVision Indicator Engine
// Default: 12 / 26 / 9
// ============================================================

import { calculateEMA } from "./movingAverages";

export type MACDPoint = {
  macd: number | null;
  signal: number | null;
  histogram: number | null;
};

export type MACDSettings = {
  fastPeriod: number;
  slowPeriod: number;
  signalPeriod: number;
};

export function calculateMACD(
  closes: number[],
  settings: MACDSettings = {
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
  }
): MACDPoint[] {
  const { fastPeriod, slowPeriod, signalPeriod } = settings;

  const fast = calculateEMA(closes, fastPeriod);
  const slow = calculateEMA(closes, slowPeriod);

  const macdValues: (number | null)[] = Array(closes.length).fill(null);

  for (let i = 0; i < closes.length; i += 1) {
    if (fast[i] !== null && slow[i] !== null) {
      macdValues[i] = fast[i]! - slow[i]!;
    }
  }

  const compactMacd = macdValues.filter(
    (value): value is number => value !== null
  );

  const compactSignal = calculateEMA(
    compactMacd,
    signalPeriod
  );

  const result: MACDPoint[] = Array(closes.length)
    .fill(null)
    .map(() => ({
      macd: null,
      signal: null,
      histogram: null,
    }));

  let compactIndex = 0;

  for (let i = 0; i < closes.length; i += 1) {
    if (macdValues[i] === null) {
      continue;
    }

    const macdValue = macdValues[i];
    const signalValue = compactSignal[compactIndex];

    result[i] = {
      macd: macdValue,
      signal: signalValue,
      histogram:
        signalValue === null
          ? null
          : macdValue! - signalValue,
    };

    compactIndex += 1;
  }

  return result;
}
