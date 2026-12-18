"use client";

import { useState } from "react";
import { TERM_CATEGORIES, type Term, type TermCategory } from "@/content/glossary";

export function GlossaryList({ terms }: { terms: Term[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<TermCategory | undefined>(undefined);
  const query = q.trim();
  const shown = terms.filter(
    (t) => (!cat || t.category === cat) && (!query || t.term.includes(query) || t.meaning.includes(query)),
  );
  return (
    <div className="space-y-4">
      <input
        type="search"
        placeholder="용어 검색 (예: 대항력, 방공제)"
        aria-label="용어 검색"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="h-11 w-full rounded-xl border border-line bg-surface px-4 text-sm focus-visible:outline-2 focus-visible:outline-brand-700"
      />
      <div role="group" aria-label="분류" className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {[undefined, ...TERM_CATEGORIES].map((c) => {
          const active = cat === c;
          const count = c ? terms.filter((t) => t.category === c).length : terms.length;
          return (
            <button
              key={c ?? "all"}
              type="button"
              aria-pressed={active}
              onClick={() => setCat(c)}
              className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-medium ring-1 ${
                active ? "bg-brand-700 text-white ring-brand-700" : "bg-surface ring-line hover:bg-brand-50"
              }`}
            >
              {c ?? "전체"} <span className="num opacity-70">{count}</span>
            </button>
          );
        })}
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {shown.map((t) => (
          <div key={t.term} id={t.term} className="scroll-mt-20 rounded-xl border border-line bg-surface p-4 target:ring-2 target:ring-brand-700">
            <dt className="flex items-center justify-between gap-2">
              <span className="font-semibold text-brand-900">{t.term}</span>
              <span className="shrink-0 text-[0.7rem] text-ink-muted">{t.category}</span>
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{t.meaning}</dd>
          </div>
        ))}
      </dl>
      {shown.length === 0 && <p className="text-center text-sm text-ink-muted">찾는 용어가 없어요.</p>}
    </div>
  );
}
