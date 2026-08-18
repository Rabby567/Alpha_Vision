// ============================================================
// CHARTS PAGE
// AlphaVision-এর main chart analysis page
//
// Features:
// - Binance real-time market data
// - Real historical candlestick data
// - Live WebSocket candle updates
// - Timeframe switching
// - Live selected symbol price
// ============================================================

import { useEffect, useState } from "react";

import ChartHeader from "../../components/Charts/ChartHeader";
import ChartToolbar from "../../components/Charts/ChartToolbar";
import PriceChart from "../../components/Charts/PriceChart";
import MarketStats from "../../components/Charts/MarketStats";

import {
  getHistoricalKlines,
  getBinanceTicker,
  getMarketCap,
  createBinanceKlineStream,
  type BinanceCandle,
  type BinanceTicker,
  type BinanceKlineUpdate,
} from "../../services/binanceMarket";


// ============================================================
// CHARTS PAGE PROPS
// ============================================================

interface ChartsPageProps {
  selectedSymbol: string;
}


// ============================================================
// CHARTS PAGE COMPONENT
// ============================================================

export default function ChartsPage({
  selectedSymbol,
}: ChartsPageProps) {

  // ==========================================================
  // TIMEFRAME STATE
  // ==========================================================

  const [timeframe, setTimeframe] =
    useState("1H");


  // ==========================================================
  // HISTORICAL + LIVE CANDLE STATE
  // ==========================================================

  const [candles, setCandles] =
    useState<BinanceCandle[]>([]);


  // ==========================================================
  // BINANCE TICKER STATE
  // ==========================================================

  const [ticker, setTicker] =
    useState<BinanceTicker | null>(null);

    const [marketCap, setMarketCap] =
  useState<number | null>(null);


  // ==========================================================
  // ERROR STATE
  // ==========================================================

  const [error, setError] =
    useState<string | null>(null);


  // ==========================================================
  // LOAD HISTORICAL DATA + START WEBSOCKET
  // ==========================================================

  useEffect(() => {

    let cancelled = false;

    let socket: WebSocket | null = null;


    // ========================================================
    // LOAD BINANCE DATA
    // ========================================================

    async function loadBinanceData() {

      try {

        // ----------------------------------------------------
        // RESET ERROR
        // ----------------------------------------------------

        setError(null);


        // ----------------------------------------------------
        // GET CURRENT 24H TICKER
        // ----------------------------------------------------

        const marketTicker =
          await getBinanceTicker(
            selectedSymbol
          );


        if (cancelled) {
          return;
        }


        // ----------------------------------------------------
        // SAVE INITIAL TICKER
        // ----------------------------------------------------

        setTicker(
          marketTicker
        );


        // ------------------------------------------------------
// GET MARKET CAP
// ------------------------------------------------------

const currentMarketCap =
  await getMarketCap(
    selectedSymbol
  );

setMarketCap(
  currentMarketCap
);


        // ----------------------------------------------------
        // GET HISTORICAL CANDLES
        //
        // Research chart-এর জন্য 5000 candle।
        // ----------------------------------------------------

        const fetchedCandles =
          await getHistoricalKlines(
            selectedSymbol,
            timeframe,
            5000
          );


        if (cancelled) {
          return;
        }


        // ----------------------------------------------------
        // SAVE HISTORICAL CANDLES
        // ----------------------------------------------------

        setCandles(
          fetchedCandles
        );


        // ====================================================
        // START BINANCE WEBSOCKET
        //
        // Historical data load হওয়ার পর live stream শুরু হবে।
        // ====================================================

        socket =
          createBinanceKlineStream(
            selectedSymbol,
            timeframe,

            // ------------------------------------------------
            // LIVE CANDLE UPDATE
            // ------------------------------------------------

            (liveCandle: BinanceKlineUpdate) => {

              if (cancelled) {
                return;
              }


              // ==============================================
              // UPDATE LIVE PRICE
              // ==============================================

              setTicker((previousTicker) => {

                if (!previousTicker) {
                  return previousTicker;
                }


                const newPrice =
                  liveCandle.close;


                // --------------------------------------------
                // Keep the original 24h baseline price
                // --------------------------------------------

                const baselinePrice =
                  previousTicker.price -
                  previousTicker.priceChange;


                const newPriceChange =
                  newPrice -
                  baselinePrice;


                const newPriceChangePercent =
                  baselinePrice !== 0
                    ? (newPriceChange / baselinePrice) * 100
                    : previousTicker.priceChangePercent;


                return {
                  ...previousTicker,

                  price: newPrice,

                  priceChange:
                    newPriceChange,

                  priceChangePercent:
                    newPriceChangePercent,
                };

              });


              // ==============================================
              // UPDATE CANDLES
              // ==============================================

              setCandles((previousCandles) => {

                if (
                  previousCandles.length === 0
                ) {

                  return [
                    {
                      openTime:
                        liveCandle.openTime,

                      open:
                        liveCandle.open,

                      high:
                        liveCandle.high,

                      low:
                        liveCandle.low,

                      close:
                        liveCandle.close,

                      volume:
                        liveCandle.volume,

                      closeTime:
                        liveCandle.closeTime,
                    },
                  ];

                }


                const lastCandle =
                  previousCandles[
                    previousCandles.length - 1
                  ];


                // ==========================================
                // SAME CANDLE
                //
                // Current candle-এর price/high/low/volume
                // update হবে।
                // ==========================================

                if (
                  lastCandle.openTime ===
                  liveCandle.openTime
                ) {

                  const updatedCandles =
                    [...previousCandles];


                  updatedCandles[
                    updatedCandles.length - 1
                  ] = {

                    ...lastCandle,

                    open:
                      liveCandle.open,

                    high:
                      liveCandle.high,

                    low:
                      liveCandle.low,

                    close:
                      liveCandle.close,

                    volume:
                      liveCandle.volume,

                    closeTime:
                      liveCandle.closeTime,

                  };


                  return updatedCandles;
                }


                // ==========================================
                // NEW CANDLE
                //
                // Previous candle close হয়ে গেলে নতুন candle
                // array-এর শেষে যোগ হবে।
                // ==========================================

                return [
                  ...previousCandles,

                  {
                    openTime:
                      liveCandle.openTime,

                    open:
                      liveCandle.open,

                    high:
                      liveCandle.high,

                    low:
                      liveCandle.low,

                    close:
                      liveCandle.close,

                    volume:
                      liveCandle.volume,

                    closeTime:
                      liveCandle.closeTime,
                  },
                ];

              });

            },

            // ------------------------------------------------
            // WEBSOCKET ERROR
            // ------------------------------------------------

            (socketError) => {

              console.error(
                "AlphaVision → Binance WebSocket Error:",
                socketError
              );

            },

            // ------------------------------------------------
            // WEBSOCKET CONNECTED
            // ------------------------------------------------

            () => {

              console.log(
                `AlphaVision → Binance WebSocket Connected: ${selectedSymbol} ${timeframe}`
              );

            },

            // ------------------------------------------------
            // WEBSOCKET CLOSED
            // ------------------------------------------------

            () => {

              console.log(
                `AlphaVision → Binance WebSocket Disconnected: ${selectedSymbol} ${timeframe}`
              );

            }

          );


      } catch (error) {

        console.error(
          "AlphaVision → Binance Connection Failed:",
          error
        );


        if (!cancelled) {

          setError(
            "Unable to load Binance market data."
          );

        }

      }

    }


    // ========================================================
    // START
    // ========================================================

    loadBinanceData();


    // ========================================================
    // CLEANUP
    //
    // Symbol / timeframe change হলে পুরোনো WebSocket বন্ধ হবে।
    // ========================================================

    return () => {

      cancelled = true;


      if (socket) {

        socket.close();

        socket = null;

      }

    };

  }, [
    selectedSymbol,
    timeframe,
  ]);


  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (

    <main className="min-h-full">

      {/* ======================================================
          PAGE HEADER
      ======================================================= */}

      <ChartHeader />


      {/* ======================================================
          MAIN CHART CONTAINER
      ======================================================= */}

      <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800/60">


        {/* ====================================================
            CHART TOOLBAR
        ===================================================== */}

        <ChartToolbar
          symbol={selectedSymbol}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          price={ticker?.price ?? null}
          priceChangePercent={
            ticker?.priceChangePercent ?? null
          }
        />


        {/* ====================================================
            ERROR MESSAGE
        ===================================================== */}

        {error && (

          <div className="border-b border-red-500/20 bg-red-500/5 px-4 py-2 text-xs text-red-400">

            {error}

          </div>

        )}


        {/* ====================================================
            PRICE CHART
        ===================================================== */}

        <PriceChart
          timeframe={timeframe}
          candles={candles}
        />


        {/* ====================================================
            MARKET STATISTICS
        ===================================================== */}

  <MarketStats
  ticker={ticker}
  marketCap={marketCap}
/>

      </section>

    </main>

  );

}