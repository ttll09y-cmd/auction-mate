import { RISK_LABEL, type RiskLevel } from "@/lib/domain/risk";

const STYLE: Record<RiskLevel, string> = {
  low: "bg-risk-low-bg text-risk-low ring-risk-low/25",
  mid: "bg-risk-mid-bg text-risk-mid ring-risk-mid/25",
  high: "bg-risk-high-bg text-risk-high ring-risk-high/25",
};
const ICON: Record<RiskLevel, string> = { low: "●", mid: "▲", high: "◆" };

export function RiskBadge({ level, score, long = false }: { level: RiskLevel; score?: number; long?: boolean }) {
  const label = RISK_LABEL[level];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STYLE[level]}`}>
      <span aria-hidden className="text-[0.6rem]">{ICON[level]}</span>
      위험 {label.short}
      {long && <span className="font-normal">· {label.long}</span>}
      {score !== undefined && <span className="num font-normal opacity-80">{score}</span>}
    </span>
  );
}
