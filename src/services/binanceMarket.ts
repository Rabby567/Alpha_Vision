// ============================================================
// BINANCE MARKET SERVICE
// AlphaVision
//
// Description:
// Binance-এর public market data এখান থেকে নেওয়া হবে।
//
// এখানে কোনো API Key লাগবে না।
// আমরা শুধুমাত্র public market data ব্যবহার করছি.
//
// Future:
// - Kline / Candlestick data
// - Live ticker
// - 24h statistics
// - WebSocket live updates
// ============================================================


// ============================================================
// BINANCE REST API BASE URL
// ============================================================

const BINANCE_API_URL =
  "https://api.binance.com/api/v3";


// ============================================================
// TYPES
// ============================================================

// ------------------------------------------------------------
// Candle data structure
// ------------------------------------------------------------

export type BinanceCandle = {
  openTime: number;

  open: number;

  high: number;

  low: number;

  close: number;

  volume: number;

  closeTime: number;
};


// ------------------------------------------------------------
// 24h ticker data
// ------------------------------------------------------------

export type BinanceTicker = {
  symbol: string;

  price: number;

  priceChange: number;

  priceChangePercent: number;

  highPrice: number;

  lowPrice: number;

  volume: number;

  quoteVolume: number;
};


// ============================================================
// TIMEFRAME MAPPING
// ============================================================
//
// AlphaVision-এর timeframe
// Binance-এর interval-এর সাথে map হবে.
//
// ============================================================

export const binanceIntervals: Record<
  string,
  string
> = {

  "1m": "1m",

  "5m": "5m",

  "15m": "15m",

  "1H": "1h",

  "4H": "4h",

  "1D": "1d",

};


// ============================================================
// GET KLINE / CANDLE DATA
// ============================================================

export async function getBinanceKlines(
  symbol: string,
  timeframe: string,
  limit: number = 100,
): Promise<BinanceCandle[]> {

  // ----------------------------------------------------------
  // Convert AlphaVision timeframe
  // to Binance interval
  // ----------------------------------------------------------

  const interval =
    binanceIntervals[timeframe];

  // ----------------------------------------------------------
  // Invalid timeframe check
  // ----------------------------------------------------------

  if (!interval) {

    throw new Error(
      `Unsupported timeframe: ${timeframe}`
    );

  }


  // ----------------------------------------------------------
  // Build API URL
  // ----------------------------------------------------------

  const url =
    `${BINANCE_API_URL}/klines` +
    `?symbol=${symbol}` +
    `&interval=${interval}` +
    `&limit=${limit}`;


  // ----------------------------------------------------------
  // Request Binance
  // ----------------------------------------------------------

  const response =
    await fetch(url);


  // ----------------------------------------------------------
  // Check response
  // ----------------------------------------------------------

  if (!response.ok) {

    throw new Error(
      `Binance Kline API error: ${response.status}`
    );

  }


  // ----------------------------------------------------------
  // Binance raw response
  // ----------------------------------------------------------

  const data =
    await response.json();


  // ----------------------------------------------------------
  // Convert Binance array format
  // into AlphaVision candle object
  // ----------------------------------------------------------

  return data.map(
    (candle: unknown[]) => ({

      openTime:
        Number(candle[0]),

      open:
        Number(candle[1]),

      high:
        Number(candle[2]),

      low:
        Number(candle[3]),

      close:
        Number(candle[4]),

      volume:
        Number(candle[5]),

      closeTime:
        Number(candle[6]),

    })
  );

}



// ============================================================
// GET HISTORICAL KLINE DATA
// ============================================================
//
// Research chart-এর জন্য historical candles load করবে।
//
// Binance এক request-এ সর্বোচ্চ 1000 candle দেয়।
// তাই প্রয়োজন অনুযায়ী একাধিক batch request করা হবে।
//
// Example:
//
// 1000
// + 1000
// + 1000
// + ...
//
// তারপর সব candle chronological order-এ return হবে.
//
// ============================================================

