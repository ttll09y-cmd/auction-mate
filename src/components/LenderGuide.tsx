import { LENDER_GROUPS, LOAN_CHECKLIST, LOAN_TOOLS } from "@/content/lenders";

export function LenderGuide() {
  return (
    <section id="lenders" aria-labelledby="lenders-h" className="scroll-mt-20 space-y-4">
      <div>
        <h2 id="lenders-h" className="text-xl font-bold">잔금 대출, 어디에 물어볼까요?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          낙찰 후 잔금은 보통 <b>경락잔금대출</b>로 내요. 금융권마다 장단점이 달라요. 특정 회사 추천이 아니라, 상담할 곳을 고르는 기준이에요.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {LENDER_GROUPS.map((g) => (
          <article key={g.id} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
            <h3 className="font-bold text-brand-900">{g.title}</h3>
            <p className="mt-1 text-sm">{g.summary}</p>
            <p className="mt-2 rounded-md bg-brand-50 px-2 py-1 text-xs text-brand-700">이럴 때 좋아요: {g.goodFor}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {g.pros.map((t) => (
                <li key={t} className="flex gap-1.5"><span className="text-risk-low" aria-label="장점">＋</span>{t}</li>
              ))}
              {g.cons.map((t) => (
                <li key={t} className="flex gap-1.5 text-ink-muted"><span className="text-risk-high" aria-label="단점">－</span>{t}</li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
              {g.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="rounded-full border border-line px-2.5 py-1 text-xs hover:border-brand-700 hover:text-brand-700">
                  {l.label} ↗
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h3 className="font-bold">대출 상담 전 체크리스트</h3>
          <ol className="mt-3 space-y-2 text-sm">
            {LOAN_CHECKLIST.map((t, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="num mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{i + 1}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h3 className="font-bold">무료 비교·확인 도구</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {LOAN_TOOLS.map((t) => (
              <li key={t.href}>
                <a href={t.href} target="_blank" rel="noreferrer" className="text-brand-700 hover:underline">{t.label} ↗</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
