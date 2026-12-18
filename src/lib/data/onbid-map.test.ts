import { describe, expect, it } from "vitest";
import { extractItems, mapOnbidItem, mapPropertyType, parseAmount, toYmd } from "./onbid-map";

const raw = {
  cltrMngNo: "2026-01234-001",
  pbctCdtnNo: 98765,
  onbidCltrNm: "서울특별시 노원구 상계동 123 ○○아파트 101동 1001호",
  lctnSdnm: "서울특별시",
  lctnSggnm: "노원구",
  lctnEmdNm: "상계동",
  prptDivNm: "압류재산",
  cltrUsgMclsCtgrNm: "주거용건물",
  cltrUsgSclsCtgrNm: "아파트",
  apslEvlAmt: "500000000",
  lowstBidPrcIndctCont: "400,000,000",
  bldSqms: "84.95",
  landSqms: "40.1",
  usbdNft: "2",
  alcYn: "N",
  orgNm: "한국자산관리공사",
  cltrBidBgngDt: "202612281000",
  cltrBidEndDt: "202612301700",
};

describe("onbid 매핑", () => {
  it("parseAmount", () => {
    expect(parseAmount("최저입찰가 64,000,000원")).toBe(64_000_000);
    expect(parseAmount("비공개")).toBeNull();
    expect(parseAmount(1000)).toBe(1000);
  });
  it("toYmd", () => expect(toYmd("202612301700")).toBe("2026-12-30"));
  it("extractItems: 두 가지 응답 형태와 단일 항목", () => {
    expect(extractItems({ response: { body: { items: { item: [raw] } } } })).toHaveLength(1);
    expect(extractItems({ header: {}, body: { items: { item: raw } } })).toHaveLength(1);
    expect(extractItems({ body: { items: [raw, raw] } })).toHaveLength(2);
    expect(extractItems(null)).toHaveLength(0);
  });
  it("mapPropertyType", () => {
    expect(mapPropertyType({ cltrUsgSclsCtgrNm: "다세대주택" })).toBe("빌라");
    expect(mapPropertyType({ cltrUsgSclsCtgrNm: "대지" })).toBe("토지");
    expect(mapPropertyType({ cltrUsgSclsCtgrNm: "근린생활시설", bldSqms: 50 })).toBe("상가");
  });
  it("mapOnbidItem", () => {
    const item = mapOnbidItem(raw)!;
    expect(item.id).toBe("onbid-2026-01234-001-98765");
    expect(item.title).toContain("○○아파트");
    expect(item.sido).toBe("서울");
    expect(item.type).toBe("아파트");
    expect(item.areaM2).toBe(85);
    expect(item.minBidPrice).toBe(400_000_000);
    expect(item.bidDate).toBe("2026-12-30");
    expect(item.failedCount).toBe(2);
    expect(item.isRegulatedArea).toBe(true);
    expect(item.isSample).toBe(false);
    expect(item.rightsUnverified).toBe(true);
  });
  it("가격 비공개면 제외", () => {
    expect(mapOnbidItem({ ...raw, lowstBidPrcIndctCont: "비공개", lowstBidPrc: undefined, frstBidPrc: undefined })).toBeNull();
  });
});
