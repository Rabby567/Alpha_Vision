// ============================================================
// PRICE CHART
// AlphaVision Trading Chart
//
// Responsibilities:
// - Render Binance candles
// - Zoom / Pan / Latest with realtime-safe history mode
// - Crosshair + OHLC tooltip
// - Render SMA / EMA
// - Render BUY / SELL research markers
// - Show current signal strength
//
// Indicator formulas live in:
// services/indicators/movingAverages.ts
// services/indicators/rsi.ts
// services/indicators/macd.ts
// services/indicators/indicatorEngine.ts
// services/indicators/signalEngine.ts
// ============================================================

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";

import {
  calculateIndicatorEngine,
  type IndicatorEnginePoint,
} from "../../services/indicators/indicatorEngine";
import {
  calculateHistoricalSignals,
  calculateSignal,
  getSignalBias,
  getSignalExplanation,
  type SignalAction,
  type SignalResult,
} from "../../services/indicators/signalEngine";

// ============================================================
// TYPES
// ============================================================

export type BinanceCandle = {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  openTime?: number;
  closeTime?: number;
};

export type IndicatorSettings = {
  sma: number[];
  ema: number[];
};

type PriceChartProps = {
  timeframe: string;
  candles: BinanceCandle[];
  indicatorSettings?: IndicatorSettings;
};

type SignalMarker = {
  action: "BUY" | "SELL";
  index: number;
  price: number;
  score: number;
  isStrong: boolean;
};

// ============================================================
// COMPONENT
// ============================================================

