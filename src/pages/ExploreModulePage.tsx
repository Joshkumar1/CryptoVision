import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass, TrendingUp, TrendingDown, Flame, Search, Filter,
  Sparkles, Activity, Layers, ArrowUpRight, ArrowDownRight, Globe, CheckCircle2, ChevronRight
} from "lucide-react";
import { AssetIntelligenceService } from "@/lib/intelligence/AssetIntelligenceService";
import { useCoins, useMarketOverview } from "@/hooks/useMarketData";
import { CurrencyPreferenceService } from "@/lib/currency/CurrencyPreferenceService";
import { CurrencyService } from "@/lib/currency/CurrencyService";
import { ExpertiseSelector } from "@/components/shared/ExpertiseSelector";
import { useExpertiseStore } from "@/stores/expertiseStore";
import { cn } from "@/lib/utils";

// Mini Sparkline SVG Renderer for Explore Cards
function QuickSparkline({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  if (!data || data.length === 0) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 120;
  const height = 36;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(" ");

  const color = isPositive ? "#00dc82" : "#ff5b5b";

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export const ExploreModulePage: React.FC = () => {
  const navigate = useNavigate();
  useExpertiseStore();
  const [selectedTab, setSelectedTab] = useState<"TRENDING" | "GAINERS" | "LOSERS" | "MOST_TRADED" | "NEW" | "CATEGORIES">("TRENDING");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [minMarketCap, setMinMarketCap] = useState<number>(0);
  const [selectedPerf, setSelectedPerf] = useState<"ALL" | "GAINERS" | "LOSERS">("ALL");
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const currency = CurrencyPreferenceService.getSelectedCurrency();
  const { data: liveCoins, isLoading: coinsLoading } = useCoins(0, 100);
  const { data: marketData } = useMarketOverview();
  const overview = marketData?.overview;

  const assets = useMemo(
    () => AssetIntelligenceService.mergeLiveCatalog(liveCoins, overview),
    [liveCoins, overview]
  );

  // Filtered and sorted asset dataset across all live + curated coins
  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = assets.filter((ast) => {
      const matchesSearch =
        !q ||
        ast.identity.name.toLowerCase().includes(q) ||
        ast.identity.symbol.toLowerCase().includes(q) ||
        ast.identity.category.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === "ALL" ||
        ast.identity.category.toLowerCase().includes(selectedCategory.toLowerCase());
      const matchesCap = ast.market.marketCapUsd >= minMarketCap;

      let matchesPerf = true;
      if (selectedPerf === "GAINERS") matchesPerf = ast.market.priceChange24h > 0;
      if (selectedPerf === "LOSERS") matchesPerf = ast.market.priceChange24h < 0;

      return matchesSearch && matchesCategory && matchesCap && matchesPerf;
    });

    if (selectedTab === "GAINERS") {
      return [...list].sort((a, b) => b.market.priceChange24h - a.market.priceChange24h);
    }
    if (selectedTab === "LOSERS") {
      return [...list].sort((a, b) => a.market.priceChange24h - b.market.priceChange24h);
    }
    if (selectedTab === "MOST_TRADED") {
      return [...list].sort((a, b) => b.market.volume24hUsd - a.market.volume24hUsd);
    }
    if (selectedTab === "NEW") {
      return [...list].sort((a, b) => b.market.priceChange7d - a.market.priceChange7d);
    }
    return list;
  }, [assets, searchQuery, selectedCategory, minMarketCap, selectedPerf, selectedTab]);

  const displayedAssets = useMemo(
    () => (searchQuery.trim() ? filteredAssets : filteredAssets.slice(0, visibleCount)),
    [filteredAssets, searchQuery, visibleCount]
  );

  const remainingCount = Math.max(0, filteredAssets.length - displayedAssets.length);

  return (
    <div className="space-y-8 pb-16">
      {/* ── MODULE HEADER ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5">
            <span className="p-2 rounded-2xl bg-amber-400/15 text-amber-400 border border-amber-400/30">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
              Module 1 — Discovery & Awareness
            </span>
          </div>
          <h1 className="dg-display text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            ✦ Explore Market Intelligence
          </h1>
          <p className="text-[13px] text-white/60 mt-1.5 max-w-xl leading-relaxed">
            Answers: <strong className="text-white font-semibold">"What is happening in the market right now?"</strong> Optimized for fast scanning, real-time market awareness, and instant visual discovery.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <ExpertiseSelector />
        </div>
      </div>

      {/* ── 1. GLOBAL MARKET OVERVIEW BAR ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            Total Market Cap
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-white block truncate">
            {CurrencyService.formatCompactValue(overview?.totalMarketCap ?? 2.85e12, currency)}
          </span>
          <span className={cn("tabular text-[11px] font-semibold block mt-0.5 truncate", (overview?.marketCapChangePercentage24h ?? 2.48) >= 0 ? "text-[#00dc82]" : "text-rose-400")}>
            {(overview?.marketCapChangePercentage24h ?? 2.48) >= 0 ? "+" : ""}
            {(overview?.marketCapChangePercentage24h ?? 2.48).toFixed(2)}% (24H)
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            24h Market Volume
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-white block truncate">
            {CurrencyService.formatCompactValue(overview?.totalVolume ?? 1.14e11, currency)}
          </span>
          <span className="text-[10px] font-medium text-white/40 block mt-0.5 truncate">Global Spot + Deriv.</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            BTC Dominance
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-amber-400">
            {(overview?.btcDominance ?? 57.4).toFixed(1)}%
          </span>
          <span className="text-[10px] font-medium text-white/40 block mt-0.5 truncate">Sovereign Layer 1</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            ETH Dominance
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-cyan-400">
            {(overview?.ethDominance ?? 15.2).toFixed(1)}%
          </span>
          <span className="text-[10px] font-medium text-white/40 block mt-0.5 truncate">Smart Contract</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            Available Now
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-[#00dc82]">
            {assets.length} Coins
          </span>
          <span className="text-[10px] font-medium text-[#00dc82]/80 block mt-0.5 truncate">
            {liveCoins?.length ? "Live Feed Active" : "Curated Offline"}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            Tracked Globally
          </span>
          <span className="dg-display tabular text-[15px] font-bold text-white">
            {(overview?.activeCryptocurrencies ?? 12480).toLocaleString()}
          </span>
          <span className="text-[10px] font-medium text-white/40 block mt-0.5 truncate">Verified Exchanges</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#0b0e17] border border-white/10 overflow-hidden">
          <span className="text-[10px] font-semibold text-white/40 uppercase tracking-wider block mb-1 truncate">
            Market Regime
          </span>
          <span className={cn("text-xs font-bold uppercase flex items-center gap-1", marketData?.regime?.state === "BEARISH" ? "text-rose-400" : marketData?.regime?.state === "NEUTRAL" ? "text-amber-400" : "text-[#00dc82]")}>
            <TrendingUp className="h-3.5 w-3.5 shrink-0" /> {(marketData?.regime?.state ?? "BULL EXPANSION").replace("_", " ")}
          </span>
          <span className="text-[10px] font-medium text-white/40 block mt-0.5 truncate">
            {marketData?.regime ? `${Math.round(marketData.regime.confidence * 100)}% Confidence` : "High Participation"}
          </span>
        </div>
      </div>

      {/* ── 2. DISCOVERY TABS & SEARCH FILTERS ── */}
      <div className="p-5 rounded-3xl bg-[#0a0d16] border border-white/10 space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Discovery Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 w-full lg:w-auto">
            {[
              { id: "TRENDING", label: "🔥 Trending" },
              { id: "GAINERS", label: "📈 Top Gainers" },
              { id: "LOSERS", label: "📉 Top Losers" },
              { id: "MOST_TRADED", label: "⚡ Most Traded" },
              { id: "NEW", label: "✦ Recently Added" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedTab(tab.id as any)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
                  selectedTab === tab.id
                    ? "bg-white text-black font-semibold shadow-lg"
                    : "bg-white/[0.04] text-white/60 hover:text-white hover:bg-white/[0.08]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search asset name or symbol..."
              className="dg-input w-full pl-9 pr-4 py-2 rounded-full text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 text-xs">
          <div className="flex items-center gap-2 text-white/50 font-medium">
            <Filter className="h-3.5 w-3.5 text-amber-400" />
            <span>Filters:</span>
          </div>

          {/* Performance Filter */}
          <div className="dg-recessed flex items-center gap-1 p-1 rounded-full">
            <button
              onClick={() => setSelectedPerf("ALL")}
              className={cn("px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer", selectedPerf === "ALL" ? "dg-pill-active font-semibold" : "text-white/50 hover:text-white")}
            >
              All Perf
            </button>
            <button
              onClick={() => setSelectedPerf("GAINERS")}
              className={cn("px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer", selectedPerf === "GAINERS" ? "dg-badge-pos font-semibold" : "text-white/50 hover:text-white")}
            >
              Gainers (+24h)
            </button>
            <button
              onClick={() => setSelectedPerf("LOSERS")}
              className={cn("px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer", selectedPerf === "LOSERS" ? "dg-badge-neg font-semibold" : "text-white/50 hover:text-white")}
            >
              Losers (-24h)
            </button>
          </div>

          {/* Market Cap Filter */}
          <select
            value={minMarketCap}
            onChange={(e) => setMinMarketCap(Number(e.target.value))}
            className="dg-input px-3.5 py-1.5 rounded-full text-[11px] font-medium focus:outline-none cursor-pointer"
          >
            <option value={0} className="bg-[#0b0e17]">All Market Caps</option>
            <option value={100000000000} className="bg-[#0b0e17]">Large Cap (&gt;$100B)</option>
            <option value={10000000000} className="bg-[#0b0e17]">Mid Cap (&gt;$10B)</option>
            <option value={1000000000} className="bg-[#0b0e17]">Over $1B</option>
          </select>

          {/* Sector Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="dg-input px-3.5 py-1.5 rounded-full text-[11px] font-medium focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-[#0b0e17]">All Sectors</option>
            <option value="Layer 1" className="bg-[#0b0e17]">Layer 1</option>
            <option value="Layer 2" className="bg-[#0b0e17]">Layer 2</option>
            <option value="DeFi" className="bg-[#0b0e17]">DeFi</option>
            <option value="AI" className="bg-[#0b0e17]">AI</option>
            <option value="DePIN" className="bg-[#0b0e17]">DePIN</option>
            <option value="Oracle" className="bg-[#0b0e17]">Oracle</option>
            <option value="Payments" className="bg-[#0b0e17]">Payments</option>
            <option value="Meme" className="bg-[#0b0e17]">Meme</option>
          </select>
        </div>
      </div>

      {/* ── 3. QUICK ASSET DISCOVERY CARDS GRID ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="dg-display text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
            <span>Market Assets Overview</span>
            <span className="tabular px-2.5 py-0.5 rounded-full bg-white/10 text-[10px] font-semibold text-white/70">
              {displayedAssets.length} of {filteredAssets.length} Assets
            </span>
            {coinsLoading && (
              <span className="text-[10px] font-medium normal-case text-text-muted">
                Syncing live market feed…
              </span>
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedAssets.map((asset) => {
            const isPos = asset.market.priceChange24h >= 0;
            const priceFormatted = CurrencyService.formatValue(asset.market.priceUsd, currency);
            const mcapFormatted = CurrencyService.formatCompactValue(asset.market.marketCapUsd, currency);
            const volFormatted = CurrencyService.formatCompactValue(asset.market.volume24hUsd, currency);

            return (
              <div
                key={asset.identity.id}
                className="dg-card dg-card-hover p-5 rounded-3xl space-y-4 group relative"
              >
                {/* Header: Logo, Name, Symbol */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {asset.identity.logo ? (
                      <img
                        src={asset.identity.logo}
                        alt={asset.identity.name}
                        className="h-10 w-10 rounded-full border border-white/10 p-0.5 bg-white/5 shrink-0 shadow-xs object-cover"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full border border-border bg-surface-2 flex items-center justify-center text-xs font-bold text-text-primary shrink-0">
                        {asset.identity.symbol.slice(0, 2)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="dg-display text-[15px] font-bold text-white group-hover:text-accent transition-colors flex items-baseline gap-1.5 min-w-0">
                        <span className="truncate">{asset.identity.name}</span>
                        <span className="text-[11px] font-mono font-medium text-white/40 uppercase shrink-0">
                          {asset.identity.symbol}
                        </span>
                      </h3>
                      <span
                        title={asset.identity.category}
                        className="inline-flex items-center max-w-full truncate text-[10px] font-semibold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20 mt-1"
                      >
                        {asset.identity.category}
                      </span>
                    </div>
                  </div>

                  {/* Sparkline preview */}
                  <div className="opacity-90 shrink-0 pt-1">
                    <QuickSparkline data={asset.market.sparkline7d} isPositive={isPos} />
                  </div>
                </div>

                {/* Price & 24h Change */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10 gap-2">
                  <div className="min-w-0 overflow-hidden">
                    <span className="dg-display tabular text-[22px] font-bold tracking-tight text-white block truncate">
                      {priceFormatted}
                    </span>
                  </div>

                  <div className={cn(
                    "tabular inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0",
                    isPos ? "dg-badge-pos" : "dg-badge-neg"
                  )}>
                    {isPos ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                    <span>{isPos ? "+" : ""}{asset.market.priceChange24h.toFixed(2)}%</span>
                  </div>
                </div>

                {/* Market Cap & Volume */}
                <div className="grid grid-cols-2 gap-3 text-xs pt-2.5 border-t border-white/10">
                  <div className="min-w-0 overflow-hidden">
                    <span className="text-[10px] font-medium uppercase tracking-wide text-white/40 block truncate">Market Cap</span>
                    <span className="dg-display tabular text-white/90 font-semibold block truncate mt-0.5" title={mcapFormatted}>{mcapFormatted}</span>
                  </div>
                  <div className="min-w-0 overflow-hidden">
                    <span className="text-[10px] font-medium uppercase tracking-wide text-white/40 block truncate">24h Volume</span>
                    <span className="dg-display tabular text-white/90 font-semibold block truncate mt-0.5" title={volFormatted}>{volFormatted}</span>
                  </div>
                </div>

                {/* Contextual Action Pills for Seamless Module Transitions */}
                <div className="flex items-center gap-2 pt-1.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/research/${asset.identity.id}`)}
                    className="dg-pill flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>🔥 Research</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/analyze/${asset.identity.id}`)}
                    className="dg-pill flex-1 py-2 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>〽 Analyze</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {remainingCount > 0 && (
          <div className="flex justify-center pt-6">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 24)}
              className="dg-pill px-6 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              Load more coins ({remainingCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
