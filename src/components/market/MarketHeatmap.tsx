import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { formatPrice, formatMarketCap, formatPercentage, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Layers,
  Flame,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  BarChart2,
  PieChart,
} from "lucide-react";
import type { Coin } from "@/types";

interface MarketHeatmapProps {
  coins: Coin[];
}

type SectorFilter = "ALL" | "L1" | "DEFI" | "AI" | "INFRA" | "MEME";
type PerformancePeriod = "24h" | "7d";

const SECTORS: Record<SectorFilter, { label: string; coinIds: string[] }> = {
  ALL: { label: "All Sectors", coinIds: [] },
  L1: {
    label: "Layer 1s",
    coinIds: [
      "bitcoin", "ethereum", "solana", "binancecoin", "ripple", "cardano",
      "avalanche-2", "polkadot", "near", "sui", "aptos", "tron", "fantom",
    ],
  },
  DEFI: {
    label: "DeFi",
    coinIds: [
      "uniswap", "aave", "maker", "curve-dao-token", "compound-governance-token",
      "synthetix-network-token", "lido-dao", "pancakeswap-token", "jupiter-exchange-solana",
      "injective-protocol", "thorchain", "gmx",
    ],
  },
  AI: {
    label: "AI & DePIN",
    coinIds: [
      "bittensor", "render-token", "fetch-ai", "singularitynet", "ocean-protocol",
      "akash-network", "helium", "filecoin", "livepeer", "hivemapper",
    ],
  },
  INFRA: {
    label: "Infrastructure",
    coinIds: [
      "chainlink", "the-graph", "arweave", "celestia", "eigenlayer", "pyth-network",
      "api3", "immutable-x", "arbitrum", "optimism", "polygon-ecosystem-token",
    ],
  },
  MEME: {
    label: "Memecoins",
    coinIds: ["dogecoin", "shiba-inu", "pepe", "bonk", "dogwifcoin", "floki"],
  },
};

function getHeatmapColor(change: number | undefined): {
  tile: string;
  text: string;
  badge: string;
} {
  if (change == null) {
    return {
      tile: "dg-tile-neutral",
      text: "text-text-tertiary",
      badge: "dg-pill",
    };
  }
  if (change >= 10) {
    return {
      tile: "dg-tile-pos-lg",
      text: "text-positive",
      badge: "dg-badge-pos",
    };
  }
  if (change >= 3) {
    return {
      tile: "dg-tile-pos-md",
      text: "text-positive",
      badge: "dg-badge-pos",
    };
  }
  if (change > 0) {
    return {
      tile: "dg-tile-pos-sm",
      text: "text-positive",
      badge: "dg-badge-pos",
    };
  }
  if (change <= -10) {
    return {
      tile: "dg-tile-neg-lg",
      text: "text-negative",
      badge: "dg-badge-neg",
    };
  }
  if (change <= -3) {
    return {
      tile: "dg-tile-neg-md",
      text: "text-negative",
      badge: "dg-badge-neg",
    };
  }
  return {
    tile: "dg-tile-neg-sm",
    text: "text-negative",
    badge: "dg-badge-neg",
  };
}

