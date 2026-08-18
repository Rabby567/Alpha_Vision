// ============================================================
// SIGNAL ENGINE
// AlphaVision Trading Platform
//
// Phase 3 — Strict Confluence + Clean Historical Signals
//
// Score weights:
//   SMA/EMA crossover / trend ±30 / ±15
//   Price vs EMA            ±20
//   Candle confirmation     ±15
//   RSI confirmation        ±15
//   MACD confirmation       ±20
//
// Total range: -100 ... +100
//
// Signal rules:
//   BUY         -> score >= 55 + at least 3 bullish confirmations
//   STRONG BUY  -> score >= 80 + at least 4 bullish confirmations
//   SELL        -> score <= -55 + at least 3 bearish confirmations
//   STRONG SELL -> score <= -80 + at least 4 bearish confirmations
//   Otherwise   -> HOLD
//
// Historical markers:
//   - HOLD does not create a marker.
//   - Repeated same-direction signals are suppressed.
//   - A new signal is allowed after the previous signal direction
//     is invalidated/reversed.
//   - A 5-candle cooldown is also applied to prevent noise.
//
// Important:
//   The cooldown is ONLY for historical chart markers.
//   It does NOT change the live/current signal.
// ============================================================

import type { IndicatorEnginePoint } from "./indicatorEngine";

export type SignalAction =
  | "STRONG BUY"
  | "BUY"
  | "HOLD"
  | "SELL"
  | "STRONG SELL";

export type SignalBreakdown = {
  smaEma: number;
  priceVsEma: number;
  candle: number;
  rsi: number;
  macd: number;
};

export type SignalResult = {
  action: SignalAction;
  score: number;
  breakdown: SignalBreakdown;

  // Number of indicators confirming the dominant direction.
  confirmationCount: number;
  bullishConfirmations: number;
  bearishConfirmations: number;

  // True only when score + confirmation rules are satisfied.
  isConfirmed: boolean;
};

export type SignalCandle = {
  open: number;
  close: number;
};

// Signal policy. Keep these values centralized so later strategy tuning
// does not require editing the scoring functions.
const MIN_CONFIRMATIONS = 3;
const STRONG_CONFIRMATIONS = 4;

const BUY_THRESHOLD = 55;
const SELL_THRESHOLD = -55;

const STRONG_BUY_THRESHOLD = 80;
const STRONG_SELL_THRESHOLD = -80;

// Historical marker cooldown.
// This affects chart markers only, not calculateSignal().
const MIN_SIGNAL_GAP = 5;

const EMPTY_BREAKDOWN: SignalBreakdown = {
  smaEma: 0,
  priceVsEma: 0,
  candle: 0,
  rsi: 0,
  macd: 0,
};

function emptySignal(): SignalResult {
  return {
    action: "HOLD",
    score: 0,
    breakdown: { ...EMPTY_BREAKDOWN },
    confirmationCount: 0,
    bullishConfirmations: 0,
    bearishConfirmations: 0,
    isConfirmed: false,
  };
}

// ============================================================
// CURRENT / LIVE SIGNAL
//
// This function is intentionally independent of historical
// marker de-duplication. The latest candle should always show
// its actual calculated state.
// ============================================================

export function calculateSignal(
  candles: SignalCandle[],
  indicators: IndicatorEnginePoint[],
  index: number
): SignalResult {
  const current = candles[index];
  const currentIndicator = indicators[index];
  const previousIndicator = indicators[index - 1];

  if (!current || !currentIndicator || !previousIndicator) {
    return emptySignal();
  }

  const breakdown: SignalBreakdown = {
    smaEma: calculateSmaEmaScore(
      previousIndicator.sma,
      previousIndicator.ema,
      currentIndicator.sma,
      currentIndicator.ema
    ),

    priceVsEma: calculatePriceVsEmaScore(
      current.close,
      currentIndicator.ema
    ),

    candle: calculateCandleScore(
      current.open,
      current.close
    ),

    rsi: calculateRsiScore(currentIndicator.rsi),

    macd: calculateMacdScore(currentIndicator),
  };

  const score = clamp(
    breakdown.smaEma +
      breakdown.priceVsEma +
      breakdown.candle +
      breakdown.rsi +
      breakdown.macd,
    -100,
    100
  );

  const bullishConfirmations = countPositive(breakdown);
  const bearishConfirmations = countNegative(breakdown);

  const confirmationCount = Math.max(
    bullishConfirmations,
    bearishConfirmations
  );

  const action = scoreToAction(
    score,
    bullishConfirmations,
    bearishConfirmations
  );

  return {
    action,
    score,
    breakdown,
    confirmationCount,
    bullishConfirmations,
    bearishConfirmations,
    isConfirmed: action !== "HOLD",
  };
}

