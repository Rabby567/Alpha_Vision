// ============================================================
// MOVING AVERAGES
// AlphaVision Indicator Engine
// ============================================================

export function calculateSMA(
  closes: number[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = Array(closes.length).fill(null);

  if (period < 1 || period > closes.length) {
    return result;
  }

  let sum = 0;

  for (let i = 0; i < closes.length; i += 1) {
    sum += closes[i];

    if (i >= period) {
      sum -= closes[i - period];
    }

    if (i >= period - 1) {
      result[i] = sum / period;
    }
  }

  return result;
}

export function calculateEMA(
  closes: number[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = Array(closes.length).fill(null);

  if (period < 1 || period > closes.length) {
    return result;
  }

  const multiplier = 2 / (period + 1);

  let previousEma: number | null = null;

  for (let i = 0; i < closes.length; i += 1) {
    if (i < period - 1) {
      continue;
    }

    if (i === period - 1) {
      let sum = 0;

      for (let j = 0; j < period; j += 1) {
        sum += closes[j];
      }

      previousEma = sum / period;
      result[i] = previousEma;
      continue;
    }

    previousEma =
      (closes[i] - (previousEma ?? closes[i])) * multiplier +
      (previousEma ?? closes[i]);

    result[i] = previousEma;
  }

  return result;
}
