import { describe, expect, it } from "vitest";
import { formatWon, formatShort, formatDateKo } from "./format";

describe("format", () => {
  it("formatWon", () => {
    expect(formatWon(325_000_000)).toBe("3억 2,500만원");
    expect(formatWon(85_000_000)).toBe("8,500만원");
    expect(formatWon(1_200_000_000)).toBe("12억원");
    expect(formatWon(700)).toBe("700원");
  });
  it("formatShort", () => {
    expect(formatShort(325_000_000)).toEqual({ value: "3.25", unit: "억" });
    expect(formatShort(300_000_000)).toEqual({ value: "3", unit: "억" });
    expect(formatShort(85_000_000)).toEqual({ value: "8,500", unit: "만" });
  });
  it("formatDateKo", () => {
    expect(formatDateKo("2027-01-20")).toBe("2027.1.20 (수)");
  });
});

import { formatPyeong } from "./format";
describe("formatPyeong", () => {
  it("84㎡ → 25.4평, 1192.8㎡ → 361평", () => {
    expect(formatPyeong(84)).toBe("25.4평");
    expect(formatPyeong(59)).toBe("17.8평");
    expect(formatPyeong(1192.8)).toBe("361평");
  });
});
