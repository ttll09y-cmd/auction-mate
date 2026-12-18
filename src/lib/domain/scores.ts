import type { AuctionItem } from "./types";
import { assessRisk, type RiskResult } from "./risk";
import { explainFailures, type FailureExplanation } from "./failures";

export interface MetricScore {
  id: "discount" | "school" | "station" | "jeonse" | "redevelopment";
  label: string;
  /** 0~100, 데이터 없으면 null */
  score: number | null;
  /** 화면에 보여줄 원값 설명 */
  detail: string;
}

export interface ItemAnalysis {
  risk: RiskResult;
  failures: FailureExplanation;
  metrics: MetricScore[];
  discountRate: number;
  jeonseRatio: number | null;
  /** 지표 가중 평균 (위험 반영 전) */
  attractiveness: number;
  /** 종합 점수 = 매력도 × (1 − 위험점수/100) */
  overall: number;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** near 이하면 100, far 이상이면 0, 사이는 선형 */
function distanceScore(m: number | undefined, near = 300, far = 1500): number | null {
  if (m === undefined) return null;
  if (m <= near) return 100;
  if (m >= far) return 0;
  return clamp(((far - m) / (far - near)) * 100);
}

export const METRIC_WEIGHTS: Record<MetricScore["id"], number> = {
  discount: 35,
  school: 20,
  station: 20,
  redevelopment: 15,
  jeonse: 10,
};

export function discountRateOf(item: AuctionItem): number {
  const sale = item.market.salePrice;
  if (sale <= 0) return 0;
  return (sale - item.minBidPrice) / sale;
}

export function analyzeItem(item: AuctionItem, now: Date = new Date()): ItemAnalysis {
  const risk = assessRisk(item);
  const discountRate = discountRateOf(item);
  const loc = item.location;

  const schoolDist = distanceScore(loc.elementaryDistanceM, 300, 1200);
  const academy = loc.academyCount === undefined ? null : clamp(loc.academyCount * 2);
  const school =
    schoolDist === null && academy === null
      ? null
      : clamp((schoolDist ?? 0) * (academy === null ? 1 : 0.6) + (academy ?? 0) * (schoolDist === null ? 1 : 0.4));

  const station = distanceScore(loc.stationDistanceM);

  const jeonseRatio = item.market.jeonsePrice ? item.market.jeonsePrice / item.market.salePrice : null;
  const jeonse = jeonseRatio === null ? null : clamp(((jeonseRatio - 0.4) / 0.4) * 100);

  let redevelopment: number | null = null;
  if (item.type !== "토지") {
    if (loc.inRedevelopmentZone) redevelopment = 100;
    else if (item.builtYear) {
      const age = now.getFullYear() - item.builtYear;
      redevelopment = age >= 30 ? 70 : age >= 20 ? 40 : 10;
      if (loc.floorAreaRatio !== undefined && loc.floorAreaRatio <= 200) redevelopment = clamp(redevelopment + 20);
    }
  }

  const age = item.builtYear ? now.getFullYear() - item.builtYear : null;
  const metrics: MetricScore[] = [
    {
      id: "discount",
      label: "시세 대비 할인율",
      score: clamp(discountRate * 200),
      detail: `시세보다 ${(discountRate * 100).toFixed(1)}% 낮은 최저가`,
    },
    {
      id: "school",
      label: "학군",
      score: school,
      detail:
        school === null
          ? "정보 없음"
          : `초등학교 ${loc.elementaryDistanceM ?? "?"}m · 반경 1km 학원 ${loc.academyCount ?? "?"}곳`,
    },
    {
      id: "station",
      label: "역세권",
      score: station,
      detail: station === null ? "정보 없음" : `${loc.stationName ?? "지하철역"} 도보 ${loc.stationDistanceM}m`,
    },
    {
      id: "redevelopment",
      label: "재개발·재건축 가능성",
      score: redevelopment,
      detail: loc.inRedevelopmentZone
        ? "정비구역 지정"
        : age !== null
          ? `준공 ${age}년차${loc.floorAreaRatio ? ` · 용적률 ${loc.floorAreaRatio}%` : ""}`
          : "정보 없음",
    },
    {
      id: "jeonse",
      label: "전세가율",
      score: jeonse,
      detail: jeonseRatio === null ? "정보 없음" : `매매가의 ${(jeonseRatio * 100).toFixed(0)}%`,
    },
  ];

  let wSum = 0;
  let sSum = 0;
  for (const m of metrics) {
    if (m.score === null) continue;
    wSum += METRIC_WEIGHTS[m.id];
    sSum += METRIC_WEIGHTS[m.id] * m.score;
  }
  const attractiveness = wSum ? clamp(sSum / wSum) : 0;
  const overall = clamp(attractiveness * (1 - risk.score / 100));

  return { risk, failures: explainFailures(item, now), metrics, discountRate, jeonseRatio, attractiveness, overall };
}
