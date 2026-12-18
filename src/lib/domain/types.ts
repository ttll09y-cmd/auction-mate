export type PropertyType = "아파트" | "오피스텔" | "빌라" | "단독주택" | "상가" | "토지";

export const PROPERTY_TYPES: PropertyType[] = ["아파트", "오피스텔", "빌라", "단독주택", "상가", "토지"];

/** 주택으로 과세되는 유형 (오피스텔은 주거용이어도 취득 시 4% 적용) */
export const HOUSING_TYPES: PropertyType[] = ["아파트", "빌라", "단독주택"];

export interface SeniorTenant {
  /** 임차보증금 (원) */
  deposit: number;
  /** 말소기준권리보다 먼저 전입+점유 → 대항력 있음 */
  hasOpposingPower: boolean;
  /** 배당요구를 했는지 */
  claimedDividend: boolean;
  /** 확정일자로 받을 것으로 예상되는 배당액 (원). 모르면 0 */
  expectedDividend?: number;
}

export interface Rights {
  seniorTenant?: SeniorTenant;
  lien?: boolean;
  statutorySuperficies?: boolean;
  shareAuction?: boolean;
  seniorProvisionalDisposition?: boolean;
  landRightUnregistered?: boolean;
  illegalBuilding?: boolean;
  /** 관리비 체납액 (원) */
  unpaidMgmtFee?: number;
  occupantUnknown?: boolean;
}

export interface MarketInfo {
  /** 매매 시세 (원) */
  salePrice: number;
  /** 전세 시세 (원), 토지·상가는 없을 수 있음 */
  jeonsePrice?: number;
  /** appraisal = 시세 정보가 없어 감정가로 대신함 */
  source: "sample" | "molit" | "appraisal";
}

export interface LocationInfo {
  elementaryDistanceM?: number;
  academyCount?: number;
  stationDistanceM?: number;
  stationName?: string;
  inRedevelopmentZone?: boolean;
  floorAreaRatio?: number;
}

export interface AuctionItem {
  id: string;
  caseNumber: string;
  court: string;
  address: string;
  sido: string;
  sigungu: string;
  type: PropertyType;
  /** 전용면적 ㎡ */
  areaM2: number;
  builtYear?: number;
  floor?: number;
  appraisalPrice: number;
  minBidPrice: number;
  /** YYYY-MM-DD */
  bidDate: string;
  failedCount: number;
  isResale: boolean;
  /** 조정대상지역 여부 */
  isRegulatedArea: boolean;
  market: MarketInfo;
  rights: Rights;
  location: LocationInfo;
  isSample: boolean;
  /** court = 법원 경매, onbid = 온비드 공매. 없으면 court */
  source?: "court" | "onbid";
  /** 공매: 물건명 (건물명 포함) */
  title?: string;
  /** 공매: 재산 유형 (압류재산, 국유재산 등) */
  propertyKind?: string;
  /** 권리관계(임차인·유치권 등)를 자동으로 확인하지 못함 */
  rightsUnverified?: boolean;
  /** 원문 상세 페이지 */
  detailUrl?: string;
  imageUrl?: string;
}
