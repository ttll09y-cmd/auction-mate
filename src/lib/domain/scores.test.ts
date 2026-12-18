import { describe, expect, it } from "vitest";
import { analyzeItem } from "./scores";
import { getPriceBand } from "./price-band";
import { filterAndSort, analyzeAll } from "./filter";
import { makeItem } from "./fixtures";

const now = new Date("2026-12-18");

describe("getPriceBand", () => {
  it.each([
    [50_000_000, "A"],
    [100_000_000, "A"],
    [100_000_001, "B"],
    [300_000_000, "B"],
    [450_000_000, "C"],
    [1_000_000_000, "D"],
    [1_500_000_000, "E"],
  ])("%d → %s", (p, id) => expect(getPriceBand(p).id).toBe(id));
});

describe("analyzeItem", () => {
  it("할인율 20% → 할인 점수 40", () => {
    const a = analyzeItem(makeItem(), now);
    expect(a.discountRate).toBeCloseTo(0.2);
    expect(a.metrics.find((m) => m.id === "discount")?.score).toBe(40);
  });

  it("역 300m 이내 100점, 1500m 이상 0점", () => {
    expect(analyzeItem(makeItem({ location: { stationDistanceM: 200 } }), now).metrics.find((m) => m.id === "station")?.score).toBe(100);
    expect(analyzeItem(makeItem({ location: { stationDistanceM: 2000 } }), now).metrics.find((m) => m.id === "station")?.score).toBe(0);
  });

  it("정보 없는 지표는 null 이고 가중평균에서 빠진다", () => {
    const a = analyzeItem(makeItem({ market: { salePrice: 500_000_000, source: "sample" }, builtYear: undefined }), now);
    expect(a.metrics.find((m) => m.id === "school")?.score).toBeNull();
    expect(a.attractiveness).toBe(40); // 할인 점수만 반영
  });

  it("위험이 높을수록 종합점수가 낮아진다", () => {
    const safe = analyzeItem(makeItem(), now);
    const risky = analyzeItem(makeItem({ rights: { lien: true } }), now);
    expect(risky.overall).toBeLessThan(safe.overall);
  });

  it("정비구역이면 재개발 100점", () => {
    const a = analyzeItem(makeItem({ location: { inRedevelopmentZone: true } }), now);
    expect(a.metrics.find((m) => m.id === "redevelopment")?.score).toBe(100);
  });
});

describe("filterAndSort", () => {
  const list = analyzeAll(
    [
      makeItem({ id: "a", minBidPrice: 80_000_000, rights: { lien: true } }),
      makeItem({ id: "b", minBidPrice: 90_000_000 }),
      makeItem({ id: "c", minBidPrice: 250_000_000, sido: "부산" }),
    ],
    now,
  );
  it("가격대 필터 + 위험 낮은 순", () => {
    expect(filterAndSort(list, { band: "A" }).map((x) => x.item.id)).toEqual(["b", "a"]);
  });
  it("지역 필터", () => {
    expect(filterAndSort(list, { region: "부산광역시" }).map((x) => x.item.id)).toEqual(["c"]);
  });
});
