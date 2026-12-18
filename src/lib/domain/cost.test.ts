import { describe, expect, it } from "vitest";
import { calculateCost, standardHousingRate, housingTaxRates } from "./cost";

const EOK = 100_000_000;

describe("standardHousingRate (1주택 표준세율)", () => {
  it.each([
    [5 * EOK, 0.01],
    [6 * EOK, 0.01],
    [7.5 * EOK, 0.02],
    [9 * EOK, 0.03],
    [9.5 * EOK, 0.03],
  ])("%d원 → %f", (price, rate) => {
    expect(standardHousingRate(price)).toBeCloseTo(rate, 6);
  });

  it("6억~9억 구간은 소수 넷째 자리(%)까지", () => {
    // 7억: 7*2/3 - 3 = 1.6667% → 0.016667
    expect(standardHousingRate(7 * EOK)).toBeCloseTo(0.016667, 6);
  });
});

describe("housingTaxRates 중과", () => {
  it("조정지역 2주택 8%, 3주택 12%", () => {
    expect(housingTaxRates(5 * EOK, 2, true, 84).rate).toBe(0.08);
    expect(housingTaxRates(5 * EOK, 3, true, 84).rate).toBe(0.12);
  });
  it("비조정지역 2주택은 표준세율, 3주택 8%, 4주택 12%", () => {
    expect(housingTaxRates(5 * EOK, 2, false, 84).rate).toBe(0.01);
    expect(housingTaxRates(5 * EOK, 3, false, 84).rate).toBe(0.08);
    expect(housingTaxRates(5 * EOK, 4, false, 84).rate).toBe(0.12);
  });
  it("85㎡ 이하 농특세 없음, 초과 0.2%", () => {
    expect(housingTaxRates(5 * EOK, 1, false, 85).rural).toBe(0);
    expect(housingTaxRates(5 * EOK, 1, false, 85.1).rural).toBe(0.002);
  });
  it("지방교육세: 표준이면 세율의 1/10, 중과면 0.4%", () => {
    expect(housingTaxRates(5 * EOK, 1, false, 84).edu).toBeCloseTo(0.001, 8);
    expect(housingTaxRates(5 * EOK, 2, true, 84).edu).toBe(0.004);
  });
});

describe("calculateCost", () => {
  it("1주택 7.5억 아파트 → 취득세 2.0% = 1,500만 원", () => {
    const c = calculateCost({ price: 7.5 * EOK, type: "아파트", areaM2: 84, houseCountAfter: 1, isRegulatedArea: false, isFirstHome: false });
    expect(c.acquisitionTaxRate).toBeCloseTo(0.02, 6);
    expect(c.acquisitionTax).toBe(15_000_000);
    expect(c.eduTax).toBe(1_500_000);
    expect(c.ruralTax).toBe(0);
  });

  it("입찰보증금은 최저매각가의 10%, 재매각 20%", () => {
    const base = { price: 3 * EOK, minBidPrice: 2.5 * EOK, type: "아파트" as const, areaM2: 59, houseCountAfter: 1, isRegulatedArea: false, isFirstHome: false };
    expect(calculateCost(base).deposit).toBe(25_000_000);
    expect(calculateCost({ ...base, isResale: true }).deposit).toBe(50_000_000);
  });

  it("생애최초 감면은 최대 200만 원, 12억 초과면 없음", () => {
    const base = { type: "아파트" as const, areaM2: 59, houseCountAfter: 1, isRegulatedArea: false, isFirstHome: true };
    expect(calculateCost({ ...base, price: 1.5 * EOK }).firstHomeReduction).toBe(1_500_000);
    expect(calculateCost({ ...base, price: 5 * EOK }).firstHomeReduction).toBe(2_000_000);
    expect(calculateCost({ ...base, price: 13 * EOK }).firstHomeReduction).toBe(0);
  });

  it("상가·토지·오피스텔은 4% + 0.4% + 0.2%", () => {
    const c = calculateCost({ price: 2 * EOK, type: "오피스텔", areaM2: 30, houseCountAfter: 1, isRegulatedArea: false, isFirstHome: true });
    expect(c.acquisitionTax).toBe(8_000_000);
    expect(c.eduTax).toBe(800_000);
    expect(c.ruralTax).toBe(400_000);
    expect(c.firstHomeReduction).toBe(0);
  });

  it("현금 필요액 = 총비용 − 대출", () => {
    const c = calculateCost({ price: 3 * EOK, type: "아파트", areaM2: 84, houseCountAfter: 1, isRegulatedArea: false, isFirstHome: false, loanRatio: 0.7, includeEviction: true });
    expect(c.loan).toBe(210_000_000);
    expect(c.cashNeeded).toBe(c.totalCost - c.loan);
    expect(c.eviction).toBeGreaterThan(0);
  });
});
