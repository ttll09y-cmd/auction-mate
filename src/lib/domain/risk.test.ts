import { describe, expect, it } from "vitest";
import { assessRisk, riskLevelOf } from "./risk";
import { makeItem } from "./fixtures";

describe("assessRisk", () => {
  it("위험 요소가 없으면 0점·낮음", () => {
    const r = assessRisk(makeItem());
    expect(r.score).toBe(0);
    expect(r.level).toBe("low");
    expect(r.findings).toHaveLength(0);
  });

  it("대항력 있는 임차인이 배당으로 다 못 받으면 35점", () => {
    const r = assessRisk(
      makeItem({ rights: { seniorTenant: { deposit: 200_000_000, hasOpposingPower: true, claimedDividend: false } } }),
    );
    expect(r.findings[0].id).toBe("senior-tenant");
    expect(r.score).toBe(35);
    expect(r.level).toBe("mid");
  });

  it("대항력 임차인이 배당으로 전액 받으면 10점", () => {
    const r = assessRisk(
      makeItem({
        rights: {
          seniorTenant: { deposit: 100_000_000, hasOpposingPower: true, claimedDividend: true, expectedDividend: 100_000_000 },
        },
      }),
    );
    expect(r.score).toBe(10);
  });

  it("대항력 없는 임차인은 위험 아님", () => {
    const r = assessRisk(
      makeItem({ rights: { seniorTenant: { deposit: 100_000_000, hasOpposingPower: false, claimedDividend: true } } }),
    );
    expect(r.score).toBe(0);
  });

  it("여러 위험은 합산하고 100점에서 자른다", () => {
    const r = assessRisk(
      makeItem({
        isResale: true,
        failedCount: 4,
        rights: {
          lien: true,
          statutorySuperficies: true,
          shareAuction: true,
          seniorProvisionalDisposition: true,
          unpaidMgmtFee: 12_000_000,
        },
      }),
    );
    expect(r.score).toBe(100);
    expect(r.level).toBe("high");
    expect(r.findings[0].points).toBeGreaterThanOrEqual(r.findings[r.findings.length - 1].points);
  });

  it("관리비 체납은 300만 원 미만이면 무시, 1000만 원 이상 10점", () => {
    expect(assessRisk(makeItem({ rights: { unpaidMgmtFee: 2_000_000 } })).score).toBe(0);
    expect(assessRisk(makeItem({ rights: { unpaidMgmtFee: 5_000_000 } })).score).toBe(5);
    expect(assessRisk(makeItem({ rights: { unpaidMgmtFee: 10_000_000 } })).score).toBe(10);
  });

  it("모든 발견 항목에 설명과 확인 방법이 있다", () => {
    const r = assessRisk(makeItem({ isResale: true, rights: { lien: true, occupantUnknown: true, illegalBuilding: true } }));
    for (const f of r.findings) {
      expect(f.reason.length).toBeGreaterThan(10);
      expect(f.howToCheck.length).toBeGreaterThan(10);
    }
  });
});

describe("riskLevelOf 경계값", () => {
  it.each([
    [0, "low"],
    [19, "low"],
    [20, "mid"],
    [44, "mid"],
    [45, "high"],
    [100, "high"],
  ])("%i점 → %s", (score, level) => {
    expect(riskLevelOf(score)).toBe(level);
  });
});
