import { useMemo, useState } from "react";

import MarketHeader from "../../components/Market/MarketHeader";

import MarketFilters, {
  type MarketFilterCategory,
} from "../../components/Market/MarketFilters";

import MarketTable, {
  marketData,
} from "../../components/Market/MarketTable";

// ============================================================
// MARKET PAGE
// এখানে Market Page-এর state এবং filtering logic থাকবে।
// ============================================================

export default function MarketPage() {

  // ==========================================================
  // SEARCH STATE
  // ==========================================================

  const [searchTerm, setSearchTerm] = useState("");

  // ==========================================================
  // CATEGORY STATE
  // ==========================================================

  const [selectedCategory, setSelectedCategory] =
    useState<MarketFilterCategory>("All");

    // ==========================================================
// SELECTED ASSET STATE
//
// Market Table-এর View button চাপলে
// কোন asset দেখা হচ্ছে সেটা এখানে থাকবে.
// ==========================================================

const [selectedAsset, setSelectedAsset] =
  useState<(typeof marketData)[number] | null>(null);

  // ==========================================================
  // FILTER MARKET DATA
  //
  // প্রথমে category অনুযায়ী filter হবে।
  // তারপর search অনুযায়ী filter হবে।
  // ==========================================================

  const filteredMarketData = useMemo(() => {

    const normalizedSearch = searchTerm
      .trim()
      .toLowerCase();

    return marketData.filter((item) => {

      // ------------------------------------------------------
      // CATEGORY FILTER
      // ------------------------------------------------------

      const matchesCategory =
        selectedCategory === "All"
          ? true
          : selectedCategory === "Favorites"
            ? item.favorite
            : item.category === selectedCategory;

      // ------------------------------------------------------
      // SEARCH FILTER
      // Symbol অথবা Name দিয়ে search করা যাবে।
      // ------------------------------------------------------

      const matchesSearch =
        normalizedSearch === ""
          ? true
          : item.symbol
              .toLowerCase()
              .includes(normalizedSearch) ||
            item.name
              .toLowerCase()
              .includes(normalizedSearch);

      // ------------------------------------------------------
      // BOTH CONDITIONS MUST BE TRUE
      // ------------------------------------------------------

      return matchesCategory && matchesSearch;

    });

  }, [searchTerm, selectedCategory]);

  // ==========================================================
  // PAGE UI
  // ==========================================================

  return (

    <main className="min-h-full">

      {/* ======================================================
          MARKET HEADER
      ======================================================= */}

      <MarketHeader />

      {/* ======================================================
          SEARCH + CATEGORY FILTER
      ======================================================= */}

      <MarketFilters
        searchTerm={searchTerm}
        selectedCategory={selectedCategory}
        onSearchChange={setSearchTerm}
        onCategoryChange={setSelectedCategory}
      />

      {/* ======================================================
          MARKET TABLE
      ======================================================= */}

      <MarketTable
  data={filteredMarketData}
  onViewAsset={setSelectedAsset}
/>

      {/* ======================================================
          ASSET DETAILS MODAL
          ------------------------------------------------------
          Market Table-এর View button চাপলে
          selectedAsset-এর details এখানে দেখাবে।
      ======================================================= */}

      {selectedAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedAsset(null)}
        >
          {/* ==================================================
              MODAL CARD
              --------------------------------------------------
              Card-এ click করলে modal বন্ধ হবে না।
          ================================================== */}

          <div
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

            {/* ==================================================
                MODAL HEADER
            ================================================== */}

            <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">

              <div className="flex items-center gap-3">

                {/* Asset Avatar */}
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-400">
                  {selectedAsset.symbol.charAt(0)}
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-100">
                    {selectedAsset.symbol}
                  </h2>

                  <p className="mt-0.5 text-xs text-slate-400">
                    {selectedAsset.name}
                  </p>
                </div>

              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedAsset(null)}
                className="rounded-md px-2 py-1 text-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                ×
              </button>

            </div>

            {/* ==================================================
                PRICE
            ================================================== */}

            <div className="px-6 py-6">

              <p className="text-xs text-slate-400">
                Current Price
              </p>

              <div className="mt-1 flex items-end gap-3">

                <span className="text-3xl font-bold text-slate-100">
                  {selectedAsset.price}
                </span>

                <span
                  className={
                    selectedAsset.isPositive
                      ? "mb-1 text-sm font-medium text-emerald-400"
                      : "mb-1 text-sm font-medium text-red-400"
                  }
                >
                  {selectedAsset.changePercent}
                </span>

              </div>

            </div>

            {/* ==================================================
                MARKET DETAILS
            ================================================== */}

            <div className="grid grid-cols-2 gap-3 px-6 pb-6">

              {/* 24h Change */}
              <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs text-slate-400">
                  24h Change
                </p>

                <p
                  className={
                    selectedAsset.isPositive
                      ? "mt-2 font-medium text-emerald-400"
                      : "mt-2 font-medium text-red-400"
                  }
                >
                  {selectedAsset.change24h}
                </p>
              </div>

              {/* Category */}
              <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs text-slate-400">
                  Category
                </p>

                <p className="mt-2 font-medium text-slate-100">
                  {selectedAsset.category}
                </p>
              </div>

              {/* Volume */}
              <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs text-slate-400">
                  Volume
                </p>

                <p className="mt-2 font-medium text-slate-100">
                  {selectedAsset.volume}
                </p>
              </div>

              {/* Market Cap */}
              <div className="rounded-lg border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs text-slate-400">
                  Market Cap
                </p>

                <p className="mt-2 font-medium text-slate-100">
                  {selectedAsset.marketCap}
                </p>
              </div>

            </div>

            {/* ==================================================
                MODAL FOOTER
            ================================================== */}

            <div className="flex justify-end border-t border-slate-700 px-6 py-4">

              <button
                type="button"
                onClick={() => setSelectedAsset(null)}
                className="rounded-md border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-400"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

    </main>

  );
}