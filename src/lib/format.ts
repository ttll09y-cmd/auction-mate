/** 3억 2,500만 원 형식. 원 단위 정수 입력 */
export function formatWon(won: number): string {
  const n = Math.round(won);
  if (n === 0) return "0원";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const eok = Math.floor(abs / 100_000_000);
  const man = Math.floor((abs % 100_000_000) / 10_000);
  const rest = abs % 10_000;
  const parts: string[] = [];
  if (eok) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (man) parts.push(`${man.toLocaleString("ko-KR")}만`);
  if (!eok && !man) parts.push(rest.toLocaleString("ko-KR"));
  return `${sign}${parts.join(" ")}원`;
}

/** 카드용 짧은 표기: 3.25억 / 8,500만 */
export function formatShort(won: number): { value: string; unit: string } {
  if (Math.abs(won) >= 100_000_000) {
    const v = won / 100_000_000;
    return { value: v.toFixed(v >= 10 ? 1 : 2).replace(/\.?0+$/, ""), unit: "억" };
  }
  return { value: Math.round(won / 10_000).toLocaleString("ko-KR"), unit: "만" };
}

export const formatPercent = (r: number, digits = 1) => `${(r * 100).toFixed(digits)}%`;

export function formatDateKo(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dow = "일월화수목금토"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}.${m}.${d} (${dow})`;
}

/** 1평 = 3.3058㎡ */
export const M2_PER_PYEONG = 3.3058;

export const toPyeong = (m2: number) => m2 / M2_PER_PYEONG;

/** "25.4평" (10평 미만은 소수 1자리, 100평 이상은 정수) */
export function formatPyeong(m2: number): string {
  const p = toPyeong(m2);
  return `${p >= 100 ? Math.round(p).toLocaleString("ko-KR") : p.toFixed(1)}평`;
}
