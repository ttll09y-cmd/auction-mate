import { TAX_RULES } from "@/lib/rules";
import { HOUSING_TYPES, type PropertyType } from "./types";

export interface CostInput {
  /** 낙찰가(예상 입찰가) 원 */
  price: number;
  /** 보증금 계산 기준 최저매각가격. 없으면 price */
  minBidPrice?: number;
  type: PropertyType;
  areaM2: number;
  /** 이번 취득 후 보유 주택 수 (1 = 이번이 첫 집 또는 유일한 집) */
  houseCountAfter: number;
  isRegulatedArea: boolean;
  isFirstHome: boolean;
  isResale?: boolean;
  unpaidMgmtFee?: number;
  /** 경락잔금대출 비율 0~1 */
  loanRatio?: number;
  /** 명도 비용 포함 여부 (점유자가 있는 경우) */
  includeEviction?: boolean;
}

export interface CostBreakdown {
  deposit: number;
  depositRate: number;
  acquisitionTaxRate: number;
  acquisitionTax: number;
  eduTax: number;
  ruralTax: number;
  firstHomeReduction: number;
  bondCost: number;
  lawyerFee: number;
  eviction: number;
  mgmtFee: number;
  /** 세금·부대비용 합계 (낙찰가 제외) */
  extraCosts: number;
  /** 낙찰가 + 부대비용 */
  totalCost: number;
  loan: number;
  /** 대출 제외 내 돈으로 필요한 금액 */
  cashNeeded: number;
  isHeavy: boolean;
}

const H = TAX_RULES.housing;

/** 1주택 표준세율. 6억~9억 구간은 (취득가 × 2/3억 − 3)% 를 소수 넷째 자리(%)까지 */
export function standardHousingRate(price: number): number {
  if (price <= H.tier1Max) return H.tier1Rate;
  if (price > H.tier2Max) return H.tier3Rate;
  const percent = (price * 2) / 300_000_000 - 3;
  return Math.round(percent * 10_000) / 1_000_000;
}

export function housingTaxRates(price: number, houseCountAfter: number, isRegulatedArea: boolean, areaM2: number) {
  let rate = standardHousingRate(price);
  let heavy: 0 | 8 | 12 = 0;
  if (isRegulatedArea) {
    if (houseCountAfter >= 3) heavy = 12;
    else if (houseCountAfter === 2) heavy = 8;
  } else {
    if (houseCountAfter >= 4) heavy = 12;
    else if (houseCountAfter === 3) heavy = 8;
  }
  if (heavy === 8) rate = H.heavy8;
  if (heavy === 12) rate = H.heavy12;

  const edu = heavy ? H.eduHeavy : rate * H.eduRatioOfStandard;
  const overArea = areaM2 > H.ruralSpecialAreaM2;
  const rural = !overArea ? 0 : heavy === 12 ? H.ruralHeavy12 : heavy === 8 ? H.ruralHeavy8 : H.ruralStandard;
  return { rate, edu, rural, isHeavy: heavy > 0 };
}

function lawyerFeeFor(price: number): number {
  return TAX_RULES.lawyerFee.find((t) => price <= t.upTo)?.fee ?? 0;
}

export function calculateCost(input: CostInput): CostBreakdown {
  const price = Math.max(0, Math.round(input.price));
  const base = input.minBidPrice ?? price;
  const depositRate = input.isResale ? TAX_RULES.deposit.resaleRate : TAX_RULES.deposit.normalRate;
  const deposit = Math.round(base * depositRate);

  const isHousing = HOUSING_TYPES.includes(input.type);
  let rate: number, eduRate: number, ruralRate: number, isHeavy = false;
  if (isHousing) {
    const r = housingTaxRates(price, Math.max(1, input.houseCountAfter), input.isRegulatedArea, input.areaM2);
    rate = r.rate;
    eduRate = r.edu;
    ruralRate = r.rural;
    isHeavy = r.isHeavy;
  } else {
    rate = TAX_RULES.nonHousing.acquisition;
    eduRate = TAX_RULES.nonHousing.edu;
    ruralRate = TAX_RULES.nonHousing.rural;
  }

  const acquisitionTax = Math.round(price * rate);
  const eduTax = Math.round(price * eduRate);
  const ruralTax = Math.round(price * ruralRate);

  const firstHomeEligible =
    isHousing && input.isFirstHome && input.houseCountAfter <= 1 && price <= TAX_RULES.firstHome.priceLimit;
  const firstHomeReduction = firstHomeEligible ? Math.min(acquisitionTax, TAX_RULES.firstHome.maxReduction) : 0;

  const bondCost = Math.round(price * TAX_RULES.bondDiscountRate);
  const lawyerFee = lawyerFeeFor(price);
  const eviction =
    input.includeEviction && input.type !== "토지"
      ? Math.max(TAX_RULES.evictionMin, Math.round(input.areaM2 * TAX_RULES.evictionPerM2))
      : 0;
  const mgmtFee = Math.round(input.unpaidMgmtFee ?? 0);

  const extraCosts =
    acquisitionTax - firstHomeReduction + eduTax + ruralTax + bondCost + lawyerFee + eviction + mgmtFee;
  const totalCost = price + extraCosts;
  const loanRatio = Math.min(1, Math.max(0, input.loanRatio ?? TAX_RULES.defaultLoanRatio));
  const loan = Math.round(price * loanRatio);

  return {
    deposit,
    depositRate,
    acquisitionTaxRate: rate,
    acquisitionTax,
    eduTax,
    ruralTax,
    firstHomeReduction,
    bondCost,
    lawyerFee,
    eviction,
    mgmtFee,
    extraCosts,
    totalCost,
    loan,
    cashNeeded: totalCost - loan,
    isHeavy,
  };
}
