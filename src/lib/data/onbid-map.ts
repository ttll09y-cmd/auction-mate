import type { AuctionItem, PropertyType } from "@/lib/domain/types";
import { normalizeSido, isRegulatedArea } from "@/lib/domain/region";

/** 온비드 부동산 물건목록 조회서비스(getRlstCltrList2) 응답 항목. 필드는 공공데이터포털 15157207 기준 */
export interface OnbidRawItem {
  cltrMngNo?: string;
  pbctCdtnNo?: string | number;
  onbidCltrNm?: string;
  cltrNm?: string;
  lctnSdnm?: string;
  lctnSggnm?: string;
  lctnEmdNm?: string;
  prptDivNm?: string;
  cltrUsgLclsCtgrNm?: string;
  cltrUsgMclsCtgrNm?: string;
  cltrUsgSclsCtgrNm?: string;
  apslEvlAmt?: string | number;
  lowstBidPrcIndctCont?: string | number;
  lowstBidPrc?: string | number;
  frstBidPrc?: string | number;
  landSqms?: string | number;
  bldSqms?: string | number;
  usbdNft?: string | number;
  alcYn?: string;
  orgNm?: string;
  cltrBidBgngDt?: string;
  cltrBidEndDt?: string;
  pbctStatNm?: string;
  thnlImgUrlAdr?: string;
}

/** 숫자만 뽑기: "최저입찰가 64,000,000원" → 64000000, "비공개" → null */
export function parseAmount(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? Math.round(v) : null;
  if (typeof v !== "string") return null;
  const digits = v.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return n > 0 ? n : null;
}

const num = (v: unknown) => {
  const n = typeof v === "number" ? v : Number(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** 용도명·물건명으로 우리 물건 종류 추정 */
export function mapPropertyType(raw: OnbidRawItem): PropertyType {
  const text = `${raw.cltrUsgSclsCtgrNm ?? ""} ${raw.cltrUsgMclsCtgrNm ?? ""} ${raw.onbidCltrNm ?? ""}`;
  if (/아파트/.test(text)) return "아파트";
  if (/오피스텔/.test(text)) return "오피스텔";
  if (/다세대|연립|빌라|도시형/.test(text)) return "빌라";
  if (/단독|다가구|주택/.test(text)) return "단독주택";
  if (/근린|상가|점포|업무|사무|판매|숙박|공장|창고|의료|교육/.test(text)) return "상가";
  if (/대지|토지|전|답|임야|잡종지|과수원|목장|도로|구거/.test(text) || !num(raw.bldSqms)) return "토지";
  return "상가";
}

/** yyyyMMddHHmm 또는 yyyy-MM-dd... → YYYY-MM-DD */
export function toYmd(v: string | undefined): string | null {
  const d = String(v ?? "").replace(/[^\d]/g, "");
  if (d.length < 8) return null;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
}

/** 응답 JSON 에서 항목 배열 꺼내기 ({response:{body}} 또는 {header, body} 둘 다) */
export function extractItems(json: unknown): OnbidRawItem[] {
  if (!json || typeof json !== "object") return [];
  const root = (json as { response?: unknown }).response ?? json;
  const body = (root as { body?: { items?: unknown } }).body;
  const items = body?.items as { item?: unknown } | unknown[] | undefined;
  const list = Array.isArray(items) ? items : (items as { item?: unknown } | undefined)?.item;
  if (Array.isArray(list)) return list.filter((x): x is OnbidRawItem => !!x && typeof x === "object");
  if (list && typeof list === "object") return [list as OnbidRawItem];
  return [];
}

/** 온비드 원본 → AuctionItem. 가격을 알 수 없으면 null (비공개 등) */
export function mapOnbidItem(raw: OnbidRawItem): AuctionItem | null {
  const mngNo = String(raw.cltrMngNo ?? "").trim();
  if (!mngNo) return null;
  const appraisal = parseAmount(raw.apslEvlAmt);
  const minBid = parseAmount(raw.lowstBidPrcIndctCont) ?? parseAmount(raw.lowstBidPrc) ?? parseAmount(raw.frstBidPrc);
  if (!minBid) return null;
  const bidDate = toYmd(raw.cltrBidEndDt) ?? toYmd(raw.cltrBidBgngDt);
  if (!bidDate) return null;

  const sido = normalizeSido(String(raw.lctnSdnm ?? "").trim()) || "기타";
  const sigungu = String(raw.lctnSggnm ?? "").trim();
  const type = mapPropertyType(raw);
  const bld = num(raw.bldSqms);
  const land = num(raw.landSqms);
  const area = Math.round((type === "토지" ? land || bld : bld || land) * 10) / 10;
  const appraisalPrice = appraisal ?? minBid;
  const title = String(raw.onbidCltrNm ?? raw.cltrNm ?? "").trim();
  const cdtn = String(raw.pbctCdtnNo ?? "").trim();

  return {
    id: `onbid-${mngNo}${cdtn ? `-${cdtn}` : ""}`.replace(/[^\w-]/g, ""),
    caseNumber: mngNo,
    court: String(raw.orgNm ?? "한국자산관리공사").trim(),
    address: title || [raw.lctnSdnm, raw.lctnSggnm, raw.lctnEmdNm].filter(Boolean).join(" "),
    title: title || undefined,
    sido,
    sigungu,
    type,
    areaM2: area,
    appraisalPrice,
    minBidPrice: minBid,
    bidDate,
    failedCount: Math.max(0, Math.round(num(raw.usbdNft))),
    isResale: false,
    isRegulatedArea: isRegulatedArea(sido, sigungu),
    // 시세 정보가 없어 감정가를 시세 대신 사용
    market: { salePrice: appraisalPrice, source: "appraisal" },
    rights: { shareAuction: raw.alcYn === "Y" },
    location: {},
    isSample: false,
    source: "onbid",
    propertyKind: raw.prptDivNm?.trim() || undefined,
    rightsUnverified: true,
    detailUrl: "https://www.onbid.co.kr",
    imageUrl: raw.thnlImgUrlAdr?.startsWith("http") ? raw.thnlImgUrlAdr : undefined,
  };
}
