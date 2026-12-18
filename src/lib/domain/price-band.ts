export type PriceBandId = "A" | "B" | "C" | "D" | "E";

export interface PriceBand {
  id: PriceBandId;
  label: string;
  min: number;
  max: number;
}

const EOK = 100_000_000;

export const PRICE_BANDS: PriceBand[] = [
  { id: "A", label: "1억 이하", min: 0, max: 1 * EOK },
  { id: "B", label: "1~3억", min: 1 * EOK, max: 3 * EOK },
  { id: "C", label: "3~5억", min: 3 * EOK, max: 5 * EOK },
  { id: "D", label: "5~10억", min: 5 * EOK, max: 10 * EOK },
  { id: "E", label: "10억 초과", min: 10 * EOK, max: Infinity },
];

/** 하한 초과 ~ 상한 이하. A 는 0 이상 1억 이하. */
export function getPriceBand(price: number): PriceBand {
  if (price <= PRICE_BANDS[0].max) return PRICE_BANDS[0];
  return PRICE_BANDS.find((b) => price > b.min && price <= b.max) ?? PRICE_BANDS[PRICE_BANDS.length - 1];
}

export function isPriceBandId(v: unknown): v is PriceBandId {
  return typeof v === "string" && PRICE_BANDS.some((b) => b.id === v);
}