export function MarketHeatmap({ coins }: MarketHeatmapProps) {
  const [sector, setSector] = useState<SectorFilter>("ALL");
  const [period, setPeriod] = useState<PerformancePeriod>("24h");

  const filteredCoins = useMemo(() => {
    const list =
      sector === "ALL"
        ? coins.slice(0, 36)
        : coins.filter((c) => SECTORS[sector].coinIds.includes(c.id)).slice(0, 36);

    return list.sort((a, b) => b.market_cap - a.market_cap);
  }, [coins, sector]);

  // Statistics
  const gainers = filteredCoins.filter((c) => {
    const val = period === "24h" ? c.price_change_percentage_24h : c.price_change_percentage_7d_in_currency ?? 0;
    return val > 0;
  });

  const losers = filteredCoins.filter((c) => {
    const val = period === "24h" ? c.price_change_percentage_24h : c.price_change_percentage_7d_in_currency ?? 0;
    return val < 0;
  });

  return (
    <div className="space-y-4">
      {/* ── Heatmap Stats Bar (Frosted Glass KPI Cards) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="dg-card dg-card-hover p-3.5 rounded-2xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
            Visualized Assets
          </div>
          <div className="dg-display text-xl font-bold text-text-primary tabular mt-0.5">
            {filteredCoins.length} Coins
          </div>
        </div>
        <div className="dg-kpi-pos dg-card-hover p-3.5 rounded-2xl backdrop-blur-xl transition-all">
          <div className="text-[10px] font-bold uppercase tracking-wider text-positive">
            Advancing Tokens ({period.toUpperCase()})
          </div>
          <div className="dg-display text-xl font-bold text-positive tabular mt-0.5">
            {gainers.length} Assets
          </div>
        </div>
        <div className="dg-kpi-neg dg-card-hover p-3.5 rounded-2xl backdrop-blur-xl transition-all">
          <div className="text-[10px] font-bold uppercase tracking-wider text-negative">
            Declining Tokens ({period.toUpperCase()})
          </div>
          <div className="dg-display text-xl font-bold text-negative tabular mt-0.5">
            {losers.length} Assets
          </div>
        </div>
        <div className="dg-kpi-accent dg-card-hover p-3.5 rounded-2xl backdrop-blur-xl transition-all">
          <div className="text-[10px] font-bold uppercase tracking-wider text-info">
            Sector Breadth
          </div>
          <div className="dg-display text-xl font-bold text-info tabular mt-0.5">
            {filteredCoins.length > 0 ? `${((gainers.length / filteredCoins.length) * 100).toFixed(0)}% Green` : "—"}
          </div>
        </div>
      </div>

      {/* ── Heatmap Controls (Frosted Glass Control Dock) ── */}
      <div className="dg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl">
        {/* Sector Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(SECTORS) as SectorFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => setSector(s)}
              className={cn(
                "text-xs font-bold px-3.5 py-1.5 rounded-full transition-all cursor-pointer",
                sector === s
                  ? "dg-pill-accent"
                  : "text-text-tertiary hover:text-text-primary hover:bg-surface-0/60 border border-transparent"
              )}
            >
              {SECTORS[s].label}
            </button>
          ))}
        </div>

        {/* Period Selector */}
        <div className="dg-recessed flex items-center gap-1 p-1 rounded-full self-start sm:self-auto">
          <button
            onClick={() => setPeriod("24h")}
            className={cn(
              "text-xs font-bold px-3.5 py-1 rounded-full transition-all cursor-pointer",
              period === "24h"
                ? "dg-pill-active"
                : "text-text-tertiary hover:text-text-primary"
            )}
          >
            24H Heatmap
          </button>
          <button
            onClick={() => setPeriod("7d")}
            className={cn(
              "text-xs font-bold px-3.5 py-1 rounded-full transition-all cursor-pointer",
              period === "7d"
                ? "dg-pill-active"
                : "text-text-tertiary hover:text-text-primary"
            )}
          >
            7D Trend Map
          </button>
        </div>
      </div>

      {/* ── Dynamic Treemap Tiles (Frosted Glass Tiles with Specular Sheen) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 min-h-[500px]">
        {filteredCoins.map((coin, index) => {
          const changeVal =
            period === "24h"
              ? coin.price_change_percentage_24h
              : coin.price_change_percentage_7d_in_currency ?? coin.price_change_percentage_24h;

          const color = getHeatmapColor(changeVal);

          // Top market cap coins span wider visual grids
          const isTopTier = index === 0;
          const isSecondTier = index === 1 || index === 2;

          return (
            <motion.div
              key={coin.id}
              layout
              className={cn(
                "relative rounded-2xl p-4 backdrop-blur-xl transition-all duration-300 group cursor-pointer flex flex-col justify-between overflow-hidden glass-sheen hover:scale-[1.02] hover:z-20",
                color.tile,
                isTopTier && "col-span-2 sm:col-span-2 min-h-[165px]",
                isSecondTier && "col-span-2 sm:col-span-2 min-h-[165px]",
                !isTopTier && !isSecondTier && "min-h-[145px]"
              )}
            >
              <Link to={`/asset/${coin.id}`} className="absolute inset-0 z-10">
                <span className="sr-only">View {coin.name}</span>
              </Link>

              {/* Tile Header */}
              <div className="flex items-start justify-between gap-2 relative z-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={coin.image}
                    alt={coin.name}
                    className={cn(
                      "rounded-full ring-2 ring-white/80 object-cover flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform",
                      isTopTier ? "h-11 w-11" : isSecondTier ? "h-8 w-8" : "h-7 w-7"
                    )}
                  />
                  <div className="min-w-0">
                    <div className="dg-display font-bold text-sm text-text-primary tracking-tight leading-tight group-hover:text-accent transition-colors truncate">
                      {coin.name}
                    </div>
                    <div className="text-[10px] font-mono text-text-tertiary uppercase mt-0.5">
                      {coin.symbol}
                    </div>
                  </div>
                </div>

                <Badge variant="outline" className="font-mono text-[9px] px-1.5 py-0 border-border/80 bg-surface-0/70 shrink-0 rounded-full">
                  #{coin.market_cap_rank}
                </Badge>
              </div>

              {/* Price & Change Metrics */}
              <div className="pt-3 relative z-0">
                <div
                  className={cn(
                    "dg-display font-bold tabular tracking-tight text-text-primary",
                    isTopTier ? "text-2xl sm:text-3xl" : isSecondTier ? "text-xl" : "text-base"
                  )}
                >
                  {formatPrice(coin.current_price)}
                </div>

                <div className="flex items-center justify-between mt-1.5 gap-1">
                  <span
                    className={cn(
                      "text-xs font-bold tabular px-2 py-0.5 rounded-full inline-flex items-center gap-0.5",
                      color.badge
                    )}
                  >
                    {changeVal >= 0 ? "+" : ""}
                    {changeVal?.toFixed(2)}%
                  </span>

                  <span className="text-[10px] text-text-tertiary font-medium hidden sm:inline tabular">
                    {formatMarketCap(coin.market_cap)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
