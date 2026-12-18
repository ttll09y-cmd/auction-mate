import Link from "next/link";
import type { AnalyzedItem } from "@/lib/domain/filter";
import { formatDateKo, formatPercent, formatPyeong } from "@/lib/format";
import { RiskBadge } from "./RiskBadge";
import { SampleBadge } from "./SampleBadge";
import { Price } from "./Price";

export function ItemCard({ data }: { data: AnalyzedItem }) {
  const { item, analysis } = data;
  const school = analysis.metrics.find((m) => m.id === "school")?.score ?? null;
  const station = analysis.metrics.find((m) => m.id === "station")?.score ?? null;
  const ratio = item.minBidPrice / item.appraisalPrice;
  return (
    <Link
      href={`/items/${item.id}`}
      className="group flex flex-col rounded-xl border border-line bg-surface p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-md focus-visible:outline-2 focus-visible:outline-brand-700"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <RiskBadge level={analysis.risk.level} score={analysis.risk.score} />
        <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[0.7rem] font-medium text-brand-700">{item.type}</span>
        <span className="num rounded bg-slate-100 px-1.5 py-0.5 text-[0.7rem] font-semibold text-ink">{formatPyeong(item.areaM2)}</span>
        {item.isSample && <SampleBadge />}
        {item.source === "onbid" && (
          <span title="온비드(한국자산관리공사) 공매 물건" className="rounded bg-accent/10 px-1.5 py-0.5 text-[0.7rem] font-semibold text-accent">공매</span>
        )}
        <span className="ml-auto text-xs text-ink-muted">종합 <b className="num text-ink">{analysis.overall}</b></span>
      </div>
      <p className={`mt-2 text-sm text-ink-muted ${item.title ? "line-clamp-2 font-medium text-ink" : "line-clamp-1"}`}>{item.address}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <Price won={item.minBidPrice} className="text-2xl font-bold text-brand-900" />
        <span className="text-xs text-ink-muted">
          최저가 · 감정가의 <span className="num">{Math.round(ratio * 100)}%</span>
        </span>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-1.5 text-center text-xs">
        <li className="rounded-md bg-canvas px-1 py-1.5">
          <div className="text-ink-muted">할인율</div>
          <div className="num font-semibold text-accent">{formatPercent(analysis.discountRate, 0)}</div>
        </li>
        <li className="rounded-md bg-canvas px-1 py-1.5">
          <div className="text-ink-muted">학군</div>
          <div className="num font-semibold">{school ?? "—"}</div>
        </li>
        <li className="rounded-md bg-canvas px-1 py-1.5">
          <div className="text-ink-muted">역세권</div>
          <div className="num font-semibold">{station ?? "—"}</div>
        </li>
      </ul>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-xs text-ink-muted">
        <span>{item.failedCount ? `유찰 ${item.failedCount}회` : "신건"}{item.isResale ? " · 재매각" : ""} · 전용 {item.areaM2}㎡</span>
        <span>{item.source === "onbid" ? "마감" : "매각"} {formatDateKo(item.bidDate)}</span>
      </div>
      {analysis.risk.findings[0] && (
        <p className="mt-2 line-clamp-1 text-xs text-ink-muted">
          <span className="font-medium text-ink">주의:</span> {analysis.risk.findings.map((f) => f.label).join(", ")}
        </p>
      )}
    </Link>
  );
}
