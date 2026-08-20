// ============================================================
// MARKET SELECTOR
// AlphaVision
//
// Crypto: all active Binance Spot USDT pairs.
// Forex: catalog is shown, but disabled until a forex provider
// is connected. This prevents fake/unsupported chart data.
// ============================================================

import { useEffect, useMemo, useState } from "react";
import {
  Bitcoin,
  Check,
  ChevronDown,
  Globe2,
  Loader2,
  Search,
} from "lucide-react";

import {
  DEFAULT_MARKET,
  forexMarkets,
  getCryptoMarkets,
  type MarketCategory,
  type MarketInstrument,
} from "../../services/marketCatalog";

type MarketSelectorProps = {
  selectedMarket?: MarketInstrument;
  onMarketChange?: (market: MarketInstrument) => void;
};

export default function MarketSelector({
  selectedMarket = DEFAULT_MARKET,
  onMarketChange,
}: MarketSelectorProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<MarketCategory>("Crypto");
  const [query, setQuery] = useState("");
  const [cryptoMarkets, setCryptoMarkets] = useState<MarketInstrument[]>([
    DEFAULT_MARKET,
  ]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMarkets() {
      try {
        setLoading(true);
        setLoadError(null);
        const markets = await getCryptoMarkets();
        if (!cancelled && markets.length > 0) {
          setCryptoMarkets(markets);
        }
      } catch (error) {
        console.error("AlphaVision → Binance market catalog failed:", error);
        if (!cancelled) {
          setLoadError("Unable to load Binance symbols");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadMarkets();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleMarkets = useMemo(() => {
    const source = category === "Crypto" ? cryptoMarkets : forexMarkets;
    const normalized = query.trim().toLowerCase();

    if (!normalized) return source;

    return source.filter(
      (market) =>
        market.symbol.toLowerCase().includes(normalized) ||
        market.name.toLowerCase().includes(normalized)
    );
  }, [category, cryptoMarkets, query]);

  const handleSelect = (market: MarketInstrument) => {
    onMarketChange?.(market);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 transition hover:border-blue-500"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-warning text-white">
          {selectedMarket.category === "Crypto" ? (
            <Bitcoin size={13} strokeWidth={2.5} />
          ) : (
            <Globe2 size={12} strokeWidth={2.5} />
          )}
        </span>
        <span className="text-sm font-medium text-text">
          {selectedMarket.symbol}
        </span>
        <ChevronDown
          size={14}
          className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-[100] mt-2 w-[360px] overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
          <div className="border-b border-border p-3">
            <div className="mb-2 text-xs font-semibold text-white">
              Select Market
            </div>

            <div className="flex gap-1 rounded-lg bg-slate-900/70 p-1">
              {(["Crypto", "Forex"] as MarketCategory[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setCategory(item);
                    setQuery("");
                  }}
                  className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    category === item
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mt-2 flex items-center gap-2 rounded-md border border-slate-700 bg-slate-950/60 px-2.5 py-2">
              <Search size={14} className="text-slate-500" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${category.toLowerCase()}...`}
                className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
              />
              {loading && category === "Crypto" && (
                <Loader2 size={14} className="animate-spin text-slate-500" />
              )}
            </div>
          </div>

          <div className="max-h-[430px] overflow-y-auto p-1.5">
            {loadError && category === "Crypto" && (
              <div className="px-3 py-2 text-[11px] text-amber-400">
                {loadError}. Showing the default list.
              </div>
            )}

            {visibleMarkets.map((market) => {
              const selected = market.symbol === selectedMarket.symbol;

              return (
                <button
                  key={`${market.category}-${market.symbol}`}
                  type="button"
                  disabled={false}
                  onClick={() => handleSelect(market)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                    selected
                      ? "bg-blue-600/15"
                      : "hover:bg-slate-700/50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700 text-[10px] font-semibold text-white">
                      {market.category === "Crypto" ? "₿" : "FX"}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-text">
                        {market.symbol}
                      </div>
                      <div className="truncate text-[11px] text-muted">
                        {market.name}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {selected ? (
                      <Check size={16} className="text-blue-500" />
                    ) : null}
                  </div>
                </button>
              );
            })}

            {visibleMarkets.length === 0 && (
              <div className="px-3 py-6 text-center text-xs text-slate-500">
                No markets found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
