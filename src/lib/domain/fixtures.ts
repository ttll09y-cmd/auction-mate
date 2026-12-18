import type { AuctionItem } from "./types";

/** 테스트용 기본 물건 (위험 요소 없음) */
export function makeItem(overrides: Partial<AuctionItem> = {}): AuctionItem {
  return {
    id: "t1",
    caseNumber: "샘플-0001",
    court: "샘플지방법원",
    address: "샘플시 샘플구 샘플동",
    sido: "서울",
    sigungu: "샘플구",
    type: "아파트",
    areaM2: 84,
    builtYear: 2010,
    floor: 10,
    appraisalPrice: 500_000_000,
    minBidPrice: 400_000_000,
    bidDate: "2027-01-20",
    failedCount: 1,
    isResale: false,
    isRegulatedArea: false,
    market: { salePrice: 500_000_000, jeonsePrice: 300_000_000, source: "sample" },
    rights: {},
    location: {},
    isSample: true,
    ...overrides,
  };
}
