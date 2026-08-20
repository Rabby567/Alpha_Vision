// ============================================================
// CHARTS PAGE
// AlphaVision
//
// The selected MarketInstrument comes from AppLayout.
// Crypto -> Binance Spot live data.
// Forex -> catalog entry only until a Forex provider is added.
// ============================================================

import { useEffect, useState } from "react";

import ChartHeader from "../../components/Charts/ChartHeader";
import ChartToolbar from "../../components/Charts/ChartToolbar";
import PriceChart from "../../components/Charts/PriceChart";
import MarketStats from "../../components/Charts/MarketStats";

import {
  createBinanceKlineStream,
  getBinanceTicker,
  getHistoricalKlines,
  getMarketCap,
  type BinanceCandle,
  type BinanceKlineUpdate,
  type BinanceTicker,
} from "../../services/binanceMarket";

import type { MarketInstrument } from "../../services/marketCatalog";

type ChartsPageProps = {
  selectedMarket: MarketInstrument;
};

export default function ChartsPage({
  selectedMarket,
}: ChartsPageProps) {
  const [timeframe, setTimeframe] =
    useState("1H");

  const [candles, setCandles] =
    useState<BinanceCandle[]>([]);

  const [ticker, setTicker] =
    useState<BinanceTicker | null>(null);

  const [marketCap, setMarketCap] =
    useState<number | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const activeSymbol = selectedMarket.symbol;

  useEffect(() => {
    let cancelled = false;
    let socket: WebSocket | null = null;

    // Clear the old market immediately.
    // This prevents BTCUSDT candles from remaining visible
    // after another market is selected.
    setCandles([]);
    setTicker(null);
    setMarketCap(null);
    setError(null);

    // Forex is not sent to Binance.
    if (
      selectedMarket.category !== "Crypto" ||
      selectedMarket.source !== "BINANCE"
    ) {
      setError(
        `${activeSymbol} is selected, but live Forex data is not connected yet.`
      );

      return () => {
        cancelled = true;
      };
    }

    async function loadMarketData() {
      try {
        const [
          marketTicker,
          currentMarketCap,
          fetchedCandles,
        ] = await Promise.all([
          getBinanceTicker(activeSymbol),
          getMarketCap(activeSymbol),
          getHistoricalKlines(
            activeSymbol,
            timeframe,
            5000
          ),
        ]);

        if (cancelled) return;

        setTicker(marketTicker);
        setMarketCap(currentMarketCap);
        setCandles(fetchedCandles);

        socket = createBinanceKlineStream(
          activeSymbol,
          timeframe,

          (liveCandle: BinanceKlineUpdate) => {
            if (cancelled) return;

            setTicker((previousTicker) => {
              if (!previousTicker) {
                return previousTicker;
              }

              const baselinePrice =
                previousTicker.price -
                previousTicker.priceChange;

              const newPriceChange =
                liveCandle.close -
                baselinePrice;

              const newPriceChangePercent =
                baselinePrice !== 0
                  ? (newPriceChange /
                      baselinePrice) *
                    100
                  : previousTicker.priceChangePercent;

              return {
                ...previousTicker,
                price: liveCandle.close,
                priceChange: newPriceChange,
                priceChangePercent:
                  newPriceChangePercent,
              };
            });

            setCandles((previousCandles) => {
              const nextCandle: BinanceCandle = {
                openTime: liveCandle.openTime,
                open: liveCandle.open,
                high: liveCandle.high,
                low: liveCandle.low,
                close: liveCandle.close,
                volume: liveCandle.volume,
                closeTime: liveCandle.closeTime,
              };

              if (previousCandles.length === 0) {
                return [nextCandle];
              }

              const lastIndex =
                previousCandles.length - 1;

              const lastCandle =
                previousCandles[lastIndex];

              // Current candle update.
              if (
                lastCandle.openTime ===
                nextCandle.openTime
              ) {
                const updated = [
                  ...previousCandles,
                ];

                updated[lastIndex] =
                  nextCandle;

                return updated;
              }

              // New candle.
              return [
                ...previousCandles,
                nextCandle,
              ].slice(-5000);
            });
          },

          (socketError) => {
            console.error(
              `AlphaVision → Binance WebSocket Error: ${activeSymbol} ${timeframe}`,
              socketError
            );

            if (!cancelled) {
              setError(
                `Realtime connection failed for ${activeSymbol}.`
              );
            }
          },

          () => {
            console.log(
              `AlphaVision → Binance WebSocket Connected: ${activeSymbol} ${timeframe}`
            );
          },

          () => {
            console.log(
              `AlphaVision → Binance WebSocket Disconnected: ${activeSymbol} ${timeframe}`
            );
          }
        );
      } catch (loadError) {
        console.error(
          "AlphaVision → Market data load failed:",
          loadError
        );

        if (!cancelled) {
          setError(
            `Unable to load ${activeSymbol} market data.`
          );
        }
      }
    }

    void loadMarketData();

    return () => {
      cancelled = true;

      if (socket) {
        socket.close();
        socket = null;
      }
    };
  }, [
    activeSymbol,
    selectedMarket.category,
    selectedMarket.source,
    timeframe,
  ]);

  return (
    <main className="min-h-full">
      <ChartHeader />

      <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800/60">
        <ChartToolbar
          symbol={selectedMarket.symbol}
          marketName={selectedMarket.name}
          category={selectedMarket.category}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          price={ticker?.price ?? null}
          priceChangePercent={
            ticker?.priceChangePercent ?? null
          }
        />

        {error && (
          <div
            className={`border-b px-4 py-2 text-xs ${
              selectedMarket.category === "Forex"
                ? "border-amber-500/20 bg-amber-500/5 text-amber-400"
                : "border-red-500/20 bg-red-500/5 text-red-400"
            }`}
          >
            {error}
          </div>
        )}

        <PriceChart
          key={`${selectedMarket.id}-${timeframe}`}
          timeframe={timeframe}
          candles={candles}
        />

        <MarketStats
          ticker={ticker}
          marketCap={marketCap}
        />
      </section>
    </main>
  );
}
