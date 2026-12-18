export function ScoreBar({ label, score, detail }: { label: string; score: number | null; detail?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="num font-semibold text-brand-700">{score === null ? "—" : score}</span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-brand-50"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score ?? 0}
      >
        <div className="h-full rounded-full bg-brand-600" style={{ width: `${score ?? 0}%` }} />
      </div>
      {detail && <p className="mt-1 text-xs text-ink-muted">{detail}</p>}
    </div>
  );
}
