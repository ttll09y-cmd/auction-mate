"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { filterAndSort, SORT_OPTIONS, type AnalyzedItem, type ItemFilter, type SortKey } from "@/lib/domain/filter";
import { PRICE_BANDS, isPriceBandId } from "@/lib/domain/price-band";
import { PROPERTY_TYPES, type PropertyType } from "@/lib/domain/types";
import type { RiskLevel } from "@/lib/domain/risk";
import { ItemCard } from "./ItemCard";
import { RegionSearch } from "./RegionSearch";

const RISKS: { id: RiskLevel; label: string }[] = [
  { id: "low", label: "낮음 (초보 추천)" },
  { id: "mid", label: "보통 (주의)" },
  { id: "high", label: "높음 (전문가용)" },
];

function readFilter(sp: URLSearchParams): ItemFilter {
  const band = sp.get("band");
  const type = sp.get("type");
  const risk = sp.get("risk");
  const sort = sp.get("sort");
  return {
    band: isPriceBandId(band) ? band : undefined,
    region: sp.get("region") || sp.get("sido") || undefined,
    type: PROPERTY_TYPES.includes(type as PropertyType) ? (type as PropertyType) : undefined,
    risk: RISKS.some((r) => r.id === risk) ? (risk as RiskLevel) : undefined,
    sort: SORT_OPTIONS.some((s) => s.id === sort) ? (sort as SortKey) : "risk",
  };
}

const selectCls =
  "h-10 min-w-0 rounded-lg border border-line bg-surface px-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand-700";

export function ItemBrowser({ items }: { items: AnalyzedItem[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filter = readFilter(new URLSearchParams(sp.toString()));
  const regions = useMemo(() => items.map((i) => ({ sido: i.item.sido, sigungu: i.item.sigungu })), [items]);
  const result = useMemo(() => filterAndSort(items, filter), [items, filter.band, filter.region, filter.type, filter.risk, filter.sort]); // eslint-disable-line react-hooks/exhaustive-deps

  function update(key: keyof ItemFilter, value: string | undefined) {
    const next = new URLSearchParams(sp.toString());
    if (key === "region") next.delete("sido");
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <section aria-labelledby="list-title">
      <div className="sticky top-[52px] z-10 -mx-4 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <div role="group" aria-label="가격대" className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {[{ id: undefined, label: "전체" }, ...PRICE_BANDS].map((b) => {
            const active = filter.band === b.id;
            return (
              <button
                key={b.label}
                type="button"
                aria-pressed={active}
                onClick={() => update("band", b.id)}
                className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-medium ring-1 transition ${
                  active ? "bg-brand-700 text-white ring-brand-700" : "bg-surface text-ink ring-line hover:bg-brand-50"
                }`}
              >
                {b.label}
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-[minmax(16rem,1fr)_auto_auto_auto]">
          <div className="col-span-3 sm:col-span-1">
            <RegionSearch value={filter.region} regions={regions} onChange={(v) => update("region", v)} />
          </div>
          <select aria-label="물건 종류" className={selectCls} value={filter.type ?? ""} onChange={(e) => update("type", e.target.value || undefined)}>
            <option value="">모든 종류</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select aria-label="위험도" className={selectCls} value={filter.risk ?? ""} onChange={(e) => update("risk", e.target.value || undefined)}>
            <option value="">모든 위험도</option>
            {RISKS.map((r) => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
          <select aria-label="정렬" className={selectCls} value={filter.sort} onChange={(e) => update("sort", e.target.value)}>
            {SORT_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      <h2 id="list-title" className="mt-4 text-sm text-ink-muted">
        {filter.region && <><b className="text-ink">{filter.region}</b> 지역 · </>}
        조건에 맞는 물건 <b className="num text-ink">{result.length}</b>건
      </h2>
      {result.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
          조건에 맞는 물건이 없어요. 가격대를 바꾸거나 지역 검색을 지워 보세요.
        </p>
      ) : (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {result.map((d) => (
            <li key={d.item.id} className="flex [&>*]:flex-1">
              <ItemCard data={d} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ItemBrowserFallback() {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-56 animate-pulse rounded-xl bg-surface" />
      ))}
    </div>
  );
}
