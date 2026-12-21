import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, Check } from "lucide-react";
import type { AssetIntelligence } from "@/types/intelligence";
import { CurrencyService } from "@/lib/currency/CurrencyService";
import type { CurrencyDefinition } from "@/lib/currency/CurrencyPreferenceService";
import { cn } from "@/lib/utils";

interface AssetPickerProps {
  assets: AssetIntelligence[];
  selectedId: string;
  onSelect: (assetId: string) => void;
  currency: CurrencyDefinition;
  label?: string;
  excludeId?: string;
  className?: string;
}

export const AssetPicker: React.FC<AssetPickerProps> = ({
  assets,
  selectedId,
  onSelect,
  currency,
  label = "Switch Asset",
  excludeId,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const available = useMemo(
    () => (excludeId ? assets.filter((a) => a.identity.id !== excludeId) : assets),
    [assets, excludeId]
  );

  const selected = useMemo(
    () => assets.find((a) => a.identity.id === selectedId) ?? available[0],
    [assets, available, selectedId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return available.slice(0, 60);
    return available
      .filter(
        (a) =>
          a.identity.name.toLowerCase().includes(q) ||
          a.identity.symbol.toLowerCase().includes(q) ||
          a.identity.category.toLowerCase().includes(q)
      )
      .slice(0, 60);
  }, [available, query]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery("");
    }
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="dg-pill inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer min-w-[190px] max-w-[270px] justify-between"
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`${label} (${available.length} coins available)`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selected?.identity.logo && (
            <img
              src={selected.identity.logo}
              alt={selected.identity.name}
              className="h-4.5 w-4.5 rounded-full shrink-0 object-cover"
            />
          )}
          <span className="truncate text-text-primary">{selected?.identity.name ?? selectedId}</span>
          <span className="font-mono text-[10px] text-text-muted uppercase shrink-0">
            {selected?.identity.symbol}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-text-tertiary shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="glass-panel absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-50 w-[300px] sm:w-[340px] rounded-2xl p-2.5 shadow-2xl border border-border-glass"
        >
          <div className="relative mb-2">
            <Search className="h-3.5 w-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${available.length} coins (name, symbol, sector)...`}
              className="dg-input w-full h-9 pl-8.5 pr-3 rounded-xl text-xs"
            />
          </div>

          <div className="flex items-center justify-between px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
            <span>{label}</span>
            <span className="tabular">{filtered.length} of {available.length}</span>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-0.5 pr-0.5">
            {filtered.length === 0 ? (
              <p className="text-xs text-text-tertiary text-center py-6">
                No coins match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              filtered.map((item) => {
                const isSelected = item.identity.id === selectedId;
                const isPos = item.market.priceChange24h >= 0;
                return (
                  <button
                    key={item.identity.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(item.identity.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer",
                      isSelected
                        ? "dg-pill-accent"
                        : "hover:bg-surface-0/70 text-text-primary"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <img
                        src={item.identity.logo}
                        alt={item.identity.name}
                        className="h-6 w-6 rounded-full shrink-0 object-cover ring-1 ring-border"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs font-semibold truncate text-text-primary">
                            {item.identity.name}
                          </span>
                          <span className="font-mono text-[10px] text-text-muted uppercase shrink-0">
                            {item.identity.symbol}
                          </span>
                        </div>
                        <span className="text-[10px] text-text-tertiary truncate block">
                          {item.identity.category}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <div className="text-xs font-semibold tabular text-text-primary">
                          {CurrencyService.formatValue(item.market.priceUsd, currency)}
                        </div>
                        <div
                          className={cn(
                            "text-[10px] font-semibold tabular",
                            isPos ? "text-positive" : "text-negative"
                          )}
                        >
                          {isPos ? "+" : ""}{item.market.priceChange24h.toFixed(2)}%
                        </div>
                      </div>
                      {isSelected && <Check className="h-3.5 w-3.5 text-accent shrink-0" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
