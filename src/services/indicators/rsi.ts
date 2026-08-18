// ============================================================
// RSI
// AlphaVision Indicator Engine
// Standard Wilder-style RSI
// ============================================================

export function calculateRSI(
  closes: number[],
  period = 14
): (number | null)[] {
  const result: (number | null)[] = Array(closes.length).fill(null);

  if (period < 1 || closes.length <= period) {
    return result;
  }

  let gainSum = 0;
  let lossSum = 0;

  for (let i = 1; i <= period; i += 1) {
    const change = closes[i] - closes[i - 1];

    if (change >= 0) {
      gainSum += change;
    } else {
      lossSum += Math.abs(change);
    }
  }

  let averageGain = gainSum / period;
  let averageLoss = lossSum / period;

  result[period] = toRSI(averageGain, averageLoss);

  for (let i = period + 1; i < closes.length; i += 1) {
    const change = closes[i] - closes[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    averageGain =
      ((averageGain * (period - 1)) + gain) / period;

    averageLoss =
      ((averageLoss * (period - 1)) + loss) / period;

    result[i] = toRSI(averageGain, averageLoss);
  }

  return result;
}

function toRSI(
  averageGain: number,
  averageLoss: number
): number {
  if (averageLoss === 0) {
    return averageGain === 0 ? 50 : 100;
  }

  const relativeStrength = averageGain / averageLoss;
  return 100 - 100 / (1 + relativeStrength);
}