export async function getHistoricalKlines(
  symbol: string,
  timeframe: string,
  totalCandles: number = 1000,
): Promise<BinanceCandle[]> {

  // ==========================================================
  // GET BINANCE INTERVAL
  // ==========================================================

  const interval =
    binanceIntervals[timeframe];


  // ==========================================================
  // INVALID TIMEFRAME CHECK
  // ==========================================================

  if (!interval) {

    throw new Error(
      `Unsupported timeframe: ${timeframe}`
    );

  }


  // ==========================================================
  // BINANCE MAXIMUM BATCH SIZE
  // ==========================================================

  const batchSize = 1000;


  // ==========================================================
  // ALL HISTORICAL CANDLES
  // ==========================================================

  const allCandles: BinanceCandle[] = [];


  // ==========================================================
  // END TIME
  //
  // প্রথম request latest data থেকে শুরু করবে।
  //
  // পরের request-গুলো আরও পুরোনো data নেবে।
  // ==========================================================

  let endTime: number | undefined;


  // ==========================================================
  // FETCH HISTORICAL DATA IN BATCHES
  // ==========================================================

  while (
    allCandles.length < totalCandles
  ) {

    // --------------------------------------------------------
    // কতগুলো candle এখনো দরকার
    // --------------------------------------------------------

    const remaining =
      totalCandles -
      allCandles.length;


    // --------------------------------------------------------
    // Current batch size
    // --------------------------------------------------------

    const limit =
      Math.min(
        batchSize,
        remaining
      );


    // --------------------------------------------------------
    // Build Binance API URL
    // --------------------------------------------------------

    let url =
      `${BINANCE_API_URL}/klines` +
      `?symbol=${symbol}` +
      `&interval=${interval}` +
      `&limit=${limit}`;


    // --------------------------------------------------------
    // যদি endTime থাকে,
    // তাহলে তার আগের candles চাই।
    // --------------------------------------------------------

    if (
      endTime !== undefined
    ) {

      url +=
        `&endTime=${endTime}`;

    }


    // --------------------------------------------------------
    // REQUEST BINANCE
    // --------------------------------------------------------

    const response =
      await fetch(url);


    // --------------------------------------------------------
    // ERROR CHECK
    // --------------------------------------------------------

    if (!response.ok) {

      throw new Error(
        `Binance Historical Kline API error: ${response.status}`
      );

    }


    // --------------------------------------------------------
    // RAW BINANCE DATA
    // --------------------------------------------------------

    const data =
      await response.json();


    // --------------------------------------------------------
    // NO MORE DATA
    // --------------------------------------------------------

    if (
      !Array.isArray(data) ||
      data.length === 0
    ) {

      break;

    }


    // --------------------------------------------------------
    // CONVERT BINANCE DATA
    // INTO AlphaVision CANDLE OBJECT
    // --------------------------------------------------------

    const batch: BinanceCandle[] =
      data.map(
        (candle: unknown[]) => ({

          openTime:
            Number(candle[0]),

          open:
            Number(candle[1]),

          high:
            Number(candle[2]),

          low:
            Number(candle[3]),

          close:
            Number(candle[4]),

          volume:
            Number(candle[5]),

          closeTime:
            Number(candle[6]),

        })
      );


    // --------------------------------------------------------
    // ADD BATCH
    //
    // Binance latest → older order-এ data দেয়।
    // তাই সামনে unshift করছি।
    // --------------------------------------------------------

    allCandles.unshift(
      ...batch
    );


    // --------------------------------------------------------
    // FIND OLDEST CANDLE
    // --------------------------------------------------------

    const oldestCandle =
      batch[0];


    if (!oldestCandle) {

      break;

    }


    // --------------------------------------------------------
    // NEXT REQUEST WILL FETCH
    // EVEN OLDER CANDLES
    // --------------------------------------------------------

    endTime =
      oldestCandle.openTime - 1;


    // --------------------------------------------------------
    // SAFETY CHECK
    //
    // যদি requested amount-এর চেয়ে কম data পাওয়া যায়,
    // তাহলে আর request করার প্রয়োজন নেই।
    // --------------------------------------------------------

    if (
      batch.length < limit
    ) {

      break;

    }

  }


  // ==========================================================
  // SORT CHRONOLOGICALLY
  //
  // Oldest → Newest
  // ==========================================================

  allCandles.sort(
    (a, b) =>
      a.openTime - b.openTime
  );


  // ==========================================================
  // RETURN REQUESTED AMOUNT
  // ==========================================================

  return allCandles.slice(
    -totalCandles
  );

}


