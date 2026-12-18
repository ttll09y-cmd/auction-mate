/** 받침 유무로 은/는 선택: 토지는, 오피스텔은 */
export function eunNeun(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${word}${hasBatchim ? "은" : "는"}`;
}
