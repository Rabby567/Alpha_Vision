// ============================================================
// CHART TOOLBAR
//
// এখানে থাকবে:
// - Selected trading pair
// - Current price
// - 24h change
// - Timeframe buttons
// ============================================================


// ============================================================
// PROPS TYPE
// ============================================================

type ChartToolbarProps = {
  symbol: string;
  timeframe: string;
  onTimeframeChange: (timeframe: string) => void;

  // Binance live ticker data
  price: number | null;
  priceChangePercent: number | null;
};


// ============================================================
// MARKET NAMES
// ============================================================

const marketNames: Record<string, string> = {
  BTCUSDT: "Bitcoin / Tether",
  ETHUSDT: "Ethereum / Tether",
  BNBUSDT: "BNB / Tether",
  SOLUSDT: "Solana / Tether",
  XRPUSDT: "XRP / Tether",
  ADAUSDT: "Cardano / Tether",
};


// ============================================================
// CHART TOOLBAR COMPONENT
// ============================================================

export default function ChartToolbar({
  symbol,
  timeframe,
  onTimeframeChange,
  price,
  priceChangePercent,
}: ChartToolbarProps) {

  // ==========================================================
  // AVAILABLE TIMEFRAMES
  // ==========================================================

  const timeframes = [
    "1m",
    "5m",
    "15m",
    "1H",
    "4H",
    "1D",
  ];


  // ==========================================================
  // MARKET NAME
  // ==========================================================

  const marketName =
    marketNames[symbol] ?? symbol;


  // ==========================================================
  // PRICE DISPLAY
  // ==========================================================

  const formattedPrice =
    price !== null
      ? `$${price.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 8,
        })}`
      : "Loading...";


  // ==========================================================
  // 24H CHANGE DISPLAY
  // ==========================================================

  const formattedChange =
    priceChangePercent !== null
      ? `${priceChangePercent >= 0 ? "+" : ""}${priceChangePercent.toFixed(2)}%`
      : "--";


  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (

    <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/70 px-4 py-3">

      {/* ======================================================
          LEFT SIDE
          Selected Trading Pair
      ======================================================= */}

      <div className="flex items-center gap-3">

        {/* ====================================================
            ASSET ICON
        ===================================================== */}

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-sm font-semibold text-white">

          ₿

        </div>


        {/* ====================================================
            ASSET NAME
        ===================================================== */}

        <div>

          <div className="text-sm font-semibold text-white">
            {symbol}
          </div>

          <div className="text-xs text-slate-400">
            {marketName}
          </div>

        </div>


        {/* ====================================================
            CURRENT PRICE
        ===================================================== */}

        <div className="ml-4">

          <div className="text-sm font-semibold text-white">
            {formattedPrice}
          </div>

          <div
            className={`text-xs ${
              (priceChangePercent ?? 0) >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {formattedChange}
          </div>

        </div>

      </div>


      {/* ======================================================
          RIGHT SIDE
          TIMEFRAME BUTTONS
      ======================================================= */}

      <div className="flex items-center gap-1">

        {timeframes.map((item) => {

          // --------------------------------------------------
          // Check selected timeframe
          // --------------------------------------------------

          const isActive =
            timeframe === item;


          return (

            <button
              key={item}
              type="button"

              // ------------------------------------------------
              // Change timeframe
              // ------------------------------------------------

              onClick={() =>
                onTimeframeChange(item)
              }

              className={`
                rounded-md
                px-3
                py-1.5
                text-xs
                font-medium
                transition-colors

                ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:bg-slate-700 hover:text-white"
                }
              `}
            >

              {item}

            </button>

          );

        })}

      </div>

    </div>

  );
}