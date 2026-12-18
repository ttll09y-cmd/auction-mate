import { describe, expect, it } from "vitest";
import { loanAdvice } from "./loan";

const EOK = 100_000_000;

describe("loanAdvice", () => {
  it("규제지역 무주택 일반: 40%", () => {
    const a = loanAdvice({ price: 5 * EOK, type: "아파트", isRegulatedArea: true, isFirstHome: false, houseCountAfter: 1 });
    expect(a.maxRatio).toBe(0.4);
    expect(a.maxLoan).toBe(2 * EOK);
  });
  it("규제지역 생애최초: 70%, 15억 이하 상한 6억", () => {
    const a = loanAdvice({ price: 12 * EOK, type: "아파트", isRegulatedArea: true, isFirstHome: true, houseCountAfter: 1 });
    expect(a.maxRatio).toBe(0.7);
    expect(a.capAmount).toBe(6 * EOK);
    expect(a.maxLoan).toBe(6 * EOK);
  });
  it("규제지역 2주택 이상: 0%", () => {
    const a = loanAdvice({ price: 5 * EOK, type: "아파트", isRegulatedArea: true, isFirstHome: false, houseCountAfter: 2 });
    expect(a.maxLoan).toBe(0);
  });
  it("비규제지역: 일반 70%, 생애최초 80%", () => {
    expect(loanAdvice({ price: 3 * EOK, type: "빌라", isRegulatedArea: false, isFirstHome: false, houseCountAfter: 1 }).maxRatio).toBe(0.7);
    expect(loanAdvice({ price: 3 * EOK, type: "빌라", isRegulatedArea: false, isFirstHome: true, houseCountAfter: 1 }).maxRatio).toBe(0.8);
  });
  it("비주택은 금융사 심사 안내", () => {
    const a = loanAdvice({ price: 2 * EOK, type: "상가", isRegulatedArea: true, isFirstHome: false, houseCountAfter: 3 });
    expect(a.maxRatio).toBe(0.7);
    expect(a.notes[0]).toContain("상가");
  });
});
