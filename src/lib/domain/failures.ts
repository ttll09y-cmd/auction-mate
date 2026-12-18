import { eunNeun } from "./josa";
import type { AuctionItem } from "./types";

export interface FailureReason {
  title: string;
  detail: string;
}

export interface FailureExplanation {
  failedCount: number;
  reasons: FailureReason[];
  /** 서류·데이터로 설명되는 이유가 없음 → 숨은 하자 가능성 */
  unexplained: boolean;
}

const eok = (n: number) => `${(n / 100_000_000).toFixed(2).replace(/\.?0+$/, "")}억`;

/** 여러 번 유찰된 이유를 물건 데이터로 추정한다. (추정일 뿐, 확인은 현장·서류로) */
export function explainFailures(item: AuctionItem, now: Date = new Date()): FailureExplanation {
  const r = item.rights;
  const reasons: FailureReason[] = [];

  if (item.appraisalPrice > item.market.salePrice * 1.05) {
    reasons.push({
      title: "감정가가 시세보다 높았어요",
      detail: `감정가 ${eok(item.appraisalPrice)}이 지금 시세 ${eok(item.market.salePrice)}보다 높아, 최저가가 시세 아래로 내려올 때까지 아무도 입찰하지 않았을 수 있어요.`,
    });
  }
  if (r.seniorTenant?.hasOpposingPower) {
    reasons.push({ title: "보증금을 떠안을 수 있는 임차인", detail: "대항력 있는 임차인의 보증금을 낙찰자가 물어줄 수 있어 입찰자들이 피했을 수 있어요." });
  }
  if (r.lien) reasons.push({ title: "유치권 신고", detail: "공사대금 다툼이 있어 넘겨받기까지 오래 걸릴 수 있어요." });
  if (r.statutorySuperficies) reasons.push({ title: "법정지상권 문제", detail: "땅과 건물 주인이 달라 마음대로 쓰기 어려울 수 있어요." });
  if (r.shareAuction) reasons.push({ title: "지분만 매각", detail: "일부 지분이라 대출·사용이 어려워 수요가 적어요." });
  if (r.seniorProvisionalDisposition) reasons.push({ title: "선순위 가처분·가등기", detail: "소유권을 잃을 위험 때문에 입찰자가 적어요." });
  if (r.landRightUnregistered) reasons.push({ title: "대지권 미등기", detail: "땅에 대한 권리가 불분명해 대출이 어렵거나 추가 비용이 들 수 있어요." });
  if (r.illegalBuilding) reasons.push({ title: "위반건축물", detail: "이행강제금과 대출 제한 때문에 꺼리는 경우가 많아요." });
  if ((r.unpaidMgmtFee ?? 0) >= 3_000_000) reasons.push({ title: "관리비 체납", detail: "밀린 관리비 일부를 낙찰자가 내야 해요." });
  if (r.occupantUnknown) reasons.push({ title: "점유자 확인 안 됨", detail: "누가 사는지 몰라 명도가 길어질 수 있다고 봤을 수 있어요." });
  if (item.type === "상가" || item.type === "토지") {
    reasons.push({ title: `${item.type} 수요가 적어요`, detail: `${eunNeun(item.type)} 실거주 수요가 없어 주택보다 유찰이 잦은 편이에요.` });
  }
  if (item.builtYear && now.getFullYear() - item.builtYear >= 30 && !item.location.inRedevelopmentZone) {
    reasons.push({ title: "오래된 건물", detail: `준공 ${now.getFullYear() - item.builtYear}년이 지나 수리비 부담이 클 수 있어요.` });
  }
  const loc = item.location;
  if ((loc.stationDistanceM ?? 0) > 1500 && (loc.elementaryDistanceM ?? 0) > 1000) {
    reasons.push({ title: "입지가 불리해요", detail: "역과 학교가 멀어 찾는 사람이 적을 수 있어요." });
  }

  return { failedCount: item.failedCount, reasons, unexplained: item.failedCount >= 2 && reasons.length === 0 };
}

export const HIDDEN_DEFECT_NOTE =
  "서류에 드러난 이유가 없어요. 누수·균열 같은 건물 하자, 주변 시세 하락, 수요 부족처럼 숨은 이유가 있을 수 있으니 현장조사와 중개사무소 확인이 꼭 필요해요.";
