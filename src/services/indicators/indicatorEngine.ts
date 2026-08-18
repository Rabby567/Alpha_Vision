// ============================================================
// INDICATOR ENGINE
// AlphaVision Trading Platform
//
// Central calculation layer.
// PriceChart should render results; it should not own the
// indicator formulas.
// ============================================================

import { calculateEMA, calculateSMA } from "./movingAverages";
import { calculateRSI } from "./rsi";
import {
  calculateMACD,
  type MACDPoint,
  type MACDSettings,
} from "./macd";

export type IndicatorEngineSettings = {
  smaPeriod: number;
  emaPeriod: number;
  rsiPeriod: number;
  macd: MACDSettings;
};

export type IndicatorEnginePoint = {
  sma: number | null;
  ema: number | null;
  rsi: number | null;
  macd: MACDPoint;
};

const DEFAULT_SETTINGS: IndicatorEngineSettings = {
  smaPeriod: 20,
  emaPeriod: 50,
  rsiPeriod: 14,
  macd: {
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
  },
};

export function calculateIndicatorEngine(
  closes: number[],
  settings: Partial<IndicatorEngineSettings> = {}
): IndicatorEnginePoint[] {
  const merged = {
    ...DEFAULT_SETTINGS,
    ...settings,
    macd: {
      ...DEFAULT_SETTINGS.macd,
      ...(settings.macd ?? {}),
    },
  };

  const sma = calculateSMA(closes, merged.smaPeriod);
  const ema = calculateEMA(closes, merged.emaPeriod);
  const rsi = calculateRSI(closes, merged.rsiPeriod);
  const macd = calculateMACD(closes, merged.macd);

  return closes.map((_, index) => ({
    sma: sma[index] ?? null,
    ema: ema[index] ?? null,
    rsi: rsi[index] ?? null,
    macd: macd[index] ?? {
      macd: null,
      signal: null,
      histogram: null,
    },
  }));
}

export { DEFAULT_SETTINGS as DEFAULT_INDICATOR_SETTINGS };
