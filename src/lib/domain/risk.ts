import type { AuctionItem } from "./types";
import { explainFailures } from "./failures";

export type RiskLevel = "low" | "mid" | "high";

export interface RiskFinding {
  id: string;
  label: string;
  points: number;
  reason: string;
  howToCheck: string;
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
  findings: RiskFinding[];
}

interface RiskRule {
  id: string;
  label: string;
  evaluate: (item: AuctionItem) => Omit<RiskFinding, "id" | "label"> | null;
}

const won = (n: number) => `${Math.round(n / 10_000).toLocaleString("ko-KR")}만 원`;

export const RISK_RULES: RiskRule[] = [
  {
    id: "senior-tenant",
    label: "대항력 있는 선순위 임차인",
    evaluate: ({ rights }) => {
      const t = rights.seniorTenant;
      if (!t || !t.hasOpposingPower) return null;
      const covered = t.claimedDividend ? (t.expectedDividend ?? 0) : 0;
      const unpaid = Math.max(0, t.deposit - covered);
      if (unpaid === 0) {
        return {
          points: 10,
          reason: `대항력 있는 임차인이 있지만 배당으로 보증금 ${won(t.deposit)}을 전부 받을 것으로 보여요. 배당이 예상과 다르면 남은 돈을 낙찰자가 물어줘야 해요.`,
          howToCheck: "매각물건명세서의 임차인 전입일·확정일자·배당요구 여부와 배당 순위를 직접 확인하세요.",
        };
      }
      return {
        points: 35,
        reason: `말소기준권리보다 먼저 전입한 임차인이 있어 보증금 중 약 ${won(unpaid)}을 낙찰자가 떠안을 수 있어요.`,
        howToCheck: "매각물건명세서 '대항력 있는 임차인' 란과 주민센터 전입세대열람으로 전입일을 확인하세요.",
      };
    },
  },
  {
    id: "lien",
    label: "유치권 신고",
    evaluate: ({ rights }) =>
      rights.lien
        ? {
            points: 30,
            reason: "공사대금 등을 이유로 유치권이 신고돼 있어요. 성립하면 그 돈을 갚을 때까지 부동산을 넘겨받지 못해요.",
            howToCheck: "매각물건명세서 비고란, 현장의 유치권 현수막·점유 여부를 확인하고 전문가 상담을 받으세요.",
          }
        : null,
  },
  {
    id: "statutory-superficies",
    label: "법정지상권 성립 여지",
    evaluate: ({ rights }) =>
      rights.statutorySuperficies
        ? {
            points: 30,
            reason: "토지와 건물 주인이 달라질 수 있어, 땅을 사도 건물을 철거하거나 마음대로 쓰지 못할 수 있어요.",
            howToCheck: "토지·건물 등기부등본을 각각 떼어 소유자와 근저당 설정 시점을 비교하세요.",
          }
        : null,
  },
  {
    id: "share-auction",
    label: "지분경매",
    evaluate: ({ rights }) =>
      rights.shareAuction
        ? {
            points: 25,
            reason: "전체가 아닌 일부 지분만 매각돼요. 혼자 쓰거나 대출받기 어렵고, 다른 공유자와 협의·소송이 필요할 수 있어요.",
            howToCheck: "등기부등본 갑구에서 공유자와 지분 비율을 확인하세요.",
          }
        : null,
  },
  {
    id: "provisional-disposition",
    label: "선순위 가처분·가등기",
    evaluate: ({ rights }) =>
      rights.seniorProvisionalDisposition
        ? {
            points: 30,
            reason: "말소되지 않는 가처분·가등기가 있어 나중에 소유권을 잃을 수도 있어요.",
            howToCheck: "등기부등본에서 말소기준권리보다 앞선 가처분·가등기가 있는지 보고, 매각물건명세서 '인수되는 권리'를 확인하세요.",
          }
        : null,
  },
  {
    id: "land-right",
    label: "대지권 미등기",
    evaluate: ({ rights }) =>
      rights.landRightUnregistered
        ? {
            points: 15,
            reason: "대지권(땅에 대한 권리)이 등기돼 있지 않아 추가 비용이나 분쟁이 생길 수 있어요.",
            howToCheck: "감정평가서에 대지권 가격이 포함됐는지, 집합건물 등기부의 대지권 표시를 확인하세요.",
          }
        : null,
  },
  {
    id: "illegal-building",
    label: "위반건축물",
    evaluate: ({ rights }) =>
      rights.illegalBuilding
        ? {
            points: 10,
            reason: "건축물대장에 위반건축물로 올라 있어 이행강제금이 나오고 대출이 거절될 수 있어요.",
            howToCheck: "정부24에서 건축물대장을 발급해 '위반건축물' 표시를 확인하세요.",
          }
        : null,
  },
  {
    id: "resale",
    label: "재매각 사건",
    evaluate: (item) =>
      item.isResale
        ? {
            points: 10,
            reason: "앞선 낙찰자가 잔금을 내지 않아 다시 나온 물건이에요. 포기한 이유(숨은 권리·하자)가 있을 수 있고 보증금이 20%예요.",
            howToCheck: "이전 낙찰가와 사건 기록을 보고 앞 낙찰자가 왜 포기했는지 추정해 보세요.",
          }
        : null,
  },
  {
    id: "mgmt-fee",
    label: "관리비 체납",
    evaluate: ({ rights }) => {
      const fee = rights.unpaidMgmtFee ?? 0;
      if (fee < 3_000_000) return null;
      return {
        points: fee >= 10_000_000 ? 10 : 5,
        reason: `관리비가 약 ${won(fee)} 밀려 있어요. 이 중 공용부분은 낙찰자가 내야 해요.`,
        howToCheck: "관리사무소에 체납 관리비 내역(공용/전용 구분)을 문의하세요.",
      };
    },
  },
  {
    id: "many-failures",
    label: "여러 번 유찰",
    evaluate: (item) => {
      const n = item.failedCount;
      if (n < 2) return null;
      const points = n >= 4 ? 25 : n === 3 ? 20 : 5;
      const ex = explainFailures(item);
      const why = ex.reasons.length
        ? `추정 이유: ${ex.reasons.map((r) => r.title).join(", ")}.`
        : "서류에 드러난 이유가 없어 숨은 하자(누수·균열 등)나 수요 부족을 의심해 봐야 해요.";
      return {
        points,
        reason: `${n}번 유찰됐어요. 다른 사람들이 계속 입찰하지 않은 데는 이유가 있을 수 있어요. ${why}`,
        howToCheck: "현장을 직접 보고 중개사무소 2곳 이상에 '이 집이 왜 안 팔리는지' 물어보세요. 관리사무소에 누수·민원 이력도 확인하세요.",
      };
    },
  },
  {
    id: "occupant-unknown",
    label: "점유자 불명",
    evaluate: ({ rights }) =>
      rights.occupantUnknown
        ? {
            points: 5,
            reason: "현황조사 때 문이 닫혀 있어 누가 사는지 확인되지 않았어요. 명도(집 비우기)가 길어질 수 있어요.",
            howToCheck: "현장을 방문해 우편물·관리사무소·이웃을 통해 점유자를 확인하세요.",
          }
        : null,
  },
];

