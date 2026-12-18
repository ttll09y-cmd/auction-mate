/**
 * 2026년 기준 경매 비용·세율 규칙. 세율 숫자는 이 파일에만 둔다 (CLAUDE.md).
 * 법 개정 시 update-tax-rates 스킬 절차를 따른다.
 *
 * 출처(기준일 2026-12-18):
 * - 지방세법 제11조·제13조의2 (취득세 표준세율·중과): https://www.law.go.kr/법령/지방세법
 * - 위택스 취득세 안내: https://www.wetax.go.kr
 * - 지방세특례제한법 제36조의3 (생애최초 주택 구입 감면)
 * - 민사집행법 제113조 (매수신청보증금 최저매각가격의 1/10), 재매각 시 법원이 2/10 등으로 정함
 */
export const TAX_RULES_2026 = {
  basisDate: "2026-12-18",

  deposit: {
    normalRate: 0.1,
    resaleRate: 0.2,
  },

  housing: {
    /** 1주택(및 비조정 2주택) 표준세율 구간 */
    tier1Max: 600_000_000,
    tier1Rate: 0.01,
    tier2Max: 900_000_000,
    tier3Rate: 0.03,
    /** 중과세율 */
    heavy8: 0.08,
    heavy12: 0.12,
    /** 지방교육세: 표준세율일 때 취득세율의 1/10, 중과일 때 0.4% */
    eduRatioOfStandard: 0.1,
    eduHeavy: 0.004,
    /** 농어촌특별세: 전용 85㎡ 초과만 과세 */
    ruralSpecialAreaM2: 85,
    ruralStandard: 0.002,
    ruralHeavy8: 0.006,
    ruralHeavy12: 0.01,
  },

  nonHousing: {
    acquisition: 0.04,
    edu: 0.004,
    rural: 0.002,
  },

  firstHome: {
    priceLimit: 1_200_000_000,
    maxReduction: 2_000_000,
  },

  /** 국민주택채권 매입 후 즉시 매도 시 할인 부담(대략), 등기 시 필요. 시가표준액 대비 근사치 */
  bondDiscountRate: 0.001,

  /** 법무사 보수(대략, 낙찰가 구간별 근사치) — 지역·사무소마다 다름 */
  lawyerFee: [
    { upTo: 100_000_000, fee: 500_000 },
    { upTo: 300_000_000, fee: 700_000 },
    { upTo: 500_000_000, fee: 900_000 },
    { upTo: 1_000_000_000, fee: 1_200_000 },
    { upTo: Infinity, fee: 1_600_000 },
  ],

  /** 명도(이사비 협의) 예상 비용: 전용 ㎡ 당 (관행 근사치) */
  evictionPerM2: 30_000,
  evictionMin: 1_000_000,

  /** 경락잔금대출 가정 비율 (낙찰가 대비) */
  defaultLoanRatio: 0.6,

  /**
   * 주택담보대출 규제 (경락잔금대출에도 적용)
   * 출처: 금융위원회 6·27 가계부채 관리방안(2025), 10·15 주택시장 안정화 대책(2025) — https://www.korea.kr
   *       한국경제 경락잔금대출 칼럼(2026-09-11) https://www.hankyung.com/article/202609119384O (기준일 2026-12-18)
   */
  loan: {
    regulatedLtv: 0.4,
    regulatedFirstHomeLtv: 0.7,
    nonRegulatedLtv: 0.7,
    nonRegulatedFirstHomeLtv: 0.8,
    /** 비주택(오피스텔·상가·토지)은 LTV 규제 대신 금융사 심사 — 관행상 상한 근사 */
    nonHousingTypicalMax: 0.7,
    /** 수도권·규제지역 주택구입 주담대 최대 한도 (주택가격 구간별) */
    regulatedCaps: [
      { priceUpTo: 1_500_000_000, cap: 600_000_000 },
      { priceUpTo: 2_500_000_000, cap: 400_000_000 },
      { priceUpTo: Infinity, cap: 200_000_000 },
    ],
    dsrBank: 0.4,
    dsrNonBank: 0.5,
  },
} as const;

export type TaxRules = typeof TAX_RULES_2026;
