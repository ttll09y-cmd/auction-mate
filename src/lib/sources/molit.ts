import "server-only";

/**
 * 국토교통부 아파트 매매 실거래가 (공공데이터포털, 무료).
 * https://www.data.go.kr/data/15126469/openapi.do
 * 키가 없거나 실패하면 null 을 반환한다 (CLAUDE.md 레이어 규칙 4).
 */
export interface AptTrade {
  aptName: string;
  dong: string;
  areaM2: number;
  /** 원 */
  price: number;
  floor: number;
  dealDate: string;
}

const ENDPOINT = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTrade/getRTMSDataSvcAptTrade";

interface RawItem {
  aptNm?: string;
  umdNm?: string;
  excluUseAr?: string | number;
  dealAmount?: string;
  floor?: string | number;
  dealYear?: string | number;
  dealMonth?: string | number;
  dealDay?: string | number;
}

/** @param lawdCd 법정동코드 앞 5자리 (예: 11680 강남구) @param ym YYYYMM */
export async function fetchAptTrades(lawdCd: string, ym: string): Promise<AptTrade[] | null> {
  const key = process.env.DATA_GO_KR_KEY;
  if (!key || !/^\d{5}$/.test(lawdCd) || !/^\d{6}$/.test(ym)) return null;
  try {
    const qs = new URLSearchParams({ serviceKey: key, LAWD_CD: lawdCd, DEAL_YMD: ym, pageNo: "1", numOfRows: "300", _type: "json" });
    const res = await fetch(`${ENDPOINT}?${qs}`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const json = (await res.json()) as { response?: { body?: { items?: { item?: RawItem[] | RawItem } } } };
    const raw = json.response?.body?.items?.item;
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    return list.map((r) => ({
      aptName: String(r.aptNm ?? "").trim(),
      dong: String(r.umdNm ?? "").trim(),
      areaM2: Number(r.excluUseAr ?? 0),
      price: Number(String(r.dealAmount ?? "0").replace(/[^\d]/g, "")) * 10_000,
      floor: Number(r.floor ?? 0),
      dealDate: `${r.dealYear}-${String(r.dealMonth).padStart(2, "0")}-${String(r.dealDay).padStart(2, "0")}`,
    }));
  } catch {
    return null;
  }
}