// ============================================================
// HISTORICAL SIGNALS
//
// Only fresh actionable signals are returned as actionable.
// Repeated same-direction signals are converted to HOLD.
//
// Example:
//
//   BUY
//   BUY  -> HOLD
//   BUY  -> HOLD
//   HOLD
//   BUY  -> HOLD if still the same active trend
//
// A new marker becomes possible after the previous signal has
// been invalidated by HOLD or replaced by the opposite direction.
// ============================================================

export function calculateHistoricalSignals(
  candles: SignalCandle[],
  indicators: IndicatorEnginePoint[]
): SignalResult[] {
  const results: SignalResult[] = [];

  // Never read beyond the shorter input array. This keeps the chart
  // stable while realtime candle/indicator arrays are being updated.
  const length = Math.min(
    candles.length,
    indicators.length
  );

  let lastEmittedSignalIndex = -Infinity;
  let lastEmittedDirection: "BUY" | "SELL" | null = null;

  let directionInvalidated = true;

  for (let index = 0; index < length; index += 1) {
    const result = calculateSignal(
      candles,
      indicators,
      index
    );

    // HOLD invalidates the previous active direction.
    if (result.action === "HOLD") {
      directionInvalidated = true;
      results.push(result);
      continue;
    }

    const direction = getSignalDirection(result.action);

    if (direction === null) {
      results.push(result);
      continue;
    }

    const enoughGap =
      index - lastEmittedSignalIndex >= MIN_SIGNAL_GAP;

    const directionChanged =
      lastEmittedDirection !== null &&
      direction !== lastEmittedDirection;

    const canEmit =
      directionInvalidated ||
      directionChanged;

    if (!enoughGap || !canEmit) {
      results.push({
        ...result,
        action: "HOLD",
        isConfirmed: false,
      });
      continue;
    }

    results.push(result);

    lastEmittedSignalIndex = index;
    lastEmittedDirection = direction;
    directionInvalidated = false;
  }

  return results;
}

// ============================================================
// SMA / EMA
//
// Crossover receives the strongest trend score.
// Existing trend receives a smaller directional score.
// ============================================================

function calculateSmaEmaScore(
  previousSma: number | null,
  previousEma: number | null,
  currentSma: number | null,
  currentEma: number | null
): number {
  if (
    previousSma === null ||
    previousEma === null ||
    currentSma === null ||
    currentEma === null
  ) {
    return 0;
  }

  const bullishCross =
    previousSma <= previousEma &&
    currentSma > currentEma;

  const bearishCross =
    previousSma >= previousEma &&
    currentSma < currentEma;

  if (bullishCross) return 30;
  if (bearishCross) return -30;

  if (currentSma > currentEma) return 15;
  if (currentSma < currentEma) return -15;

  return 0;
}

// ============================================================
// PRICE VS EMA
// ============================================================

function calculatePriceVsEmaScore(
  close: number,
  ema: number | null
): number {
  if (ema === null) return 0;

  if (close > ema) return 20;
  if (close < ema) return -20;

  return 0;
}

// ============================================================
// CANDLE CONFIRMATION
//
// Bullish candle = positive confirmation.
// Bearish candle = negative confirmation.
// Doji = neutral.
// ============================================================

function calculateCandleScore(
  open: number,
  close: number
): number {
  if (close > open) return 15;
  if (close < open) return -15;

  return 0;
}

// ============================================================
// RSI
//
// Momentum confirmation only.
//
// 55–69  -> bullish
// 31–45  -> bearish
// 46–54  -> neutral
// >=70   -> neutral until reversal logic is added
// <=30   -> neutral until reversal logic is added
// ============================================================

function calculateRsiScore(
  rsi: number | null
): number {
  if (rsi === null) return 0;

  if (rsi >= 55 && rsi < 70) return 15;
  if (rsi <= 45 && rsi > 30) return -15;

  return 0;
}

