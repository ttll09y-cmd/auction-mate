import type { AuctionItem, PropertyType } from "./types";
import { getPriceBand, type PriceBandId } from "./price-band";
import { analyzeItem, type ItemAnalysis } from "./scores";
import type { RiskLevel } from "./risk";
import { matchesRegion } from "./region";

export type SortKey = "risk" | "overall" | "discount" | "price" | "date";

export const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "risk", label: "위험 낮은 순" },
  { id: "overall", label: "종합점수 높은 순" },
  { id: "discount", label: "할인율 높은 순" },
  { id: "price", label: "가격 낮은 순" },
  { id: "date", label: "매각기일 빠른 순" },
];

export interface ItemFilter {
  band?: PriceBandId;
  /** 지역 검색어 (예: "서울 강남", "해운대") */
  region?: string;
  type?: PropertyType;
  risk?: RiskLevel;
  sort?: SortKey;
}

export interface AnalyzedItem {
  item: AuctionItem;
  analysis: ItemAnalysis;
}

export function analyzeAll(items: AuctionItem[], now?: Date): AnalyzedItem[] {
  return items.map((item) => ({ item, analysis: analyzeItem(item, now) }));
}

export function filterAndSort(list: AnalyzedItem[], f: ItemFilter): AnalyzedItem[] {
  const out = list.filter(({ item, analysis }) => {
    if (f.band && getPriceBand(item.minBidPrice).id !== f.band) return false;
    if (!matchesRegion(item, f.region)) return false;
    if (f.type && item.type !== f.type) return false;
    if (f.risk && analysis.risk.level !== f.risk) return false;
    return true;
  });
  const sort = f.sort ?? "risk";
  const cmp: Record<SortKey, (a: AnalyzedItem, b: AnalyzedItem) => number> = {
    risk: (a, b) => a.analysis.risk.score - b.analysis.risk.score || b.analysis.overall - a.analysis.overall,
    overall: (a, b) => b.analysis.overall - a.analysis.overall,
    discount: (a, b) => b.analysis.discountRate - a.analysis.discountRate,
    price: (a, b) => a.item.minBidPrice - b.item.minBidPrice,
    date: (a, b) => a.item.bidDate.localeCompare(b.item.bidDate),
  };
  return [...out].sort(cmp[sort]);
}
