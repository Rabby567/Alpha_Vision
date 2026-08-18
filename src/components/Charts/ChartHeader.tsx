// ============================================================
// CHART HEADER
// AlphaVision Charts page-এর উপরের heading section
// ============================================================

export default function ChartHeader() {
  return (
    <div className="flex items-start justify-between mb-6">

      {/* ======================================================
          PAGE TITLE
      ======================================================= */}

      <div>
        <h1 className="text-2xl font-semibold text-white">
          Charts
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Analyze price movements, trends and market data.
        </p>
      </div>

      {/* ======================================================
          MARKET STATUS
      ======================================================= */}

      <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2">

        <span className="h-2 w-2 rounded-full bg-emerald-400" />

        <span className="text-sm text-emerald-400">
          Live Market
        </span>

      </div>

    </div>
  );
}