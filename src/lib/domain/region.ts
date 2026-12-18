import { REGULATED_AREAS } from "@/lib/rules";

/** 지역 검색: "강남", "서울 강남구", "부산광역시 해운대", "경기도" 같은 입력을 시·도/시·군·구와 맞춘다. */

const SIDO_FULL: Record<string, string> = {
  서울: "서울특별시",
  부산: "부산광역시",
  대구: "대구광역시",
  인천: "인천광역시",
  광주: "광주광역시",
  대전: "대전광역시",
  울산: "울산광역시",
  세종: "세종특별자치시",
  경기: "경기도",
  강원: "강원특별자치도",
  충북: "충청북도",
  충남: "충청남도",
  전북: "전북특별자치도",
  전남: "전라남도",
  경북: "경상북도",
  경남: "경상남도",
  제주: "제주특별자치도",
};

export const SIDO_LIST = Object.keys(SIDO_FULL);

/** "서울특별시"·"서울시" → "서울", "경기도" → "경기", "충청북도" → "충북". 그 외는 그대로. */
export function normalizeSido(token: string): string {
  const t = token.trim();
  for (const [short, full] of Object.entries(SIDO_FULL)) {
    if (t === short || t === full || t === `${short}시` || t === `${short}도`) return short;
  }
  return t;
}

export interface RegionLike {
  sido: string;
  sigungu: string;
}

function haystack(r: RegionLike): string {
  return `${r.sido} ${SIDO_FULL[r.sido] ?? ""} ${r.sigungu}`;
}

/** 입력의 모든 단어가 지역 이름에 들어 있으면 true. 빈 입력은 true. */
export function matchesRegion(r: RegionLike, query: string | undefined): boolean {
  const tokens = (query ?? "").trim().split(/\s+/).filter(Boolean).map(normalizeSido);
  if (tokens.length === 0) return true;
  const text = haystack(r);
  return tokens.every((t) => text.includes(t));
}

export interface RegionSuggestion {
  /** 검색창에 넣을 값 */
  value: string;
  label: string;
  count: number;
}

/** 입력에 맞는 지역 후보 (시·도 단위 + 시·군·구 단위), 물건 많은 순 */
export function suggestRegions(regions: RegionLike[], query: string, limit = 8): RegionSuggestion[] {
  const bySido = new Map<string, number>();
  const bySigungu = new Map<string, number>();
  for (const r of regions) {
    bySido.set(r.sido, (bySido.get(r.sido) ?? 0) + 1);
    const key = `${r.sido} ${r.sigungu}`;
    bySigungu.set(key, (bySigungu.get(key) ?? 0) + 1);
  }
  const out: RegionSuggestion[] = [];
  for (const [sido, count] of bySido) {
    if (matchesRegion({ sido, sigungu: "" }, query)) out.push({ value: sido, label: `${sido} 전체`, count });
  }
  for (const [key, count] of bySigungu) {
    const [sido, ...rest] = key.split(" ");
    if (matchesRegion({ sido, sigungu: rest.join(" ") }, query)) out.push({ value: key, label: key, count });
  }
  const q = query.trim();
  return out
    .sort((a, b) => {
      // 입력이 있으면 시·군·구 먼저, 없으면 시·도 먼저
      const aSido = a.label.endsWith(" 전체") ? 1 : 0;
      const bSido = b.label.endsWith(" 전체") ? 1 : 0;
      if (aSido !== bSido) return q ? aSido - bSido : bSido - aSido;
      return b.count - a.count || a.label.localeCompare(b.label, "ko");
    })
    .slice(0, limit);
}


/** 조정대상지역 여부 (시·도 약칭 + 시·군·구) */
export function isRegulatedArea(sido: string, sigungu: string): boolean {
  const s = normalizeSido(sido);
  if ((REGULATED_AREAS.wholeSido as readonly string[]).includes(s)) return true;
  const list = REGULATED_AREAS.sigungu[s] ?? [];
  const g = sigungu.replace(/\s+/g, " ").trim();
  return list.some((x) => g === x || g.startsWith(`${x} `));
}
