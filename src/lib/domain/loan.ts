import { eunNeun } from "./josa";
import { TAX_RULES } from "@/lib/rules";
import { HOUSING_TYPES, type PropertyType } from "./types";

export interface LoanAdviceInput {
  price: number;
  type: PropertyType;
  isRegulatedArea: boolean;
  isFirstHome: boolean;
  houseCountAfter: number;
}

export interface LoanAdvice {
  /** 규제·관행상 기대할 수 있는 최대 비율 (낙찰가 대비) */
  maxRatio: number;
  /** 금액 상한 (원), 없으면 null */
  capAmount: number | null;
  /** 비율과 상한을 함께 적용한 최대 대출 예상액 */
  maxLoan: number;
  notes: string[];
}

const L = TAX_RULES.loan;
const pct = (r: number) => `${Math.round(r * 100)}%`;

/** 경락잔금대출 한도 감 잡기. 실제 한도는 DSR·방공제·금융사 심사로 더 낮을 수 있다. */
export function loanAdvice(input: LoanAdviceInput): LoanAdvice {
  const notes: string[] = [];
  const isHousing = HOUSING_TYPES.includes(input.type);
  let maxRatio: number;
  let capAmount: number | null = null;

  if (!isHousing) {
    maxRatio = L.nonHousingTypicalMax;
    notes.push(`${eunNeun(input.type)} 주택 LTV 규제 대신 금융사 심사로 정해져요. 보통 2금융권(새마을금고·신협·저축은행)에서 낙찰가의 ${pct(maxRatio)} 안팎까지 상담해 볼 수 있어요.`);
  } else if (input.isRegulatedArea) {
    if (input.houseCountAfter >= 2) {
      maxRatio = 0;
      notes.push("규제지역에서 2주택 이상이 되는 추가 구입은 주택담보대출이 원칙적으로 막혀 있어요. 대출 없이 잔금을 낼 수 있는지 먼저 확인하세요.");
    } else {
      maxRatio = input.isFirstHome ? L.regulatedFirstHomeLtv : L.regulatedLtv;
      notes.push(
        input.isFirstHome
          ? `규제지역이지만 생애최초 구입이라 LTV(집값 대비 대출 비율) 최대 ${pct(maxRatio)}예요.`
          : `규제지역 무주택자 LTV(집값 대비 대출 비율)는 최대 ${pct(maxRatio)}예요. 생애최초라면 ${pct(L.regulatedFirstHomeLtv)}까지 가능해요.`,
      );
    }
    const cap = L.regulatedCaps.find((c) => input.price <= c.priceUpTo)?.cap ?? null;
    if (cap !== null && maxRatio > 0) {
      capAmount = cap;
      notes.push(`수도권·규제지역은 집값 구간별 대출 상한이 있어 이 가격대는 최대 ${Math.round(cap / 100_000_000)}억 원까지예요.`);
    }
  } else {
    maxRatio = input.isFirstHome ? L.nonRegulatedFirstHomeLtv : L.nonRegulatedLtv;
    if (input.houseCountAfter >= 2) {
      notes.push("다주택이 되면 금융사가 비율을 더 낮게 잡는 경우가 많아요.");
    }
    notes.push(`비규제지역은 LTV 최대 ${pct(maxRatio)} 수준이에요.`);
  }

  notes.push(
    `실제 한도는 소득 대비 원리금 비율(DSR, 은행 ${pct(L.dsrBank)}·2금융권 ${pct(L.dsrNonBank)})과 '방공제'(소액임차인 몫을 미리 빼는 것)로 더 줄 수 있어요.`,
  );

  const byRatio = Math.round(input.price * maxRatio);
  const maxLoan = capAmount === null ? byRatio : Math.min(byRatio, capAmount);
  return { maxRatio, capAmount, maxLoan, notes };
}
