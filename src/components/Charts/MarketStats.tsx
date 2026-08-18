// ============================================================
// MARKET STATS
// Selected asset-এর live market information
// ============================================================

import type { BinanceTicker } from "../../services/binanceMarket";

// ============================================================
// PROPS
// ============================================================

type MarketStatsProps = {
  ticker: BinanceTicker | null;
  marketCap: number | null;
};

// ============================================================
// FORMAT PRICE
// ============================================================

function formatPrice(value: number) {
  if (!Number.isFinite(value)) {
    return "—";
  }

  if (value >= 1000) {
    return `$${value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  if (value >= 1) {
    return `$${value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })}`;
  }

  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })}`;
}

// ============================================================
// FORMAT VOLUME
// ============================================================

function formatVolume(value: number) {
  if (!Number.isFinite(value)) {
    return "—";
  }

  if (value >= 1_000_000_000_000) {
    return `$${(value / 1_000_000_000_000).toFixed(2)}T`;
  }

  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(2)}B`;
  }

  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }

  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(2)}K`;
  }

  return `$${value.toFixed(2)}`;
}

// ============================================================
// MARKET STATS COMPONENT
// ============================================================

export default function MarketStats({
  ticker,
  marketCap,
}: MarketStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 border-t border-slate-700 bg-slate-800/40 p-4 md:grid-cols-4">

      {/* ======================================================
          24H HIGH
      ======================================================= */}

      <div>
        <p className="text-xs text-slate-500">
          24h High
        </p>

        <p className="mt-1 text-sm font-semibold text-white">
          {ticker
            ? formatPrice(Number(ticker.highPrice))
            : "—"}
        </p>
      </div>


      {/* ======================================================
          24H LOW
      ======================================================= */}

      <div>
        <p className="text-xs text-slate-500">
          24h Low
        </p>

        <p className="mt-1 text-sm font-semibold text-white">
          {ticker
            ? formatPrice(Number(ticker.lowPrice))
            : "—"}
        </p>
      </div>


      {/* ======================================================
          24H VOLUME
      ======================================================= */}

      <div>
        <p className="text-xs text-slate-500">
          24h Volume
        </p>

        <p className="mt-1 text-sm font-semibold text-white">
          {ticker
            ? formatVolume(Number(ticker.quoteVolume))
            : "—"}
        </p>
      </div>


      {/* ======================================================
          MARKET CAP
      ======================================================= */}

      <div>
  <p className="text-xs text-slate-500">
    Market Cap
  </p>

  <p className="mt-1 text-sm font-semibold text-white">
    {marketCap
      ? formatVolume(marketCap)
      : "—"}
  </p>
</div>

    </div>
  );
}