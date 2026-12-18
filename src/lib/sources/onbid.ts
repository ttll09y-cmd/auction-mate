import "server-only";
import { extractItems, type OnbidRawItem } from "@/lib/data/onbid-map";

/**
 * 한국자산관리공사 온비드 부동산 물건목록 조회서비스 (공공데이터포털 15157207, 무료)
 * https://www.data.go.kr/data/15157207/openapi.do
 * 키가 없거나 실패하면 null (CLAUDE.md 레이어 규칙 4).
 */
const ENDPOINT = "https://apis.data.go.kr/B010003/OnbidRlstListSrvc2/getRlstCltrList2";

/** 부동산이 나오는 재산유형 전부 (0004 불용품 제외) */
const PROPERTY_DIV_CODES = "0007,0010,0005,0002,0003,0006,0008,0011,0013";

export function getOnbidKey(): string | undefined {
  return process.env.ONBID_SERVICE_KEY || process.env.DATA_GO_KR_KEY || undefined;
}

export async function fetchOnbidItems(opts: { pages?: number; rows?: number; sido?: string } = {}): Promise<OnbidRawItem[] | null> {
  const key = getOnbidKey();
  if (!key) return null;
  const pages = opts.pages ?? 3;
  const rows = opts.rows ?? 100;
  const all: OnbidRawItem[] = [];
  try {
    for (let page = 1; page <= pages; page++) {
      const qs = new URLSearchParams({
        serviceKey: key,
        pageNo: String(page),
        numOfRows: String(rows),
        resultType: "json",
        prptDivCd: PROPERTY_DIV_CODES,
        pvctTrgtYn: "N",
        dspsMthodCd: "0001",
      });
      if (opts.sido) qs.set("lctnSdnm", opts.sido);
      const res = await fetch(`${process.env.ONBID_ENDPOINT || ENDPOINT}?${qs}`, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) break;
      const text = await res.text();
      if (!text.trim().startsWith("{")) break; // 키 오류 시 XML 오류 응답
      const items = extractItems(JSON.parse(text));
      all.push(...items);
      if (items.length < rows) break;
    }
    return all.length ? all : null;
  } catch {
    return all.length ? all : null;
  }
}
