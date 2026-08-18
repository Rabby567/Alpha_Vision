

// ============================================================
// MARKET DATA TYPE
// ============================================================

export type MarketCategory =
  | "Crypto"
  | "Forex"
  | "Stocks"
  | "Commodities";

export type MarketItem = {
  symbol: string;
  name: string;
  category: MarketCategory;
  price: string;
  change24h: string;
  changePercent: string;
  volume: string;
  marketCap: string;
  isPositive: boolean;
  favorite: boolean;
};

// ============================================================
// MARKET DATA
// এখন temporary data।
// পরে API থেকে real-time data আসবে।
// ============================================================

export const marketData: MarketItem[] = [
  // -------------------- CRYPTO --------------------

  {
    symbol: "BTCUSDT",
    name: "Bitcoin",
    category: "Crypto",
    price: "$69,745.32",
    change24h: "+$1,642.18",
    changePercent: "+2.35%",
    volume: "$28.45B",
    marketCap: "$1.38T",
    isPositive: true,
    favorite: true,
  },

  {
    symbol: "ETHUSDT",
    name: "Ethereum",
    category: "Crypto",
    price: "$3,805.21",
    change24h: "+$64.52",
    changePercent: "+1.72%",
    volume: "$14.82B",
    marketCap: "$457.20B",
    isPositive: true,
    favorite: false,
  },

  {
    symbol: "BNBUSDT",
    name: "BNB",
    category: "Crypto",
    price: "$611.43",
    change24h: "+$5.91",
    changePercent: "+0.98%",
    volume: "$1.82B",
    marketCap: "$91.34B",
    isPositive: true,
    favorite: false,
  },

  {
    symbol: "SOLUSDT",
    name: "Solana",
    category: "Crypto",
    price: "$175.24",
    change24h: "+$5.46",
    changePercent: "+3.21%",
    volume: "$3.14B",
    marketCap: "$81.32B",
    isPositive: true,
    favorite: true,
  },

  {
    symbol: "XRPUSDT",
    name: "XRP",
    category: "Crypto",
    price: "$0.5286",
    change24h: "-$0.0024",
    changePercent: "-0.45%",
    volume: "$1.21B",
    marketCap: "$29.41B",
    isPositive: false,
    favorite: false,
  },

  {
    symbol: "ADAUSDT",
    name: "Cardano",
    category: "Crypto",
    price: "$0.4621",
    change24h: "+$0.0031",
    changePercent: "+0.67%",
    volume: "$482.16M",
    marketCap: "$16.54B",
    isPositive: true,
    favorite: false,
  },

  {
    symbol: "MATICUSDT",
    name: "Polygon",
    category: "Crypto",
    price: "$0.7345",
    change24h: "+$0.0081",
    changePercent: "+1.12%",
    volume: "$391.84M",
    marketCap: "$6.82B",
    isPositive: true,
    favorite: false,
  },

  // -------------------- FOREX --------------------

  {
    symbol: "EURUSD",
    name: "Euro / US Dollar",
    category: "Forex",
    price: "1.1352",
    change24h: "+0.0041",
    changePercent: "+0.36%",
    volume: "$8.21B",
    marketCap: "Forex",
    isPositive: true,
    favorite: true,
  },

  {
    symbol: "GBPUSD",
    name: "British Pound / US Dollar",
    category: "Forex",
    price: "1.3421",
    change24h: "-0.0028",
    changePercent: "-0.21%",
    volume: "$6.74B",
    marketCap: "Forex",
    isPositive: false,
    favorite: false,
  },

  // -------------------- STOCKS --------------------

  {
    symbol: "AAPL",
    name: "Apple Inc.",
    category: "Stocks",
    price: "$201.54",
    change24h: "+$2.41",
    changePercent: "+1.21%",
    volume: "$4.62B",
    marketCap: "$3.01T",
    isPositive: true,
    favorite: true,
  },

  {
    symbol: "TSLA",
    name: "Tesla Inc.",
    category: "Stocks",
    price: "$342.18",
    change24h: "-$4.52",
    changePercent: "-1.30%",
    volume: "$3.17B",
    marketCap: "$1.10T",
    isPositive: false,
    favorite: false,
  },

  // -------------------- COMMODITIES --------------------

  {
    symbol: "XAUUSD",
    name: "Gold",
    category: "Commodities",
    price: "$3,325.80",
    change24h: "+$18.40",
    changePercent: "+0.56%",
    volume: "$2.84B",
    marketCap: "Commodity",
    isPositive: true,
    favorite: true,
  },

  {
    symbol: "XAGUSD",
    name: "Silver",
    category: "Commodities",
    price: "$33.72",
    change24h: "+$0.31",
    changePercent: "+0.93%",
    volume: "$842.16M",
    marketCap: "Commodity",
    isPositive: true,
    favorite: false,
  },
];

