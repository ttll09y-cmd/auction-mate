import { describe, expect, it } from "vitest";
import { matchesRegion, normalizeSido, suggestRegions } from "./region";

const gangnam = { sido: "서울", sigungu: "강남구" };
const haeundae = { sido: "부산", sigungu: "해운대구" };
const bundang = { sido: "경기", sigungu: "성남시 분당구" };

describe("normalizeSido", () => {
  it.each([
    ["서울특별시", "서울"],
    ["서울시", "서울"],
    ["경기도", "경기"],
    ["충청북도", "충북"],
    ["강남구", "강남구"],
  ])("%s → %s", (a, b) => expect(normalizeSido(a)).toBe(b));
});

describe("matchesRegion", () => {
  it("빈 검색어는 모두 통과", () => expect(matchesRegion(gangnam, "")).toBe(true));
  it("구 이름 일부", () => {
    expect(matchesRegion(gangnam, "강남")).toBe(true);
    expect(matchesRegion(haeundae, "강남")).toBe(false);
  });
  it("시·도 정식 이름", () => {
    expect(matchesRegion(haeundae, "부산광역시")).toBe(true);
    expect(matchesRegion(bundang, "경기도")).toBe(true);
  });
  it("여러 단어는 모두 맞아야 함", () => {
    expect(matchesRegion(bundang, "경기 분당")).toBe(true);
    expect(matchesRegion(bundang, "서울 분당")).toBe(false);
    expect(matchesRegion(gangnam, "서울특별시 강남구")).toBe(true);
  });
});

describe("suggestRegions", () => {
  const regions = [gangnam, gangnam, haeundae, bundang, { sido: "서울", sigungu: "강서구" }];
  it("검색어가 없으면 시·도 먼저, 많은 순", () => {
    const s = suggestRegions(regions, "");
    expect(s[0]).toEqual({ value: "서울", label: "서울 전체", count: 3 });
  });
  it("'강'으로 찾으면 강남구·강서구, 많은 순", () => {
    const s = suggestRegions(regions, "강");
    expect(s.map((x) => x.value)).toEqual(["서울 강남구", "서울 강서구"]);
  });
  it("'서울'로 찾으면 시·군·구가 먼저 나오고 '서울 전체'도 포함", () => {
    const s = suggestRegions(regions, "서울");
    expect(s.map((x) => x.value)).toEqual(["서울 강남구", "서울 강서구", "서울"]);
  });
});

import { isRegulatedArea } from "./region";
describe("isRegulatedArea", () => {
  it("서울 전역", () => expect(isRegulatedArea("서울특별시", "노원구")).toBe(true));
  it("경기 분당은 규제, 일산은 아님", () => {
    expect(isRegulatedArea("경기도", "성남시 분당구")).toBe(true);
    expect(isRegulatedArea("경기", "고양시 일산동구")).toBe(false);
  });
  it("과천시", () => expect(isRegulatedArea("경기도", "과천시")).toBe(true));
  it("부산은 아님", () => expect(isRegulatedArea("부산광역시", "해운대구")).toBe(false));
});
