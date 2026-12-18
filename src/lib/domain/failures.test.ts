import { describe, expect, it } from "vitest";
import { explainFailures } from "./failures";
import { makeItem } from "./fixtures";

const now = new Date("2026-12-18");

describe("explainFailures", () => {
  it("감정가가 시세보다 높으면 이유로 보여준다", () => {
    const e = explainFailures(makeItem({ failedCount: 3, appraisalPrice: 600_000_000, market: { salePrice: 500_000_000, source: "sample" } }), now);
    expect(e.reasons[0].title).toContain("감정가");
    expect(e.unexplained).toBe(false);
  });
  it("상가·토지는 수요 부족을 이유로", () => {
    const e = explainFailures(makeItem({ failedCount: 3, type: "상가" }), now);
    expect(e.reasons.some((r) => r.title.includes("상가"))).toBe(true);
  });
  it("아무 이유도 없으면 unexplained", () => {
    const e = explainFailures(makeItem({ failedCount: 3 }), now);
    expect(e.reasons).toHaveLength(0);
    expect(e.unexplained).toBe(true);
  });
  it("30년 넘은 건물은 노후 이유", () => {
    const e = explainFailures(makeItem({ failedCount: 2, builtYear: 1990 }), now);
    expect(e.reasons.some((r) => r.title === "오래된 건물")).toBe(true);
  });
});