// ============================================================
// COIN AVATAR
// ============================================================

function CoinAvatar({ symbol }: { symbol: string }) {
  const letter = symbol.charAt(0);

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-400">
      {letter}
    </div>
  );
}

// ============================================================
// MARKET TABLE PROPS
// ============================================================

type MarketTableProps = {
  data: MarketItem[];

  // View button click করলে selected asset
  // parent component-এ পাঠাবে
  onViewAsset: (item: MarketItem) => void;
};

// ============================================================
// MARKET TABLE
// ============================================================

export default function MarketTable({
  data,
  onViewAsset,
}: MarketTableProps) {

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-800/70">

      {/* ======================================================
          TABLE HEADER
      ======================================================= */}

      <div className="flex items-center justify-between border-b border-slate-700/70 px-5 py-4">

        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Market Overview
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Current market prices and performance
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Live Data
        </div>

      </div>

      {/* ======================================================
          TABLE
      ======================================================= */}

      <div className="overflow-x-auto">

        <table className="w-full min-w-[900px] border-collapse">

          {/* TABLE HEADER */}

          <thead>
            <tr className="border-b border-slate-700/70 text-left text-xs text-slate-400">

              <th className="px-5 py-3 font-medium">
                Asset
              </th>

              <th className="px-5 py-3 text-right font-medium">
                Price
              </th>

              <th className="px-5 py-3 text-right font-medium">
                24h Change
              </th>

              <th className="px-5 py-3 text-right font-medium">
                24h %
              </th>

              <th className="px-5 py-3 text-right font-medium">
                Volume
              </th>

              <th className="px-5 py-3 text-right font-medium">
                Market Cap
              </th>

              <th className="px-5 py-3 text-center font-medium">
                Action
              </th>

            </tr>
          </thead>

          {/* TABLE BODY */}

          <tbody>

            {data.map((item) => (

              <tr
                key={item.symbol}
                className="border-b border-slate-700/50 transition-colors last:border-b-0 hover:bg-slate-700/20"
              >

                {/* ASSET */}

                <td className="px-5 py-4">

                  <div className="flex items-center gap-3">

                    <CoinAvatar symbol={item.symbol} />

                    <div>

                      <div className="font-medium text-slate-100">
                        {item.symbol}
                      </div>

                      <div className="mt-0.5 text-xs text-slate-400">
                        {item.name}
                      </div>

                    </div>

                  </div>

                </td>

                {/* PRICE */}

                <td className="px-5 py-4 text-right">
                  <span className="font-medium text-slate-100">
                    {item.price}
                  </span>
                </td>

                {/* 24H CHANGE */}

                <td className="px-5 py-4 text-right">

                  <span
                    className={
                      item.isPositive
                        ? "text-emerald-400"
                        : "text-red-400"
                    }
                  >
                    {item.change24h}
                  </span>

                </td>

                {/* 24H % */}

                <td className="px-5 py-4 text-right">

                  <span
                    className={
                      item.isPositive
                        ? "font-medium text-emerald-400"
                        : "font-medium text-red-400"
                    }
                  >
                    {item.changePercent}
                  </span>

                </td>

                {/* VOLUME */}

                <td className="px-5 py-4 text-right text-slate-300">
                  {item.volume}
                </td>

                {/* MARKET CAP */}

                <td className="px-5 py-4 text-right text-slate-300">
                  {item.marketCap}
                </td>

                {/* ACTION */}

                <td className="px-5 py-4 text-center">

                  <button
  type="button"
  onClick={() => onViewAsset(item)}
  className="rounded-md border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-400"
>
  View
</button>

                </td>

              </tr>

            ))}

            {/* ==================================================
                NO RESULT MESSAGE
            =================================================== */}

            {data.length === 0 && (

              <tr>

                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  No market found.
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </section>
  );
}