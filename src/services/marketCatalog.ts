// ============================================================
// MARKET CATALOG
// AlphaVision
//
// Single source of truth for the market selector.
//
// Live provider:
// - Crypto: Binance Spot
// - Forex: catalog only for now; a real Forex candle provider
//           must be connected before live Forex charts are enabled.
// ============================================================

export type MarketCategory = "Crypto" | "Forex";
export type MarketSource = "BINANCE" | "FOREX";

export type MarketInstrument = {
  id: string;
  symbol: string;
  name: string;
  baseAsset: string;
  quoteAsset: string;
  category: MarketCategory;
  source: MarketSource;
};

export const DEFAULT_MARKET: MarketInstrument = {
  id: "BTCUSDT",
  symbol: "BTCUSDT",
  name: "Bitcoin / Tether",
  baseAsset: "BTC",
  quoteAsset: "USDT",
  category: "Crypto",
  source: "BINANCE",
};

// Fallback crypto list used if Binance exchangeInfo cannot be loaded.
const fallbackCryptoMarkets: MarketInstrument[] = [
  ["BTCUSDT", "Bitcoin / Tether", "BTC", "USDT"],
  ["ETHUSDT", "Ethereum / Tether", "ETH", "USDT"],
  ["BNBUSDT", "BNB / Tether", "BNB", "USDT"],
  ["SOLUSDT", "Solana / Tether", "SOL", "USDT"],
  ["XRPUSDT", "XRP / Tether", "XRP", "USDT"],
  ["ADAUSDT", "Cardano / Tether", "ADA", "USDT"],
  ["DOGEUSDT", "Dogecoin / Tether", "DOGE", "USDT"],
  ["AVAXUSDT", "Avalanche / Tether", "AVAX", "USDT"],
  ["DOTUSDT", "Polkadot / Tether", "DOT", "USDT"],
  ["LINKUSDT", "Chainlink / Tether", "LINK", "USDT"],
  ["TRXUSDT", "TRON / Tether", "TRX", "USDT"],
  ["LTCUSDT", "Litecoin / Tether", "LTC", "USDT"],
  ["BCHUSDT", "Bitcoin Cash / Tether", "BCH", "USDT"],
  ["ATOMUSDT", "Cosmos / Tether", "ATOM", "USDT"],
  ["UNIUSDT", "Uniswap / Tether", "UNI", "USDT"],
].map(([symbol, name, baseAsset, quoteAsset]) => ({
  id: symbol,
  symbol,
  name,
  baseAsset,
  quoteAsset,
  category: "Crypto" as const,
  source: "BINANCE" as const,
}));

// Common Forex pairs.
// These are intentionally catalog entries only until a real Forex
// market-data provider is connected.
export const forexMarkets: MarketInstrument[] = [
  ["EURUSD", "Euro / US Dollar", "EUR", "USD"],
  ["GBPUSD", "British Pound / US Dollar", "GBP", "USD"],
  ["USDJPY", "US Dollar / Japanese Yen", "USD", "JPY"],
  ["USDCHF", "US Dollar / Swiss Franc", "USD", "CHF"],
  ["AUDUSD", "Australian Dollar / US Dollar", "AUD", "USD"],
  ["USDCAD", "US Dollar / Canadian Dollar", "USD", "CAD"],
  ["NZDUSD", "New Zealand Dollar / US Dollar", "NZD", "USD"],
  ["EURGBP", "Euro / British Pound", "EUR", "GBP"],
  ["EURJPY", "Euro / Japanese Yen", "EUR", "JPY"],
  ["GBPJPY", "British Pound / Japanese Yen", "GBP", "JPY"],
  ["EURCHF", "Euro / Swiss Franc", "EUR", "CHF"],
  ["AUDJPY", "Australian Dollar / Japanese Yen", "AUD", "JPY"],
  ["CADJPY", "Canadian Dollar / Japanese Yen", "CAD", "JPY"],
  ["CHFJPY", "Swiss Franc / Japanese Yen", "CHF", "JPY"],
  ["EURAUD", "Euro / Australian Dollar", "EUR", "AUD"],
  ["EURNZD", "Euro / New Zealand Dollar", "EUR", "NZD"],
  ["GBPAUD", "British Pound / Australian Dollar", "GBP", "AUD"],
  ["GBPCHF", "British Pound / Swiss Franc", "GBP", "CHF"],
].map(([symbol, name, baseAsset, quoteAsset]) => ({
  id: symbol,
  symbol,
  name,
  baseAsset,
  quoteAsset,
  category: "Forex" as const,
  source: "FOREX" as const,
}));

export const fallbackMarketCatalog = [
  ...fallbackCryptoMarkets,
  ...forexMarkets,
];

type BinanceExchangeSymbol = {
  symbol?: string;
  status?: string;
  baseAsset?: string;
  quoteAsset?: string;
  isSpotTradingAllowed?: boolean;
};

type BinanceExchangeInfoResponse = {
  symbols?: BinanceExchangeSymbol[];
};

const BINANCE_EXCHANGE_INFO_URL =
  "https://api.binance.com/api/v3/exchangeInfo";

let cachedCryptoMarkets: MarketInstrument[] | null = null;

export async function getCryptoMarkets(): Promise<MarketInstrument[]> {
  if (cachedCryptoMarkets) {
    return cachedCryptoMarkets;
  }

  try {
    const response = await fetch(BINANCE_EXCHANGE_INFO_URL);

    if (!response.ok) {
      throw new Error(
        `Binance exchangeInfo error: ${response.status}`
      );
    }

    const data =
      (await response.json()) as BinanceExchangeInfoResponse;

    const markets = (data.symbols ?? [])
      .filter(
        (item) =>
          item.status === "TRADING" &&
          item.quoteAsset === "USDT" &&
          item.isSpotTradingAllowed !== false &&
          Boolean(item.symbol) &&
          Boolean(item.baseAsset)
      )
      .map((item) => ({
        id: item.symbol!,
        symbol: item.symbol!,
        name: `${item.baseAsset!} / USDT`,
        baseAsset: item.baseAsset!,
        quoteAsset: "USDT",
        category: "Crypto" as const,
        source: "BINANCE" as const,
      }))
      .sort((a, b) => a.symbol.localeCompare(b.symbol));

    cachedCryptoMarkets =
      markets.length > 0 ? markets : fallbackCryptoMarkets;

    return cachedCryptoMarkets;
  } catch (error) {
    console.warn(
      "AlphaVision → Unable to load Binance market catalog. Using fallback list.",
      error
    );

    cachedCryptoMarkets = fallbackCryptoMarkets;
    return cachedCryptoMarkets;
  }
}

export async function getMarketCatalog(): Promise<MarketInstrument[]> {
  const cryptoMarkets = await getCryptoMarkets();

  return [...cryptoMarkets, ...forexMarkets];
}