// ============================================================
// GET 24H TICKER
// ============================================================

export async function getBinanceTicker(
  symbol: string,
): Promise<BinanceTicker> {

  // ----------------------------------------------------------
  // Build URL
  // ----------------------------------------------------------

  const url =
    `${BINANCE_API_URL}/ticker/24hr` +
    `?symbol=${symbol}`;


  // ----------------------------------------------------------
  // Request Binance
  // ----------------------------------------------------------

  const response =
    await fetch(url);


  // ----------------------------------------------------------
  // Check response
  // ----------------------------------------------------------

  if (!response.ok) {

    throw new Error(
      `Binance Ticker API error: ${response.status}`
    );

  }


  // ----------------------------------------------------------
  // Get response JSON
  // ----------------------------------------------------------

  const data =
    await response.json();


  // ----------------------------------------------------------
  // Convert response
  // ----------------------------------------------------------

  return {

    symbol:
      data.symbol,

    price:
      Number(data.lastPrice),

    priceChange:
      Number(data.priceChange),

    priceChangePercent:
      Number(data.priceChangePercent),

    highPrice:
      Number(data.highPrice),

    lowPrice:
      Number(data.lowPrice),

    volume:
      Number(data.volume),

    quoteVolume:
      Number(data.quoteVolume),

  };

}

// ============================================================
// BINANCE WEBSOCKET - LIVE KLINE STREAM
// ============================================================
// Binance থেকে real-time candle update নেওয়া হবে.
//
// REST API:
// - প্রথমে historical candles load করবে.
//
// WebSocket:
// - এরপর current candle live update করবে.
// - নতুন candle তৈরি হলে নতুন candle পাঠাবে.
//
// ============================================================

export type BinanceKlineUpdate = {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
  isClosed: boolean;
};


// ============================================================
// CREATE BINANCE KLINE WEBSOCKET
// ============================================================