export default function PriceChart({
  timeframe,
  candles,
  indicatorSettings,
}: PriceChartProps) {
  // ----------------------------------------------------------
  // Indicator controls
  // ----------------------------------------------------------

  const initialSmaPeriod = indicatorSettings?.sma?.[0] ?? 20;
  const initialEmaPeriod = indicatorSettings?.ema?.[0] ?? 50;

  const [smaEnabled, setSmaEnabled] = useState(
    indicatorSettings?.sma
      ? indicatorSettings.sma.length > 0
      : true
  );

  const [emaEnabled, setEmaEnabled] = useState(
    indicatorSettings?.ema
      ? indicatorSettings.ema.length > 0
      : true
  );

  const [smaPeriod, setSmaPeriod] =
    useState(initialSmaPeriod);

  const [emaPeriod, setEmaPeriod] =
    useState(initialEmaPeriod);

  const [signalsEnabled, setSignalsEnabled] =
    useState(true);

  const [showIndicatorMenu, setShowIndicatorMenu] =
    useState(false);

  // Signal explanation is collapsed by default so the panel
  // stays compact and does not cover the latest candles.
  const [showSignalDetails, setShowSignalDetails] =
    useState(false);

  // ----------------------------------------------------------
  // Chart view
  // ----------------------------------------------------------

  const [visibleCount, setVisibleCount] =
    useState(200);

  const [viewStart, setViewStart] =
    useState(0);

  const [selectedCandle, setSelectedCandle] =
    useState<number | null>(null);

  // Live candle countdown clock. Updates once per second.
  const [currentTimeMs, setCurrentTimeMs] =
    useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setCurrentTimeMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, []);

  const isDragging = useRef(false);
  const dragMoved = useRef(false);
  const dragStartX = useRef(0);
  const dragStartView = useRef(0);

  // True while the chart is following the live/latest candle.
  // Manual historical panning turns this off so WebSocket updates
  // do not interrupt historical research.
  const followLatestRef = useRef(true);

  const svgRef =
    useRef<SVGSVGElement | null>(null);

  const hasData = candles.length > 0;

  const normalizePeriod = (value: number) =>
    Math.max(
      2,
      Math.min(500, Math.round(value))
    );

  const handleSmaPeriodChange = (value: string) => {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      setSmaPeriod(normalizePeriod(parsed));
    }
  };

  const handleEmaPeriodChange = (value: string) => {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      setEmaPeriod(normalizePeriod(parsed));
    }
  };

  // ----------------------------------------------------------
  // Latest / realtime follow behavior
  //
  // Initial load / refresh and timeframe changes always return to
  // the latest candle. A NEW realtime candle only moves the view
  // when the user is already following latest.
  //
  // If the user pans into history, WebSocket updates continue
  // calculating normally but the viewport stays where the user
  // is researching.
  // ----------------------------------------------------------

  const latestCandleKey =
    candles.length > 0
      ? `${candles.length}:${candles[candles.length - 1]?.openTime ?? ""}`
      : "";

  const previousTimeframeRef = useRef(timeframe);
  const previousLatestCandleKeyRef = useRef("");

  useEffect(() => {
    if (!candles.length) return;

    const timeframeChanged =
      previousTimeframeRef.current !== timeframe;

    const firstDataLoad =
      previousLatestCandleKeyRef.current === "";

    const newCandle =
      previousLatestCandleKeyRef.current !== latestCandleKey;

    if (
      firstDataLoad ||
      timeframeChanged ||
      (newCandle && followLatestRef.current)
    ) {
      const latestStart = Math.max(
        0,
        candles.length - visibleCount
      );

      setViewStart(latestStart);
      setSelectedCandle(null);
      followLatestRef.current = true;
    }

    previousTimeframeRef.current = timeframe;
    previousLatestCandleKeyRef.current =
      latestCandleKey;
  }, [
    candles.length,
    latestCandleKey,
    timeframe,
    visibleCount,
  ]);

  // ----------------------------------------------------------
  // Indicator calculation
  // ----------------------------------------------------------

  const indicatorData = useMemo<
    IndicatorEnginePoint[]
  >(() => {
    if (!candles.length) return [];

    const closes = candles.map(
      (candle) => candle.close
    );

    return calculateIndicatorEngine(closes, {
      smaPeriod: normalizePeriod(smaPeriod),
      emaPeriod: normalizePeriod(emaPeriod),
      rsiPeriod: 14,
      macd: {
        fastPeriod: 12,
        slowPeriod: 26,
        signalPeriod: 9,
      },
    });
  }, [candles, smaPeriod, emaPeriod]);

  // ----------------------------------------------------------
  // Current signal
  // ----------------------------------------------------------

 const currentSignal: SignalResult = useMemo(() => {
  if (!signalsEnabled || !candles.length) {
    return {
      action: "HOLD",
      score: 0,
      breakdown: {
        smaEma: 0,
        priceVsEma: 0,
        candle: 0,
        rsi: 0,
        macd: 0,
      },
      confirmationCount: 0,
      bullishConfirmations: 0,
      bearishConfirmations: 0,
      isConfirmed: false,
    };
  }

  return calculateSignal(
    candles,
    indicatorData,
    candles.length - 1
  );
}, [candles, indicatorData, signalsEnabled]);

  // ----------------------------------------------------------
  // Historical signals
  //
  // Signal engine already filters weak/repeated historical signals.
  // PriceChart only renders confirmed BUY / SELL classifications.
  // ----------------------------------------------------------

  const historicalSignals = useMemo<
    SignalMarker[]
  >(() => {
    if (!signalsEnabled) return [];

    const results = calculateHistoricalSignals(
      candles,
      indicatorData
    );

    return results
      .map((result, index) => {
        if (
          !result.isConfirmed ||
          (result.action !== "BUY" &&
            result.action !== "SELL" &&
            result.action !== "STRONG BUY" &&
            result.action !== "STRONG SELL")
        ) {
          return null;
        }

        const isBuy =
          result.action === "BUY" ||
          result.action === "STRONG BUY";

        return {
          action: isBuy ? "BUY" : "SELL",
          index,
          price: isBuy
            ? candles[index].low
            : candles[index].high,
          score: result.score,
          isStrong:
            result.action === "STRONG BUY" ||
            result.action === "STRONG SELL",
        };
      })
      .filter(
        (item): item is SignalMarker =>
          item !== null
      );
  }, [candles, indicatorData, signalsEnabled]);

  // ----------------------------------------------------------
  // Visible candles
  // ----------------------------------------------------------

  const safeViewStart = useMemo(() => {
    if (!candles.length) return 0;

    return Math.max(
      0,
      Math.min(
        viewStart,
        Math.max(
          0,
          candles.length - visibleCount
        )
      )
    );
  }, [candles.length, viewStart, visibleCount]);

  const visibleCandles = useMemo(
    () =>
      candles.slice(
        safeViewStart,
        safeViewStart + visibleCount
      ),
    [candles, safeViewStart, visibleCount]
  );

  const visibleIndicators = useMemo(
    () =>
      indicatorData.slice(
        safeViewStart,
        safeViewStart + visibleCount
      ),
    [indicatorData, safeViewStart, visibleCount]
  );

  const visibleSignals = useMemo(
    () =>
      historicalSignals.filter(
        (signal) =>
          signal.index >= safeViewStart &&
          signal.index <
            safeViewStart + visibleCount
      ),
    [
      historicalSignals,
      safeViewStart,
      visibleCount,
    ]
  );

  // ----------------------------------------------------------
  // Chart dimensions
  // ----------------------------------------------------------

  const chartWidth = 1000;
  const chartHeight = 300;
  const volumeHeight = 55;
  const candleAreaHeight =
    chartHeight - volumeHeight;

  // When the indicator drawer is open, reserve a fixed area on the
  // right side of the chart so the drawer never covers the latest
  // candles. The chart keeps using the same SVG coordinate system.
  const chartRightReserve = showIndicatorMenu ? 286 : 56;

  const { maxPrice, priceRange } =
    useMemo(() => {
      if (!visibleCandles.length) {
        return {
          minPrice: 0,
          maxPrice: 1,
          priceRange: 1,
        };
      }

      const lows = visibleCandles.map(
        (candle) => candle.low
      );

      const highs = visibleCandles.map(
        (candle) => candle.high
      );

      const rawMin = Math.min(...lows);
      const rawMax = Math.max(...highs);
      const rawRange = rawMax - rawMin || 1;
      const padding = rawRange * 0.08;

      const min = rawMin - padding;
      const max = rawMax + padding;

      return {
        minPrice: min,
        maxPrice: max,
        priceRange: max - min || 1,
      };
    }, [visibleCandles]);

  const candleSpacing =
    visibleCandles.length > 0
      ? chartWidth / visibleCandles.length
      : chartWidth;

  const candleWidth = Math.max(
    4,
    Math.min(18, candleSpacing * 0.55)
  );

  const priceToY = (price: number) =>
    ((maxPrice - price) / priceRange) *
    candleAreaHeight;

  const maxVolume = useMemo(() => {
    if (!visibleCandles.length) return 1;

    return Math.max(
      1,
      ...visibleCandles.map(
        (candle) => candle.volume
      )
    );
  }, [visibleCandles]);

  // ----------------------------------------------------------
  // Pan
  // ----------------------------------------------------------

  const getCandleIndexFromPointer = (
    event: MouseEvent<SVGSVGElement>
  ) => {
    if (!hasData || !visibleCandles.length) {
      return null;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (rect.width <= 0) return null;

    const mouseX =
      event.clientX - rect.left;

    const relativeX =
      (mouseX / rect.width) * chartWidth;

    const index = Math.floor(
      relativeX / candleSpacing
    );

    return index >= 0 &&
      index < visibleCandles.length
      ? index
      : null;
  };

  const handleMouseDown = (
    event: MouseEvent<SVGSVGElement>
  ) => {
    if (!hasData) return;

    isDragging.current = true;
    dragMoved.current = false;
    dragStartX.current = event.clientX;
    dragStartView.current = safeViewStart;
  };

  const handleMouseMove = (
    event: MouseEvent<SVGSVGElement>
  ) => {
    if (!isDragging.current) return;

    const deltaX =
      event.clientX - dragStartX.current;

    // A tiny movement is still treated as a click.
    if (Math.abs(deltaX) <= 3) return;

    dragMoved.current = true;

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (rect.width <= 0) return;

    const candlesMoved = Math.round(
      (deltaX / rect.width) *
        visibleCandles.length
    );

    const maxStart = Math.max(
      0,
      candles.length - visibleCount
    );

    const nextStart =
      dragStartView.current - candlesMoved;

    const clampedStart = Math.max(
      0,
      Math.min(maxStart, nextStart)
    );

    setViewStart(clampedStart);
    setSelectedCandle(null);

    // Historical mode pauses automatic viewport movement.
    // Dragging all the way to the right edge restores live-follow.
    followLatestRef.current =
      clampedStart >= maxStart;
  };

  // ----------------------------------------------------------
  // Zoom
  //
  // Zoom intentionally returns the right edge to the latest
  // candle. This prevents the latest candle disappearing after
  // zooming.
  // ----------------------------------------------------------

  const handleWheel = (
    event: globalThis.WheelEvent
  ) => {
    if (!candles.length) return;

    event.preventDefault();

    const zoomIn = event.deltaY < 0;
    const zoomStep = 25;

    let nextCount = zoomIn
      ? visibleCount - zoomStep
      : visibleCount + zoomStep;

    nextCount = Math.max(30, nextCount);
    nextCount = Math.min(
      candles.length,
      nextCount
    );

    const latestStart = Math.max(
      0,
      candles.length - nextCount
    );

    setVisibleCount(nextCount);
    setViewStart(latestStart);
    setSelectedCandle(null);

    // Zoom always returns to the latest candle.
    followLatestRef.current = true;
  };

  // ----------------------------------------------------------
  // Native non-passive wheel listener
  // ----------------------------------------------------------

  useEffect(() => {
    const svg = svgRef.current;

    if (!svg) return;

    const listener = (
      event: globalThis.WheelEvent
    ) => {
      handleWheel(event);
    };

    svg.addEventListener(
      "wheel",
      listener,
      { passive: false }
    );

    return () => {
      svg.removeEventListener(
        "wheel",
        listener
      );
    };
  }, [
    candles.length,
    visibleCount,
  ]);

  const handleMouseUp = (
    event: MouseEvent<SVGSVGElement>
  ) => {
    if (!isDragging.current) return;

    // If the pointer did not really move, treat it as a candle click
    // and show the OHLC tooltip. This fixes click-vs-drag ambiguity.
    if (!dragMoved.current) {
      const index =
        getCandleIndexFromPointer(event);

      if (index !== null) {
        setSelectedCandle(index);
      }
    }

    isDragging.current = false;
    dragMoved.current = false;
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
    dragMoved.current = false;
    setSelectedCandle(null);
  };

  // ----------------------------------------------------------
  // Active candle
  // ----------------------------------------------------------

  const activeCandle =
    selectedCandle !== null
      ? visibleCandles[selectedCandle]
      : null;

  const activeCandleX =
    selectedCandle !== null
      ? selectedCandle *
          candleSpacing +
        candleSpacing / 2
      : 0;

  // ----------------------------------------------------------
  // Live candle countdown
  // ----------------------------------------------------------
  const latestCandle =
    candles[candles.length - 1] ?? null;

  const latestCandleGlobalIndex =
    candles.length - 1;

  const latestCandleLocalIndex =
    latestCandleGlobalIndex >= 0
      ? latestCandleGlobalIndex -
        Math.max(
          0,
          Math.min(
            safeViewStart,
            Math.max(
              0,
              candles.length - visibleCount
            )
          )
        )
      : -1;

  const latestCandleIsVisible =
    latestCandleLocalIndex >= 0 &&
    latestCandleLocalIndex < visibleCandles.length;

  const latestCandleX =
    latestCandleIsVisible
      ? latestCandleLocalIndex *
          candleSpacing +
        candleSpacing / 2
      : 0;

  const countdownMs =
    latestCandle?.closeTime !== undefined
      ? Math.max(
          0,
          latestCandle.closeTime -
            currentTimeMs
        )
      : 0;

  const countdownTotalSeconds =
    Math.ceil(countdownMs / 1000);

  const countdownText = (() => {
    const totalSeconds =
      countdownTotalSeconds;

    if (
      timeframe === "4H" ||
      timeframe === "1D"
    ) {
      const hours = Math.floor(
        totalSeconds / 3600
      );
      const minutes = Math.floor(
        (totalSeconds % 3600) / 60
      );
      const seconds =
        totalSeconds % 60;

      return [
        String(hours).padStart(2, "0"),
        String(minutes).padStart(2, "0"),
        String(seconds).padStart(2, "0"),
      ].join(":");
    }

    const minutes = Math.floor(
      totalSeconds / 60
    );
    const seconds =
      totalSeconds % 60;

    return [
      String(minutes).padStart(2, "0"),
      String(seconds).padStart(2, "0"),
    ].join(":");
  })();

  // ----------------------------------------------------------
  // Formatting
  // ----------------------------------------------------------

  const formatPrice = (price: number) =>
    price.toLocaleString(undefined, {
      minimumFractionDigits:
        price < 1 ? 4 : 2,
      maximumFractionDigits:
        price < 1 ? 6 : 2,
    });

  const formatVolume = (volume: number) => {
    if (volume >= 1_000_000_000) {
      return `${(
        volume / 1_000_000_000
      ).toFixed(2)}B`;
    }

    if (volume >= 1_000_000) {
      return `${(
        volume / 1_000_000
      ).toFixed(2)}M`;
    }

    if (volume >= 1_000) {
      return `${(
        volume / 1_000
      ).toFixed(2)}K`;
    }

    return volume.toFixed(2);
  };

  const formatAxisDate = (
    openTime?: number
  ) => {
    if (!openTime) return "";

    const date = new Date(openTime);

    if (
      timeframe === "1m" ||
      timeframe === "5m" ||
      timeframe === "15m" ||
      timeframe === "1H"
    ) {
      return date.toLocaleTimeString(
        undefined,
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      );
    }

    return date.toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
      }
    );
  };

  const xAxisLabels = useMemo(() => {
    if (!visibleCandles.length) return [];

    const labelCount = 7;

    return Array.from(
      { length: labelCount },
      (_, i) => {
        const index = Math.min(
          Math.round(
            (i / (labelCount - 1)) *
              (visibleCandles.length - 1)
          ),
          visibleCandles.length - 1
        );

        return {
          index,
          text: formatAxisDate(
            visibleCandles[index]?.openTime
          ),
        };
      }
    );
  }, [visibleCandles, timeframe]);

  const yAxisLabels = useMemo(
    () =>
      Array.from(
        { length: 5 },
        (_, index) => {
          const ratio =
            index / 4;

          return (
            maxPrice -
            priceRange * ratio
          );
        }
      ),
    [maxPrice, priceRange]
  );

  // ----------------------------------------------------------
  // Colors
  // ----------------------------------------------------------

  const smaColor = "#f59e0b";
  const emaColor = "#a855f7";

  // ----------------------------------------------------------
  // Signal helpers
  // ----------------------------------------------------------

  const signalLabel = (
    action: SignalAction
  ) => action;

  const signalClass = (
    action: SignalAction
  ) => {
    if (
      action === "BUY" ||
      action === "STRONG BUY"
    ) {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
    }

    if (
      action === "SELL" ||
      action === "STRONG SELL"
    ) {
      return "border-red-500/30 bg-red-500/10 text-red-400";
    }

    return "border-slate-700 bg-slate-800/90 text-slate-400";
  };

  const scoreBarWidth = Math.min(
    100,
    Math.abs(currentSignal.score)
  );

  const signalExplanation =
    useMemo(
      () => getSignalExplanation(currentSignal),
      [currentSignal]
    );

  const signalBias =
    getSignalBias(currentSignal);

  const signalReason =
    currentSignal.action === "BUY" ||
    currentSignal.action === "STRONG BUY"
      ? "Bullish confluence is dominant."
      : currentSignal.action === "SELL" ||
          currentSignal.action === "STRONG SELL"
        ? "Bearish confluence is dominant."
        : signalBias === "BULLISH"
          ? "Bullish evidence is stronger, but not enough for BUY."
          : signalBias === "BEARISH"
            ? "Bearish evidence is stronger, but not enough for SELL."
            : "The indicators are mixed, so the engine stays neutral.";

  const formatSignalScore = (score: number) =>
    `${score > 0 ? "+" : ""}${score}`;

  // ----------------------------------------------------------
  // Loading
  // ----------------------------------------------------------

  if (!hasData) {
    return (
      <div className="relative flex h-[430px] w-full items-center justify-center bg-slate-900/40">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
          Loading Binance market data...
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------
  // UI
  // ----------------------------------------------------------

  return (
    <div className="relative h-[430px] w-full overflow-hidden bg-slate-900/40">
      {/* Header controls */}
      <div className="absolute left-4 top-4 z-30 flex items-center gap-2">
        <div className="rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-[11px] font-medium text-slate-300">
          {timeframe}
        </div>

        <button
          type="button"
          onClick={() => {
            const nextVisibleCount =
              Math.min(200, candles.length);

            setVisibleCount(
              nextVisibleCount
            );

            setViewStart(
              Math.max(
                0,
                candles.length -
                  nextVisibleCount
              )
            );

            setSelectedCandle(null);
            followLatestRef.current = true;
          }}
          className="rounded-md border border-slate-700 bg-slate-800/90 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
        >
          Latest
        </button>

        {signalsEnabled && (
          <div
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${signalClass(
              currentSignal.action
            )}`}
          >
            {signalLabel(
              currentSignal.action
            )}{" "}
            {currentSignal.score > 0
              ? "+"
              : ""}
            {currentSignal.score}
            <span className="ml-1 text-[9px] text-slate-500">
              ({currentSignal.confirmationCount}/5)
            </span>
          </div>
        )}
      </div>

      {/* Indicator menu */}
      <div className="absolute right-4 top-4 z-40">
        <button
          type="button"
          onClick={() =>
            setShowIndicatorMenu(
              (open) => !open
            )
          }
          className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800/95 px-3 py-1.5 text-[11px] font-medium text-slate-300 shadow-lg transition-colors hover:bg-slate-700 hover:text-white"
        >
          <span>Indicators</span>
          <span className="text-[9px] text-slate-500">
            {showIndicatorMenu
              ? "▲"
              : "▼"}
          </span>
        </button>

        {showIndicatorMenu && (
          <div className="absolute right-0 mt-2 w-64 max-h-[290px] overflow-y-auto rounded-lg border border-slate-700 bg-slate-800/98 p-2.5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">
                Technical Indicators
              </span>

              <button
                type="button"
                onClick={() =>
                  setShowIndicatorMenu(false)
                }
                className="text-xs text-slate-500 hover:text-white"
              >
                ×
              </button>
            </div>

            {/* SMA */}
            <div className="mb-2 rounded-md border border-slate-700 bg-slate-900/50 p-2">
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={smaEnabled}
                    onChange={(event) =>
                      setSmaEnabled(
                        event.target.checked
                      )
                    }
                    className="h-3.5 w-3.5 accent-blue-500"
                  />
                  <span className="text-xs font-medium text-slate-200">
                    SMA
                  </span>
                </label>

                <label className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">
                    Period
                  </span>

                  <input
                    type="number"
                    min={2}
                    max={500}
                    step={1}
                    value={smaPeriod}
                    onChange={(event) =>
                      handleSmaPeriodChange(
                        event.target.value
                      )
                    }
                    disabled={!smaEnabled}
                    className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-center text-[11px] text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                  />
                </label>
              </div>
            </div>

            {/* EMA */}
            <div className="mb-2 rounded-md border border-slate-700 bg-slate-900/50 p-2">
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={emaEnabled}
                    onChange={(event) =>
                      setEmaEnabled(
                        event.target.checked
                      )
                    }
                    className="h-3.5 w-3.5 accent-purple-500"
                  />
                  <span className="text-xs font-medium text-slate-200">
                    EMA
                  </span>
                </label>

                <label className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">
                    Period
                  </span>

                  <input
                    type="number"
                    min={2}
                    max={500}
                    step={1}
                    value={emaPeriod}
                    onChange={(event) =>
                      handleEmaPeriodChange(
                        event.target.value
                      )
                    }
                    disabled={!emaEnabled}
                    className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-center text-[11px] text-white outline-none focus:border-purple-500 disabled:cursor-not-allowed disabled:opacity-40"
                  />
                </label>
              </div>
            </div>

            {/* Compact signal engine */}
            <div className="mb-2 rounded-md border border-slate-700 bg-slate-900/50 p-2">
              <div className="flex items-center justify-between gap-2">
                <label className="flex min-w-0 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={signalsEnabled}
                    onChange={(event) =>
                      setSignalsEnabled(event.target.checked)
                    }
                    className="h-3.5 w-3.5 accent-emerald-500"
                  />
                  <span className="text-xs font-medium text-slate-200">
                    Signal Engine
                  </span>
                </label>

                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${signalClass(
                    currentSignal.action
                  )}`}
                >
                  {currentSignal.action}
                </span>
              </div>

              {signalsEnabled && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-[9px] uppercase tracking-wide text-slate-500">
                        Strength
                      </div>
                      <div className="text-sm font-semibold text-slate-100">
                        {formatSignalScore(currentSignal.score)}
                        <span className="text-[9px] font-normal text-slate-500">
                          /100
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[9px] uppercase tracking-wide text-slate-500">
                        Confirmations
                      </div>
                      <div className="text-[11px] font-semibold text-slate-300">
                        {currentSignal.confirmationCount}/5
                      </div>
                    </div>
                  </div>

                  <div className="h-1 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className={`h-full ${
                        currentSignal.score >= 0
                          ? "bg-emerald-500"
                          : "bg-red-500"
                      }`}
                      style={{
                        width: `${scoreBarWidth}%`,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[9px]">
                    {signalExplanation.map((item) => (
                      <span
                        key={item.key}
                        className={
                          item.state === "BULLISH"
                            ? "text-emerald-400"
                            : item.state === "BEARISH"
                              ? "text-red-400"
                              : "text-slate-500"
                        }
                      >
                        {item.label} {formatSignalScore(item.score)}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setShowSignalDetails((open) => !open)
                    }
                    className="flex w-full items-center justify-between rounded border border-slate-700 bg-slate-800/70 px-2 py-1 text-[9px] font-medium text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
                  >
                    <span>Why this signal?</span>
                    <span>
                      {showSignalDetails ? "▲" : "▼"}
                    </span>
                  </button>

                  {showSignalDetails && (
                    <div className="space-y-1.5 rounded border border-slate-700/80 bg-slate-950/50 p-2">
                      <div className="text-[9px] font-semibold uppercase tracking-wide text-slate-500">
                        Signal explanation
                      </div>

                      {signalExplanation.map((item) => (
                        <div
                          key={`detail-${item.key}`}
                          className="flex items-center justify-between gap-2 text-[9px]"
                        >
                          <span className="text-slate-400">
                            {item.label}
                          </span>

                          <span
                            className={
                              item.state === "BULLISH"
                                ? "font-medium text-emerald-400"
                                : item.state === "BEARISH"
                                  ? "font-medium text-red-400"
                                  : "font-medium text-slate-500"
                            }
                          >
                            {item.state === "BULLISH"
                              ? "Bullish"
                              : item.state === "BEARISH"
                                ? "Bearish"
                                : "Neutral"}{" "}
                            ({formatSignalScore(item.score)})
                          </span>
                        </div>
                      ))}

                      <div className="border-t border-slate-800 pt-1.5 text-[9px] leading-4 text-slate-500">
                        {signalReason}
                      </div>

                      <div className="text-[9px] leading-4 text-slate-600">
                        {timeframe} • RSI 14 • MACD 12/26/9
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* OHLC tooltip */}
      {activeCandle && (
        <div className="absolute left-4 top-12 z-30 rounded-lg border border-slate-700 bg-slate-800/95 px-3 py-2 shadow-xl">
          <div className="mb-1 text-[11px] font-medium text-slate-400">
            {timeframe} Candle
          </div>

          {activeCandle.openTime && (
            <div className="mb-2 text-[10px] text-slate-500">
              {new Date(
                activeCandle.openTime
              ).toLocaleString()}
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-5 gap-y-1 text-[11px]">
            <span className="text-slate-500">
              Open
            </span>
            <span className="text-right text-slate-200">
              ${formatPrice(
                activeCandle.open
              )}
            </span>

            <span className="text-slate-500">
              High
            </span>
            <span className="text-right text-emerald-400">
              ${formatPrice(
                activeCandle.high
              )}
            </span>

            <span className="text-slate-500">
              Low
            </span>
            <span className="text-right text-red-400">
              ${formatPrice(
                activeCandle.low
              )}
            </span>

            <span className="text-slate-500">
              Close
            </span>
            <span className="text-right text-slate-200">
              ${formatPrice(
                activeCandle.close
              )}
            </span>

            <span className="text-slate-500">
              Volume
            </span>
            <span className="text-right text-slate-200">
              {formatVolume(
                activeCandle.volume
              )}
            </span>
          </div>
        </div>
      )}

      {/* Y axis */}
      <div
        className="absolute top-6 flex h-[275px] flex-col justify-between text-[11px] text-slate-500"
        style={{ right: `${chartRightReserve - 4}px` }}
      >
        {yAxisLabels.map(
          (price, index) => (
            <span key={index}>
              $
              {(
                price / 1000
              ).toFixed(1)}
              K
            </span>
          )
        )}
      </div>

      {/* Grid */}
      <div
        className="absolute left-0 top-6 h-[275px] pr-14"
        style={{ right: `${chartRightReserve}px` }}
      >
        {[0, 1, 2, 3, 4].map(
          (line) => (
            <div
              key={line}
              className="absolute left-0 right-0 border-t border-slate-800"
              style={{
                top: `${line * 25}%`,
              }}
            />
          )
        )}
      </div>

      {/* Chart SVG */}
      <svg
        ref={svgRef}
        className="absolute left-0 top-6 h-[330px] cursor-crosshair"
        style={{
          width: `calc(100% - ${chartRightReserve}px)`,
        }}
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      >
        {/* Volume baseline */}
        <line
          x1="0"
          y1={candleAreaHeight}
          x2={chartWidth}
          y2={candleAreaHeight}
          stroke="#1e293b"
          strokeWidth="1"
        />

        {/* SMA */}
        {smaEnabled && (
          <polyline
            fill="none"
            stroke={smaColor}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            points={visibleIndicators
              .map((point, index) => {
                if (point.sma === null) {
                  return null;
                }

                const x =
                  index *
                    candleSpacing +
                  candleSpacing / 2;

                const y =
                  priceToY(point.sma);

                return `${x},${y}`;
              })
              .filter(
                (
                  point
                ): point is string =>
                  point !== null
              )
              .join(" ")}
          />
        )}

        {/* EMA */}
        {emaEnabled && (
          <polyline
            fill="none"
            stroke={emaColor}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            points={visibleIndicators
              .map((point, index) => {
                if (point.ema === null) {
                  return null;
                }

                const x =
                  index *
                    candleSpacing +
                  candleSpacing / 2;

                const y =
                  priceToY(point.ema);

                return `${x},${y}`;
              })
              .filter(
                (
                  point
                ): point is string =>
                  point !== null
              )
              .join(" ")}
          />
        )}

        {/* Historical signal markers */}
        {visibleSignals.map(
          (signal) => {
            const localIndex =
              signal.index -
              safeViewStart;

            const x =
              localIndex *
                candleSpacing +
              candleSpacing / 2;

            const y =
              signal.action === "BUY"
                ? priceToY(
                    signal.price
                  ) + 22
                : priceToY(
                    signal.price
                  ) - 22;

            const isStrong =
              signal.isStrong;

            return (
              <g
                key={`${signal.action}-${signal.index}`}
                pointerEvents="none"
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isStrong ? 10 : 8}
                  fill={
                    signal.action ===
                    "BUY"
                      ? "#16a34a"
                      : "#dc2626"
                  }
                  opacity="0.95"
                />

                <text
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="700"
                  fill="#ffffff"
                >
                  {signal.action ===
                  "BUY"
                    ? "B"
                    : "S"}
                </text>
              </g>
            );
          }
        )}

        {/* Live candle countdown */}
        {latestCandleIsVisible &&
          latestCandle && (
            <g
              pointerEvents="none"
              aria-label={`Current candle closes in ${countdownText}`}
            >
              <rect
                x={Math.max(
                  4,
                  Math.min(
                    chartWidth - 58,
                    latestCandleX - 29
                  )
                )}
                y={Math.max(
                  4,
                  priceToY(
                    latestCandle.high
                  ) - 28
                )}
                width="58"
                height="18"
                rx="4"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="1"
                opacity="0.96"
              />

              <text
                x={latestCandleX}
                y={Math.max(
                  16.5,
                  priceToY(
                    latestCandle.high
                  ) - 15.5
                )}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#e2e8f0"
              >
                {countdownText}
              </text>
            </g>
          )}

        {/* Candles */}
        {visibleCandles.map(
          (candle, index) => {
            const x =
              index *
                candleSpacing +
              candleSpacing / 2;

            const openY =
              priceToY(
                candle.open
              );

            const closeY =
              priceToY(
                candle.close
              );

            const highY =
              priceToY(
                candle.high
              );

            const lowY =
              priceToY(
                candle.low
              );

            const bodyTop = Math.min(
              openY,
              closeY
            );

            const bodyHeight = Math.max(
              Math.abs(
                closeY - openY
              ),
              2
            );

            const isBullish =
              candle.close >=
              candle.open;

            const candleColor =
              isBullish
                ? "#22c55e"
                : "#ef4444";

            const volumeBarHeight =
              (candle.volume /
                maxVolume) *
              volumeHeight;

            const isActive =
              selectedCandle ===
              index;

            return (
              <g
                key={
                  candle.openTime ??
                  index
                }
              >
                {isActive && (
                  <rect
                    x={
                      x -
                      candleSpacing / 2
                    }
                    y="0"
                    width={
                      candleSpacing
                    }
                    height={
                      candleAreaHeight
                    }
                    fill="rgba(59,130,246,0.04)"
                  />
                )}

                {isActive && (
                  <line
                    x1={activeCandleX}
                    y1="0"
                    x2={activeCandleX}
                    y2={
                      candleAreaHeight
                    }
                    stroke="#64748b"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                )}

                {/* Volume */}
                <rect
                  x={
                    x -
                    candleWidth / 2
                  }
                  y={
                    chartHeight -
                    volumeBarHeight
                  }
                  width={candleWidth}
                  height={
                    volumeBarHeight
                  }
                  fill={
                    isBullish
                      ? "rgba(34,197,94,0.25)"
                      : "rgba(239,68,68,0.25)"
                  }
                />

                {/* Wick */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={
                    candleColor
                  }
                  strokeWidth="1.5"
                />

                {/* Body */}
                <rect
                  x={
                    x -
                    candleWidth / 2
                  }
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  rx="1"
                  fill={
                    candleColor
                  }
                />
              </g>
            );
          }
        )}

        {/* Active close price line */}
        {activeCandle && (
          <line
            x1="0"
            y1={priceToY(
              activeCandle.close
            )}
            x2={chartWidth}
            y2={priceToY(
              activeCandle.close
            )}
            stroke="#64748b"
            strokeWidth="1"
            strokeDasharray="5 5"
          />
        )}
      </svg>

      {/* X axis */}
      <div
        className="absolute bottom-4 left-4 flex justify-between text-[11px] text-slate-500"
        style={{ right: `${chartRightReserve + 8}px` }}
      >
        {xAxisLabels.map(
          (label, index) => (
            <span key={index}>
              {label.text}
            </span>
          )
        )}
      </div>

      {/* Indicator legend */}
      {(smaEnabled || emaEnabled) && (
        <div
          className="absolute bottom-[68px] z-20 flex items-center gap-3 rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1 text-[10px]"
          style={{ right: `${chartRightReserve + 8}px` }}
        >
          {smaEnabled && (
            <span className="flex items-center gap-1.5 text-slate-400">
              <span
                className="h-1.5 w-4 rounded-full"
                style={{
                  background:
                    smaColor,
                }}
              />
              SMA{" "}
              {normalizePeriod(
                smaPeriod
              )}
            </span>
          )}

          {emaEnabled && (
            <span className="flex items-center gap-1.5 text-slate-400">
              <span
                className="h-1.5 w-4 rounded-full"
                style={{
                  background:
                    emaColor,
                }}
              />
              EMA{" "}
              {normalizePeriod(
                emaPeriod
              )}
            </span>
          )}
        </div>
      )}

      {/* Signal legend */}
      {signalsEnabled &&
        historicalSignals.length > 0 && (
          <div className="absolute bottom-[68px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-md border border-slate-800 bg-slate-900/70 px-2 py-1 text-[10px]">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-[8px] font-bold text-white">
                B
              </span>
              BUY
            </span>

            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-600 text-[8px] font-bold text-white">
                S
              </span>
              SELL
            </span>
          </div>
        )}

      <div className="absolute bottom-[68px] left-4 text-[10px] uppercase tracking-wide text-slate-600">
        Volume
      </div>
    </div>
  );
}