/** 공매(온비드) 물건 전용 규칙 */
RISK_RULES.push(
  {
    id: "rights-unverified",
    label: "권리관계 미확인",
    evaluate: (item) =>
      item.rightsUnverified
        ? {
            points: 10,
            reason: "임차인·유치권 같은 권리 정보가 목록 데이터에 없어 자동으로 확인하지 못했어요. 위험이 없다는 뜻이 아니에요.",
            howToCheck: "온비드 물건 상세의 '감정평가서·재산명세·임대차 정보'와 등기부등본을 직접 확인하세요.",
          }
        : null,
  },
  {
    id: "no-delivery-order",
    label: "공매: 인도명령 없음",
    evaluate: (item) =>
      item.source === "onbid" && (item.propertyKind ?? "").includes("압류")
        ? {
            points: 15,
            reason: "압류재산 공매는 법원 경매와 달리 '인도명령' 제도가 없어요. 사는 사람이 안 나가면 명도소송을 해야 해서 시간과 비용이 더 들어요.",
            howToCheck: "현장에 점유자가 있는지 확인하고, 있다면 명도 협의 가능성과 소송 비용을 미리 계산하세요.",
          }
        : null,
  },
);

export const RISK_THRESHOLDS = { mid: 20, high: 45 } as const;

export function riskLevelOf(score: number): RiskLevel {
  if (score >= RISK_THRESHOLDS.high) return "high";
  if (score >= RISK_THRESHOLDS.mid) return "mid";
  return "low";
}

export const RISK_LABEL: Record<RiskLevel, { short: string; long: string }> = {
  low: { short: "낮음", long: "초보 추천" },
  mid: { short: "보통", long: "주의 필요" },
  high: { short: "높음", long: "전문가용" },
};

export function assessRisk(item: AuctionItem): RiskResult {
  const findings: RiskFinding[] = [];
  for (const rule of RISK_RULES) {
    const r = rule.evaluate(item);
    if (r) findings.push({ id: rule.id, label: rule.label, ...r });
  }
  const score = Math.min(100, findings.reduce((s, f) => s + f.points, 0));
  findings.sort((a, b) => b.points - a.points);
  return { score, level: riskLevelOf(score), findings };
}