export function createBinanceKlineStream(
  symbol: string,
  timeframe: string,
  onUpdate: (candle: BinanceKlineUpdate) => void,
  onError?: (error: Event) => void,
  onOpen?: () => void,
  onClose?: () => void,
): WebSocket {

  // ----------------------------------------------------------
  // Convert AlphaVision timeframe
  // to Binance interval
  // ----------------------------------------------------------

  const interval =
    binanceIntervals[timeframe];

  if (!interval) {

    throw new Error(
      `Unsupported timeframe: ${timeframe}`
    );

  }


  // ----------------------------------------------------------
  // Binance WebSocket symbol
  //
  // Binance stream symbol lowercase হওয়া প্রয়োজন।
  // ----------------------------------------------------------

  const streamSymbol =
    symbol.toLowerCase();


  // ----------------------------------------------------------
  // WebSocket URL
  // ----------------------------------------------------------

  const websocketUrl =
    `wss://stream.binance.com:9443/ws/` +
    `${streamSymbol}@kline_${interval}`;


  // ----------------------------------------------------------
  // Create WebSocket
  // ----------------------------------------------------------

  const socket =
    new WebSocket(websocketUrl);


  // ----------------------------------------------------------
  // CONNECTION OPEN
  // ----------------------------------------------------------

  socket.onopen = () => {

    console.log(
      `AlphaVision → Binance WebSocket Connected: ${symbol} ${timeframe}`
    );

    onOpen?.();

  };


  // ----------------------------------------------------------
  // LIVE MESSAGE
  // ----------------------------------------------------------

  socket.onmessage = (event) => {

    try {

      const data =
        JSON.parse(event.data);


      // ------------------------------------------------------
      // Binance Kline event
      // ------------------------------------------------------

      const kline =
        data.k;


      if (!kline) {
        return;
      }


      // ------------------------------------------------------
      // Convert Binance Kline
      // into AlphaVision candle
      // ------------------------------------------------------

      const candle: BinanceKlineUpdate = {

        openTime:
          Number(kline.t),

        open:
          Number(kline.o),

        high:
          Number(kline.h),

        low:
          Number(kline.l),

        close:
          Number(kline.c),

        volume:
          Number(kline.v),

        closeTime:
          Number(kline.T),

        isClosed:
          Boolean(kline.x),

      };


      // ------------------------------------------------------
      // Send live candle to ChartsPage
      // ------------------------------------------------------

      onUpdate(candle);

    } catch (error) {

      console.error(
        "AlphaVision → Binance WebSocket Parse Error:",
        error
      );

    }

  };


  // ----------------------------------------------------------
  // CONNECTION ERROR
  // ----------------------------------------------------------

  socket.onerror = (event) => {

    console.error(
      `AlphaVision → Binance WebSocket Error: ${symbol} ${timeframe}`,
      event
    );

    onError?.(event);

  };


  // ----------------------------------------------------------
  // CONNECTION CLOSED
  // ----------------------------------------------------------

  socket.onclose = () => {

    console.log(
      `AlphaVision → Binance WebSocket Disconnected: ${symbol} ${timeframe}`
    );

    onClose?.();

  };


  // ----------------------------------------------------------
  // RETURN SOCKET
  // ----------------------------------------------------------

  return socket;

}


// ============================================================
// COINGECKO MARKET CAP
// ============================================================

const COINGECKO_API_URL =
  "https://api.coingecko.com/api/v3";


// ------------------------------------------------------------
// AlphaVision symbol → CoinGecko coin ID
// ------------------------------------------------------------

const coinGeckoIds: Record<string, string> = {
  BTCUSDT: "bitcoin",
  ETHUSDT: "ethereum",
  BNBUSDT: "binancecoin",
  SOLUSDT: "solana",
  XRPUSDT: "ripple",
  ADAUSDT: "cardano",
};


// ============================================================
// MARKET CAP TYPE
// ============================================================

export type CoinGeckoMarketData = {
  marketCap: number;
};


// ============================================================
// GET MARKET CAP
// ============================================================

export async function getMarketCap(
  symbol: string
): Promise<number | null> {

  const coinId =
    coinGeckoIds[symbol];

  // ----------------------------------------------------------
  // Unsupported symbol
  // ----------------------------------------------------------

  if (!coinId) {
    console.warn(
      `CoinGecko ID not found for ${symbol}`
    );

    return null;
  }


  // ----------------------------------------------------------
  // Build API URL
  // ----------------------------------------------------------

  const url =
    `${COINGECKO_API_URL}/simple/price` +
    `?ids=${coinId}` +
    `&vs_currencies=usd` +
    `&include_market_cap=true`;


  // ----------------------------------------------------------
  // Request CoinGecko
  // ----------------------------------------------------------

  const response =
    await fetch(url);


  // ----------------------------------------------------------
  // Check response
  // ----------------------------------------------------------

  if (!response.ok) {

    throw new Error(
      `CoinGecko Market Cap API error: ${response.status}`
    );

  }


  // ----------------------------------------------------------
  // Response
  // ----------------------------------------------------------

  const data =
    await response.json();


  const marketCap =
    data?.[coinId]?.usd_market_cap;


  // ----------------------------------------------------------
  // Validate
  // ----------------------------------------------------------

  if (
    typeof marketCap !== "number" ||
    !Number.isFinite(marketCap)
  ) {

    return null;

  }


  return marketCap;
}