// ============================================================
// MACD
//
// Bullish only when MACD is above signal AND histogram > 0.
// Bearish only when MACD is below signal AND histogram < 0.
// ============================================================

function calculateMacdScore(
  indicator: IndicatorEnginePoint
): number {
  const {
    macd,
    signal,
    histogram,
  } = indicator.macd;

  if (
    macd === null ||
    signal === null ||
    histogram === null
  ) {
    return 0;
  }

  if (
    macd > signal &&
    histogram > 0
  ) {
    return 20;
  }

  if (
    macd < signal &&
    histogram < 0
  ) {
    return -20;
  }

  return 0;
}

// ============================================================
// ACTION CLASSIFICATION
//
// Confirmation is mandatory. Score alone can never create
// BUY/SELL.
// ============================================================

function scoreToAction(
  score: number,
  bullishConfirmations: number,
  bearishConfirmations: number
): SignalAction {
  // Strong bullish signal.
  if (
    score >= STRONG_BUY_THRESHOLD &&
    bullishConfirmations >= STRONG_CONFIRMATIONS &&
    bullishConfirmations > bearishConfirmations
  ) {
    return "STRONG BUY";
  }

  // Normal bullish signal.
  if (
    score >= BUY_THRESHOLD &&
    bullishConfirmations >= MIN_CONFIRMATIONS &&
    bullishConfirmations > bearishConfirmations
  ) {
    return "BUY";
  }

  // Strong bearish signal.
  if (
    score <= STRONG_SELL_THRESHOLD &&
    bearishConfirmations >= STRONG_CONFIRMATIONS &&
    bearishConfirmations > bullishConfirmations
  ) {
    return "STRONG SELL";
  }

  // Normal bearish signal.
  if (
    score <= SELL_THRESHOLD &&
    bearishConfirmations >= MIN_CONFIRMATIONS &&
    bearishConfirmations > bullishConfirmations
  ) {
    return "SELL";
  }

  return "HOLD";
}

// Returns the absolute strength of a directional score.
// A HOLD signal can still have a meaningful directional bias, so
// callers may display this as research context without changing the action.
export function getSignalStrength(score: number): number {
  return Math.min(100, Math.abs(score));
}

export type SignalExplanationItem = {
  key: keyof SignalBreakdown;
  label: string;
  score: number;
  state: "BULLISH" | "BEARISH" | "NEUTRAL";
};

export function getSignalExplanation(
  result: SignalResult
): SignalExplanationItem[] {
  const items: Array<{
    key: keyof SignalBreakdown;
    label: string;
  }> = [
    { key: "smaEma", label: "SMA/EMA" },
    { key: "priceVsEma", label: "Price/EMA" },
    { key: "candle", label: "Candle" },
    { key: "rsi", label: "RSI" },
    { key: "macd", label: "MACD" },
  ];

  return items.map(({ key, label }) => {
    const score = result.breakdown[key];

    return {
      key,
      label,
      score,
      state:
        score > 0
          ? "BULLISH"
          : score < 0
            ? "BEARISH"
            : "NEUTRAL",
    };
  });
}

export function getSignalBias(
  result: SignalResult
): "BULLISH" | "BEARISH" | "MIXED" {
  if (
    result.bullishConfirmations >
    result.bearishConfirmations
  ) {
    return "BULLISH";
  }

  if (
    result.bearishConfirmations >
    result.bullishConfirmations
  ) {
    return "BEARISH";
  }

  return "MIXED";
}

// ============================================================
// HELPERS
// ============================================================

function getSignalDirection(
  action: SignalAction
): "BUY" | "SELL" | null {
  if (
    action === "BUY" ||
    action === "STRONG BUY"
  ) {
    return "BUY";
  }

  if (
    action === "SELL" ||
    action === "STRONG SELL"
  ) {
    return "SELL";
  }

  return null;
}

function countPositive(
  breakdown: SignalBreakdown
): number {
  return Object.values(breakdown).filter(
    (value) => value > 0
  ).length;
}

function countNegative(
  breakdown: SignalBreakdown
): number {
  return Object.values(breakdown).filter(
    (value) => value < 0
  ).length;
}

function clamp(
  value: number,
  min: number,
  max: number
): number {
  if (!Number.isFinite(value)) return 0;

  return Math.max(
    min,
    Math.min(max, value)
  );
}
